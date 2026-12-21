import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Users, X, Phone, MessageSquare, Pencil, Plus, Trash2 } from 'lucide-react';

const MAX_EXTRA = 3;

function dialNumber(phone) {
  const trimmed = (phone || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

export default function QuickDialButton({ userData, onUpdateUser }) {
  const [open, setOpen] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const openSheet = () => setOpen(true);
    window.addEventListener('recoverwell:open-quick-dial', openSheet);
    return () => window.removeEventListener('recoverwell:open-quick-dial', openSheet);
  }, []);

  const extras = Array.from({ length: MAX_EXTRA }, (_, i) => (userData.quickDialContacts || [])[i] || null);

  const slots = [
    { key: 'sponsor', role: 'Sponsor', name: userData.sponsorName || '', phone: userData.sponsorPhone || '' },
    { key: 'emergency', role: 'Emergency Contact', name: userData.emergencyName || '', phone: userData.emergencyPhone || '' },
    ...extras.map((c, i) => ({
      key: `extra-${i}`,
      role: 'Contact',
      name: c?.name || '',
      phone: c?.phone || '',
      extraIndex: i,
    })),
  ];

  const startEdit = (slot) => {
    setEditingKey(slot.key);
    setFormName(slot.name);
    setFormPhone(slot.phone);
    setFormError('');
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setFormName('');
    setFormPhone('');
    setFormError('');
  };

  const saveEdit = (slot) => {
    const name = formName.trim();
    const phone = formPhone.trim();
    if (!name || !phone || !/\d/.test(phone)) {
      setFormError('Enter a name and a phone number.');
      return;
    }
    if (slot.key === 'sponsor') {
      onUpdateUser({ sponsorName: name, sponsorPhone: phone });
    } else if (slot.key === 'emergency') {
      onUpdateUser({ emergencyName: name, emergencyPhone: phone });
    } else {
      const next = [...extras];
      next[slot.extraIndex] = { name, phone };
      onUpdateUser({ quickDialContacts: next });
    }
    cancelEdit();
  };

  const removeExtra = (slot) => {
    const next = [...extras];
    next[slot.extraIndex] = null;
    onUpdateUser({ quickDialContacts: next });
    if (editingKey === slot.key) cancelEdit();
  };

  const closeSheet = () => {
    setOpen(false);
    cancelEdit();
  };

  return (
    <>
      <button
        className="quickdial-pulse-btn"
        onClick={() => setOpen(true)}
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          backgroundColor: '#35A3BC',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(37,99,235,0.5)',
          animation: 'quickdial-pulse 2s ease-in-out infinite',
        }}
        aria-label="Ground control — quick dial your support contacts"
      >
        <Users style={{ width: '22px', height: '22px', color: 'white' }} />
      </button>

      {open && createPortal((
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            backgroundColor: 'rgba(18,11,38,0.85)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'flex-end',
            paddingTop: 'env(safe-area-inset-top)',
          }}
          onClick={e => e.target === e.currentTarget && closeSheet()}
        >
          <div
            className="alive-sheet sheet-slide sheet-pad-x pt-6"
            style={{
              width: '100%',
              maxWidth: '448px',
              maxHeight: 'calc(100dvh - env(safe-area-inset-top) - 1rem)',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
              margin: '0 auto',
              backgroundColor: 'rgba(36,20,71,0.96)',
              border: '1px solid rgba(255,255,255,0.14)', borderBottom: 'none',
              borderRadius: '32px 32px 0 0',
              paddingBottom: 'calc(24px + env(safe-area-inset-bottom))',
              animation: 'alive-sheet-in 0.46s cubic-bezier(.22,1,.36,1) both',
            }}
          >
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-white text-lg font-extrabold flex-1 min-w-0 break-words">📡 Ground Control</h3>
              <button onClick={closeSheet} aria-label="Close ground control" className="w-11 h-11 flex-shrink-0 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-cyan-400/60 transition-all alive-press">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-400 text-sm mb-5">
              Your people, one tap away — sponsor, emergency contact, and your crew. Call or text anytime the pull gets loud.
            </p>

            <div className="space-y-3">
              {slots.map(slot => {
                const saved = slot.name.trim() && slot.phone.trim();
                const editing = editingKey === slot.key;
                return (
                  <div key={slot.key} className="bg-gray-800/70 border border-gray-700 rounded-[24px] p-3.5 sm:p-4 min-w-0 zeno-card-in">
                    {editing ? (
                      <div className="space-y-2.5">
                        <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">
                          {saved ? `Edit ${slot.role}` : `Add ${slot.role}`}
                        </p>
                        <input
                          value={formName}
                          onChange={e => { setFormName(e.target.value); setFormError(''); }}
                          placeholder="Name"
                          aria-label={`${slot.role} name`}
                          className="w-full min-w-0 bg-gray-900 border border-gray-700 rounded-full px-5 py-3 min-h-[48px] text-white placeholder-gray-400 text-base focus:outline-none focus:border-cyan-400"
                        />
                        <input
                          value={formPhone}
                          onChange={e => { setFormPhone(e.target.value); setFormError(''); }}
                          placeholder="Phone number"
                          type="tel"
                          aria-label={`${slot.role} phone number`}
                          className="w-full min-w-0 bg-gray-900 border border-gray-700 rounded-full px-5 py-3 min-h-[48px] text-white placeholder-gray-400 text-base focus:outline-none focus:border-cyan-400"
                        />
                        {formError && <p className="text-red-400 text-xs" role="alert">{formError}</p>}
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(slot)}
                            className="flex-1 min-w-0 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-3 py-3 min-h-[48px] rounded-full font-extrabold text-sm transition-all"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex-1 min-w-0 bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-3 min-h-[48px] rounded-full font-extrabold text-sm transition-all"
                          >
                            Cancel
                          </button>
                          {slot.extraIndex !== undefined && saved && (
                            <button
                              onClick={() => removeExtra(slot)}
                              aria-label={`Remove ${slot.name}`}
                              className="px-3 min-w-[48px] min-h-[48px] flex-shrink-0 flex items-center justify-center bg-gray-900 hover:bg-gray-700 border border-red-700/50 text-red-400 rounded-3xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ) : saved ? (
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 font-bold text-lg flex-shrink-0">
                            {slot.name.trim()[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-semibold text-sm truncate">{slot.name}</p>
                            <p className="text-gray-400 text-xs truncate">{slot.role} • {slot.phone}</p>
                          </div>
                          <button
                            onClick={() => startEdit(slot)}
                            aria-label={`Edit ${slot.name}`}
                            className="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-cyan-400 transition-all alive-press"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${dialNumber(slot.phone)}`}
                            className="flex-1 min-w-0 flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-3 py-3 min-h-[48px] rounded-full text-sm font-extrabold transition-all"
                          >
                            <Phone className="w-4 h-4" /> Call
                          </a>
                          <a
                            href={`sms:${dialNumber(slot.phone)}`}
                            className="flex-1 min-w-0 flex items-center justify-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white px-3 py-3 min-h-[48px] rounded-full text-sm font-extrabold transition-all"
                          >
                            <MessageSquare className="w-4 h-4" /> Text
                          </a>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(slot)}
                        className="w-full flex items-center gap-2 min-h-[48px] text-left text-gray-300 hover:text-cyan-400 text-sm font-bold transition-all py-2"
                      >
                        <Plus className="w-4 h-4" /> Add {slot.role === 'Contact' ? 'a contact' : slot.role.toLowerCase()}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-gray-400 text-xs text-center mt-5">
              In immediate danger, call 911. Crisis lines are on the red SOS button beside this one.
            </p>
          </div>
        </div>
      ), document.body)}
    </>
  );
}
