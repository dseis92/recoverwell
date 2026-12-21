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
        onClick={() => setOpen(true)}
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          backgroundColor: '#577aff',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(87,122,255,0.45)',
          animation: 'quickdial-pulse 2s ease-in-out infinite',
        }}
        aria-label="Quick dial contacts"
      >
        <Users style={{ width: '22px', height: '22px', color: 'white' }} />
      </button>

      {open && createPortal((
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            backgroundColor: 'rgba(20,24,56,0.55)',
            display: 'flex', alignItems: 'flex-end',
          }}
          onClick={e => e.target === e.currentTarget && closeSheet()}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '448px',
              maxHeight: '85vh',
              overflowY: 'auto',
              margin: '0 auto',
              backgroundColor: 'var(--rw-surface)',
              borderRadius: '28px 28px 0 0',
              padding: '24px',
              animation: 'slide-up 0.25s ease-out',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white text-lg font-bold">Quick Dial</h3>
              <button onClick={closeSheet} aria-label="Close quick dial" className="p-1 text-gray-400 hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-400 text-sm mb-5">
              Your people, one tap away. Call or text anytime you need support.
            </p>

            <div className="space-y-3">
              {slots.map(slot => {
                const saved = slot.name.trim() && slot.phone.trim();
                const editing = editingKey === slot.key;
                return (
                  <div key={slot.key} className="bg-gray-800 border border-gray-700 rounded-xl p-3.5">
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
                          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                        />
                        <input
                          value={formPhone}
                          onChange={e => { setFormPhone(e.target.value); setFormError(''); }}
                          placeholder="Phone number"
                          type="tel"
                          aria-label={`${slot.role} phone number`}
                          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                        />
                        {formError && <p className="text-red-400 text-xs" role="alert">{formError}</p>}
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(slot)}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold text-sm transition-all"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-2.5 rounded-xl font-semibold text-sm transition-all"
                          >
                            Cancel
                          </button>
                          {slot.extraIndex !== undefined && saved && (
                            <button
                              onClick={() => removeExtra(slot)}
                              aria-label={`Remove ${slot.name}`}
                              className="px-3 bg-gray-900 hover:bg-gray-700 border border-red-700/50 text-red-400 rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ) : saved ? (
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-lg flex-shrink-0">
                            {slot.name.trim()[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-semibold text-sm truncate">{slot.name}</p>
                            <p className="text-gray-500 text-xs truncate">{slot.role} • {slot.phone}</p>
                          </div>
                          <button
                            onClick={() => startEdit(slot)}
                            aria-label={`Edit ${slot.name}`}
                            className="p-2 text-gray-500 hover:text-gray-300 transition-all"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${dialNumber(slot.phone)}`}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 rounded-xl text-sm font-semibold transition-all"
                          >
                            <Phone className="w-4 h-4" /> Call
                          </a>
                          <a
                            href={`sms:${dialNumber(slot.phone)}`}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white px-3 py-2.5 rounded-xl text-sm font-semibold transition-all"
                          >
                            <MessageSquare className="w-4 h-4" /> Text
                          </a>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(slot)}
                        className="w-full flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm font-medium transition-all py-1"
                      >
                        <Plus className="w-4 h-4" /> Add {slot.role === 'Contact' ? 'a contact' : slot.role.toLowerCase()}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-gray-500 text-xs text-center mt-5">
              In immediate danger, call 911. Crisis lines are on the red button.
            </p>
          </div>
        </div>
      ), document.body)}
    </>
  );
}
