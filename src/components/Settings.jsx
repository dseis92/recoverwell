import React, { useState, useEffect } from 'react';
import { X, User, Phone, Bell, Sun, Moon, AlertTriangle, Check, ChevronRight, LogOut, Mail, Download, FileJson, FileText, Calendar, Plus, Trash2, Shield, Lock } from 'lucide-react';
import { subscribeToPush, unsubscribeFromPush, getPushSubscription, deleteAccount } from '../lib/supabase';
import { AvatarArt, AVATARS } from './zeno/Art';
import { levelForXP, STRUGGLES } from '../lib/zeno';

const SUBSTANCES = [
  'Alcohol', 'Opioids', 'Stimulants (cocaine, meth)', 'Cannabis',
  'Benzodiazepines', 'Nicotine', 'Gambling', 'Multiple substances', 'Other',
];

export default function Settings({ userData, onUpdateUser, onClose, onReset, onSignOut, userEmail, userId }) {
  const [section, setSection] = useState(null);
  // Derive the editable date/time in LOCAL time (toISOString is UTC and could
  // shift the calendar day), and remember them so save() can tell whether the
  // user actually changed them.
  const initialSobriety = userData.sobrietyDate ? new Date(userData.sobrietyDate) : null;
  const initialSobrietyDate = initialSobriety
    ? `${initialSobriety.getFullYear()}-${String(initialSobriety.getMonth() + 1).padStart(2, '0')}-${String(initialSobriety.getDate()).padStart(2, '0')}`
    : '';
  const initialSobrietyTime = initialSobriety
    ? `${String(initialSobriety.getHours()).padStart(2, '0')}:${String(initialSobriety.getMinutes()).padStart(2, '0')}`
    : '00:00';
  const [form, setForm] = useState({
    name: userData.name || '',
    substance: userData.substance || '',
    sobrietyDate: initialSobrietyDate,
    sobrietyTime: initialSobrietyTime,
    dailyCost: userData.dailyCost || '20',
    sponsorName: userData.sponsorName || '',
    sponsorPhone: userData.sponsorPhone || '',
    emergencyName: userData.emergencyName || '',
    emergencyPhone: userData.emergencyPhone || '',
    reminderEnabled: userData.reminderEnabled || false,
    reminderTime: userData.reminderTime || '09:00',
    reminderTypes: userData.reminderTypes || { checkin: true, meeting: false, milestone: false },
    meetingReminderTime: userData.meetingReminderTime || '18:00',
    timezone: userData.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    lightMode: userData.lightMode || false,
    customMilestones: userData.customMilestones || [],
    zenoAvatar: AVATARS.some(a => a.id === userData.zenoAvatar) ? userData.zenoAvatar : 'astronaut',
    zenoStruggles: Array.isArray(userData.zenoStruggles)
      ? userData.zenoStruggles.filter(id => STRUGGLES.some(x => x.id === id)).slice(0, 6)
      : [],
  });
  const [newMilestone, setNewMilestone] = useState({ name: '', date: '' });
  const [saved, setSaved] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [pushError, setPushError] = useState('');

  useEffect(() => {
    getPushSubscription().then(sub => setPushSubscribed(!!sub));
  }, []);

  const save = (updates) => {
    const merged = { ...form, ...updates };
    setForm(merged);
    // Only recompute the sobriety instant if the user actually edited the
    // date/time; otherwise preserve the stored value exactly so saving other
    // settings (or a timezone change) can't drift the counter.
    const sobrietyChanged = merged.sobrietyDate !== initialSobrietyDate || merged.sobrietyTime !== initialSobrietyTime;
    const parsedSobriety = sobrietyChanged && merged.sobrietyDate
      ? new Date(`${merged.sobrietyDate}T${merged.sobrietyTime || '00:00'}:00`)
      : null;
    const sobrietyDateTime = parsedSobriety && !isNaN(parsedSobriety)
      ? parsedSobriety.toISOString()
      : userData.sobrietyDate;
    onUpdateUser({
      name: merged.name,
      substance: merged.substance,
      sobrietyDate: sobrietyDateTime,
      dailyCost: merged.dailyCost,
      sponsorName: merged.sponsorName,
      sponsorPhone: merged.sponsorPhone,
      emergencyName: merged.emergencyName,
      emergencyPhone: merged.emergencyPhone,
      reminderEnabled: merged.reminderEnabled,
      reminderTime: merged.reminderTime,
      reminderTypes: merged.reminderTypes,
      meetingReminderTime: merged.meetingReminderTime,
      timezone: merged.timezone,
      lightMode: merged.lightMode,
      customMilestones: merged.customMilestones,
      zenoAvatar: merged.zenoAvatar,
      zenoStruggles: merged.zenoStruggles,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      save({ reminderEnabled: true });
      new Notification('RecoverWell', {
        body: 'Daily reminders are now enabled!',
        icon: '/icon.svg',
      });
    }
  };

  const exportAsJSON = () => {
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recoverwell-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportAsCSV = () => {
    const moodLog = userData.moodLog || [];
    if (moodLog.length === 0) return;

    const headers = ['Date', 'Mood', 'Energy', 'Sleep', 'Triggers', 'Grateful', 'Notes'];
    const rows = moodLog.map(entry => [
      new Date(entry.date).toLocaleString(),
      entry.mood || '',
      entry.energy || '',
      entry.sleep || '',
      (entry.triggers || []).join('; '),
      entry.grateful || '',
      entry.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const dataBlob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recoverwell-mood-log-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const SECTIONS = [
    { id: 'profile', label: 'Traveler Profile & Sobriety', icon: User, color: '#F2A9B8' },
    { id: 'sponsor', label: 'Ground Control Contacts', icon: Phone, color: '#67D7E8' },
    { id: 'notifications', label: 'Mission Reminders', icon: Bell, color: '#F6C453' },
    { id: 'milestones', label: 'Custom Orbit Markers', icon: Calendar, color: '#F7A9E2' },
    { id: 'appearance', label: 'Appearance — Dawn / Deep Space', icon: Sun, color: '#C993F5' },
    { id: 'export', label: 'Export Mission Log', icon: Download, color: '#67D7E8' },
    { id: 'privacy', label: 'Privacy & App Lock', icon: Shield, color: '#F2A9B8' },
    { id: 'danger', label: 'Reset Data (Danger Zone)', icon: AlertTriangle, color: '#ef4444' },
  ];

  const [signOutConfirm, setSignOutConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const pinEnabled = typeof localStorage !== 'undefined' && !!localStorage.getItem('recoverwell_pin_hash');
  const hashPin = async (value) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const renderSection = () => {
    switch (section) {
      case 'profile':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Call sign (your name)</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium mb-2">Your traveler avatar</p>
              <div className="grid grid-cols-3 gap-2 min-[390px]:grid-cols-4" role="group" aria-label="Choose your avatar">
                {AVATARS.map(a => {
                  const active = form.zenoAvatar === a.id;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setForm(f => ({ ...f, zenoAvatar: a.id }))}
                      aria-pressed={active}
                      aria-label={`Avatar: ${a.label}`}
                      className={`flex min-h-[76px] min-w-0 flex-col items-center gap-1 rounded-3xl border p-2 transition-all active:scale-95 ${active ? 'border-cyan-300 bg-cyan-400/15 shadow-[0_0_16px_rgba(103,215,232,.45)]' : 'border-gray-700 bg-gray-800 hover:border-cyan-400/50'}`}
                    >
                      <AvatarArt id={a.id} size={44} />
                      <span className={`max-w-full break-words text-center text-[10px] font-extrabold leading-tight ${active ? 'text-cyan-400' : 'text-gray-400'}`}>{a.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium mb-1">Forces you're steering through <span className="text-gray-400">(pick up to 6)</span></p>
              <p className="text-gray-400 text-[11px] mb-2">These tune your check-ins and support. Change them anytime — no shame, just steering.</p>
              <div className="flex flex-wrap gap-2">
                {STRUGGLES.map(x => {
                  const active = form.zenoStruggles.includes(x.id);
                  const full = !active && form.zenoStruggles.length >= 6;
                  return (
                    <button
                      key={x.id}
                      disabled={full}
                      aria-pressed={active}
                      onClick={() => setForm(f => ({
                        ...f,
                        zenoStruggles: active
                          ? f.zenoStruggles.filter(id => id !== x.id)
                          : [...f.zenoStruggles, x.id].slice(0, 6),
                      }))}
                      className={`min-h-[44px] max-w-full break-words rounded-full border px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95 disabled:opacity-40 ${active ? 'bg-cyan-400 border-cyan-300 text-[#102A43]' : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-cyan-400/50'}`}
                    >
                      {x.icon} {x.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Substances (select all that apply)</label>
              <div className="space-y-1.5">
                {SUBSTANCES.map(s => {
                  const substances = form.substance ? form.substance.split(', ') : [];
                  const isSelected = substances.includes(s);
                  return (
                    <button
                      key={s}
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (isSelected) {
                          const updated = substances.filter(sub => sub !== s).join(', ');
                          setForm(f => ({ ...f, substance: updated }));
                        } else {
                          const updated = [...substances, s].join(', ');
                          setForm(f => ({ ...f, substance: updated }));
                        }
                      }}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 break-words rounded-3xl border px-4 py-2.5 text-left text-sm transition-all ${
                        isSelected
                          ? 'border-cyan-300 bg-cyan-400 text-[#102A43] font-extrabold'
                          : 'border-gray-700 bg-gray-800 text-gray-300'
                      }`}
                    >
                      {s}
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Sobriety Date</label>
              <input
                type="date"
                value={form.sobrietyDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={e => setForm(f => ({ ...f, sobrietyDate: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Sobriety Time</label>
              <input
                type="time"
                value={form.sobrietyTime}
                onChange={e => setForm(f => ({ ...f, sobrietyTime: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Daily Cost ($)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                <input
                  type="number"
                  value={form.dailyCost}
                  min="0"
                  onChange={e => setForm(f => ({ ...f, dailyCost: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl py-3 pl-8 pr-4 text-base text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button onClick={() => save({})} className="w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-full font-extrabold min-h-[48px]">
              {saved ? '✓ Profile saved' : 'Save Profile'}
            </button>
          </div>
        );

      case 'sponsor':
        return (
          <div className="space-y-4">
            <div className="bg-blue-900/20 border border-blue-700/30 rounded-3xl p-3">
              <p className="text-blue-300 text-xs">Your sponsor and emergency contact sync to your private cloud account (with a local copy on this device), like the rest of your profile. Only you can access them.</p>
            </div>
            <p className="text-white font-semibold text-sm">Sponsor</p>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Sponsor Name</label>
              <input
                value={form.sponsorName}
                onChange={e => setForm(f => ({ ...f, sponsorName: e.target.value }))}
                placeholder="Their name"
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-medium mb-1.5 block">Sponsor Phone</label>
              <input
                type="tel"
                value={form.sponsorPhone}
                onChange={e => setForm(f => ({ ...f, sponsorPhone: e.target.value }))}
                placeholder="Their phone number"
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div className="border-t border-gray-800 pt-4">
              <p className="text-white font-semibold text-sm mb-3">Emergency Contact</p>
              <div className="space-y-3">
                <div>
                  <label className="text-gray-400 text-xs font-medium mb-1.5 block">Name</label>
                  <input
                    value={form.emergencyName}
                    onChange={e => setForm(f => ({ ...f, emergencyName: e.target.value }))}
                    placeholder="Their name"
                    className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs font-medium mb-1.5 block">Phone</label>
                  <input
                    type="tel"
                    value={form.emergencyPhone}
                    onChange={e => setForm(f => ({ ...f, emergencyPhone: e.target.value }))}
                    placeholder="Their phone number"
                    className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <button onClick={() => save({})} className="w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-full font-extrabold min-h-[48px]">
              {saved ? '✓ Ground control updated' : 'Save Ground Control'}
            </button>
          </div>
        );

      case 'notifications': {
        const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window;

        const handleSubscribe = async () => {
          setPushLoading(true);
          setPushError('');
          try {
            await subscribeToPush(userId);
            setPushSubscribed(true);
            setNotifStatus('granted');
            save({ reminderEnabled: true });
          } catch (err) {
            setPushError(err.message || 'Could not enable notifications.');
          } finally {
            setPushLoading(false);
          }
        };

        const handleUnsubscribe = async () => {
          setPushLoading(true);
          try {
            await unsubscribeFromPush(userId);
            setPushSubscribed(false);
            save({ reminderEnabled: false });
          } catch {}
          finally { setPushLoading(false); }
        };

        return (
          <div className="space-y-4">
            {/* Status card */}
            <div className={`rounded-3xl border p-4 flex items-center gap-3 ${
              pushSubscribed ? 'bg-emerald-900/20 border-emerald-700/40' : 'bg-gray-900 border-gray-800'
            }`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${pushSubscribed ? 'bg-emerald-500/20' : 'bg-gray-800'}`}>
                <Bell className={`w-5 h-5 ${pushSubscribed ? 'text-emerald-400' : 'text-gray-400'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-white text-sm font-semibold">
                  {pushSubscribed ? 'Mission pings active' : 'Mission pings off'}
                </p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {pushSubscribed ? 'You\'ll get reminders even when the app is closed' : 'Enable push for daily reminders, or rely on in-app prompts'}
                </p>
              </div>
            </div>

            {!pushSupported && (
              <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-3xl p-3">
                <p className="text-yellow-400 text-xs">Push notifications are not supported in this browser. Try Chrome, Edge, or Firefox.</p>
              </div>
            )}

            {pushError && (
              <div className="bg-red-900/20 border border-red-700/30 rounded-3xl p-3">
                <p className="break-words text-xs text-red-300 [overflow-wrap:anywhere]">{pushError}</p>
                {notifStatus === 'denied' && (
                  <p className="text-gray-400 text-xs mt-1">Go to browser settings → Site permissions → Notifications → Allow for this site.</p>
                )}
              </div>
            )}

            {pushSupported && (
              pushSubscribed ? (
                <button
                  onClick={handleUnsubscribe}
                  disabled={pushLoading}
                  className="w-full break-words px-4 border border-gray-700 text-gray-300 hover:bg-gray-800 py-3 rounded-full font-extrabold min-h-[48px] text-sm transition-all disabled:opacity-50"
                >
                  {pushLoading ? 'Disabling…' : 'Disable Push Notifications'}
                </button>
              ) : (
                <button
                  onClick={handleSubscribe}
                  disabled={pushLoading}
                  className="w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-full font-extrabold min-h-[48px] text-sm transition-all disabled:opacity-50"
                >
                  {pushLoading ? 'Enabling…' : 'Enable Push Notifications'}
                </button>
              )
            )}

            {/* Reminder time (when push is active) */}
            {pushSubscribed && (
              <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-white text-sm font-medium">Daily Reminder</p>
                    <p className="text-gray-400 text-xs mt-0.5">What time should we remind you?</p>
                  </div>
                  <button
                    role="switch" aria-checked={!!form.reminderEnabled} aria-label="Daily reminder"
                    onClick={() => save({ reminderEnabled: !form.reminderEnabled })}
                    className="flex min-h-[44px] min-w-[48px] shrink-0 items-center justify-center"
                  >
                    <span className={`relative block h-6 w-12 rounded-full transition-all ${form.reminderEnabled ? 'bg-emerald-500' : 'bg-gray-700'}`}>
                      <span className={`absolute top-0.5 block h-5 w-5 rounded-full bg-white transition-all ${form.reminderEnabled ? 'left-6' : 'left-0.5'}`} />
                    </span>
                  </button>
                </div>
                {form.reminderEnabled && (
                  <>
                    <div>
                      <label className="text-gray-400 text-xs font-medium mb-1.5 block">Reminder Time</label>
                      <input
                        type="time"
                        value={form.reminderTime}
                        onChange={e => save({ reminderTime: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs font-medium mb-1.5 block">Your Timezone</label>
                      <select
                        value={form.timezone}
                        onChange={e => save({ timezone: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option value="America/New_York">Eastern Time (ET)</option>
                        <option value="America/Chicago">Central Time (CT)</option>
                        <option value="America/Denver">Mountain Time (MT)</option>
                        <option value="America/Los_Angeles">Pacific Time (PT)</option>
                        <option value="America/Anchorage">Alaska Time (AKT)</option>
                        <option value="Pacific/Honolulu">Hawaii Time (HT)</option>
                        <option value="Europe/London">London (GMT/BST)</option>
                        <option value="Europe/Paris">Paris (CET/CEST)</option>
                        <option value="Europe/Berlin">Berlin (CET/CEST)</option>
                        <option value="Asia/Tokyo">Tokyo (JST)</option>
                        <option value="Asia/Shanghai">Shanghai (CST)</option>
                        <option value="Asia/Dubai">Dubai (GST)</option>
                        <option value="Australia/Sydney">Sydney (AEDT/AEST)</option>
                        <option value="Pacific/Auckland">Auckland (NZDT/NZST)</option>
                      </select>
                      <p className="mt-1 break-words text-xs text-gray-400 [overflow-wrap:anywhere]">Detected: {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-gray-400 text-xs font-medium">Remind me about</p>
                      {[['checkin', 'Daily check-in'], ['meeting', 'Meeting'], ['milestone', 'Milestones']].map(([key, label]) => (
                        <div key={key} className="flex items-center justify-between gap-3">
                          <span className="min-w-0 break-words text-sm text-gray-300">{label}</span>
                          <button
                            role="switch" aria-checked={!!form.reminderTypes?.[key]} aria-label={`${label} reminder`}
                            onClick={() => save({ reminderTypes: { ...form.reminderTypes, [key]: !form.reminderTypes?.[key] } })}
                            className="flex min-h-[44px] min-w-[48px] shrink-0 items-center justify-center"
                          >
                            <span className={`relative block h-6 w-12 rounded-full transition-all ${form.reminderTypes?.[key] ? 'bg-emerald-500' : 'bg-gray-700'}`}>
                              <span className={`absolute top-0.5 block h-5 w-5 rounded-full bg-white transition-all ${form.reminderTypes?.[key] ? 'left-6' : 'left-0.5'}`} />
                            </span>
                          </button>
                        </div>
                      ))}
                      {form.reminderTypes?.meeting && (
                        <div>
                          <label className="text-gray-400 text-xs font-medium mb-1.5 block">Meeting Reminder Time</label>
                          <input
                            type="time"
                            value={form.meetingReminderTime}
                            onChange={e => save({ meetingReminderTime: e.target.value })}
                            className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-3">
              <p className="text-gray-400 text-xs">Honest limits: push reminders are sent by our server and can arrive when RecoverWell is closed — but only if push is enabled above and your browser keeps the subscription. Without push, reminders and check-ins appear in-app when you open RecoverWell. Your reminder time uses the timezone above; the server converts it for you.</p>
            </div>
          </div>
        );
      }

      case 'milestones':
        return (
          <div className="space-y-4">
            <div className="bg-pink-900/20 border border-pink-700/30 rounded-3xl p-3">
              <p className="text-pink-300 text-xs">Plant your own orbit markers — personal milestones to celebrate beyond the standard recovery dates.</p>
            </div>

            {/* Add new milestone */}
            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
              <p className="text-white font-medium text-sm">Add an orbit marker</p>
              <div>
                <label className="text-gray-400 text-xs font-medium mb-1.5 block">Milestone Name</label>
                <input
                  value={newMilestone.name}
                  onChange={e => setNewMilestone(m => ({ ...m, name: e.target.value }))}
                  placeholder="e.g. Son's birthday sober, 100 days"
                  className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs font-medium mb-1.5 block">Target Date</label>
                <input
                  type="date"
                  value={newMilestone.date}
                  onChange={e => setNewMilestone(m => ({ ...m, date: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                onClick={() => {
                  if (newMilestone.name && newMilestone.date) {
                    save({
                      customMilestones: [
                        ...form.customMilestones,
                        { ...newMilestone, id: Date.now() }
                      ]
                    });
                    setNewMilestone({ name: '', date: '' });
                  }
                }}
                disabled={!newMilestone.name || !newMilestone.date}
                className="w-full break-words px-4 bg-pink-300 hover:bg-pink-200 text-[#3B1530] font-extrabold py-3 rounded-full font-extrabold min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                Add Milestone
              </button>
            </div>

            {/* Existing milestones */}
            {form.customMilestones.length > 0 && (
              <div className="space-y-2">
                <p className="text-gray-400 text-xs font-medium">Your Milestones</p>
                {[...form.customMilestones]
                  .sort((a, b) => new Date(a.date) - new Date(b.date))
                  .map(milestone => {
                    const daysUntil = Math.ceil((new Date(milestone.date) - new Date()) / 86400000);
                    const isPast = daysUntil < 0;
                    return (
                      <div
                        key={milestone.id}
                        className="flex items-center justify-between gap-2 rounded-3xl border border-gray-800 bg-gray-900 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-medium text-white [overflow-wrap:anywhere]">{milestone.name}</p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            {new Date(milestone.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                            {isPast ? (
                              <span className="text-gray-400 ml-2">• Passed</span>
                            ) : daysUntil === 0 ? (
                              <span className="text-pink-400 ml-2">• Today!</span>
                            ) : (
                              <span className="text-pink-400 ml-2">• In {daysUntil} days</span>
                            )}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            save({
                              customMilestones: form.customMilestones.filter(m => m.id !== milestone.id)
                            });
                          }}
                          className="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-400 hover:bg-white/5 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {form.lightMode ? <Sun className="h-5 w-5 shrink-0 text-yellow-400" /> : <Moon className="h-5 w-5 shrink-0 text-blue-400" />}
                  <div className="min-w-0">
                    <p className="text-white font-medium text-sm">{form.lightMode ? 'Dawn (light)' : 'Deep Space (dark)'}</p>
                    <p className="text-gray-400 text-xs mt-0.5">Pale-lavender dawn, or the deep-violet starfield. Applies across the whole ship.</p>
                  </div>
                </div>
                <button
                  role="switch" aria-checked={!!form.lightMode} aria-label="Dawn light mode"
                  onClick={() => save({ lightMode: !form.lightMode })}
                  className="flex min-h-[44px] min-w-[48px] shrink-0 items-center justify-center"
                >
                  <span className={`relative block h-6 w-12 rounded-full transition-all ${form.lightMode ? 'bg-yellow-400' : 'bg-blue-600'}`}>
                    <span className={`absolute top-0.5 block h-5 w-5 rounded-full bg-white transition-all ${form.lightMode ? 'left-6' : 'left-0.5'}`} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        );

      case 'export':
        return (
          <div className="space-y-4">
            <div className="bg-cyan-900/20 border border-cyan-700/30 rounded-3xl p-3">
              <p className="text-cyan-400 text-xs">Export your recovery data to keep a personal backup or for analysis.</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={exportAsJSON}
                className="flex min-h-[64px] w-full items-center gap-3 rounded-3xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:bg-gray-800 min-[390px]:gap-4"
              >
                <div className="w-10 h-10 rounded-3xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                  <FileJson className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-white">Export as JSON</p>
                  <p className="text-gray-400 text-xs mt-0.5">Complete data including all fields</p>
                </div>
                <Download className="h-4 w-4 shrink-0 text-gray-400" />
              </button>

              <button
                onClick={exportAsCSV}
                disabled={!userData.moodLog || userData.moodLog.length === 0}
                className="w-full flex items-center gap-4 p-4 rounded-3xl border border-gray-800 bg-gray-900 hover:bg-gray-800 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-10 h-10 rounded-3xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-white">Export Mood Log as CSV</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {userData.moodLog && userData.moodLog.length > 0
                      ? `${userData.moodLog.length} entries • Spreadsheet format`
                      : 'No mood log entries yet'}
                  </p>
                </div>
                <Download className="h-4 w-4 shrink-0 text-gray-400" />
              </button>
            </div>

            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-3">
              <p className="text-gray-400 text-xs">
                <span className="font-medium text-gray-300">Data Privacy:</span> Exports are generated locally on your device. Your data is never sent to any third party during export.
              </p>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-2">
              <p className="text-white font-semibold text-sm">Privacy Policy</p>
              <p className="text-gray-400 text-xs leading-relaxed">RecoverWell stores your profile — sobriety date, substances, check-ins, journal, habits, photos, sponsor and emergency contacts, and settings — in your private cloud account (Supabase) with a local copy on this device, so it syncs across devices. Row-level security means only your signed-in account can read it. We do not sell your data or share it with third parties. Push subscriptions are stored only to send reminders you enable. Exports are generated on your device. You can reset your data or delete your account entirely in the Danger Zone below.</p>
              <p className="text-gray-400 text-xs leading-relaxed">RecoverWell is a self-help companion, not a substitute for professional treatment. In crisis, call 988 or SAMHSA 1-800-662-4357.</p>
            </div>
            <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
              <p className="text-white font-semibold text-sm flex items-center gap-2"><Lock className="w-4 h-4 text-emerald-400" /> App Lock (PIN)</p>
              <p className="text-gray-400 text-xs">{pinEnabled ? 'A PIN is set on this device. You will be asked for it when the app opens.' : 'Set a 4-digit PIN asked for when the app opens on this device.'}</p>
              <input
                type="password" inputMode="numeric" maxLength={4} value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="4-digit PIN" aria-label="App lock PIN"
                className="w-full bg-gray-800 border border-gray-700 min-w-0 rounded-3xl px-4 py-3 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
              />
              {pinMsg && <p className="break-words text-xs text-emerald-400">{pinMsg}</p>}
              <div className="flex flex-col gap-2 min-[390px]:flex-row">
                <button
                  onClick={async () => {
                    if (pin.length !== 4) { setPinMsg('Enter exactly 4 digits.'); return; }
                    localStorage.setItem('recoverwell_pin_hash', await hashPin(pin));
                    sessionStorage.setItem('recoverwell_unlocked', '1');
                    setPin(''); setPinMsg('PIN set on this device.');
                  }}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-full text-sm font-extrabold min-h-[44px]"
                >Set PIN</button>
                {pinEnabled && (
                  <button
                    onClick={() => { localStorage.removeItem('recoverwell_pin_hash'); setPinMsg('PIN removed.'); }}
                    className="min-h-[44px] shrink-0 rounded-3xl bg-gray-800 px-4 text-sm text-gray-300"
                  >Remove</button>
                )}
              </div>
            </div>
          </div>
        );

      case 'danger':
        return (
          <div className="space-y-4">
            <div className="bg-red-900/20 border border-red-700/40 rounded-3xl p-4">
              <p className="text-red-400 font-semibold text-sm mb-1">Danger Zone</p>
              <p className="text-gray-400 text-sm">Resetting will permanently delete all your sobriety data, mood logs, journal entries, and progress. This cannot be undone.</p>
            </div>
            {!resetConfirm ? (
              <button
                onClick={() => setResetConfirm(true)}
                className="w-full break-words px-4 border border-red-700/60 text-red-400 py-3 rounded-full font-extrabold min-h-[48px] hover:bg-red-900/30 transition-all"
              >
                Reset All Data
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-white text-sm text-center font-semibold">Are you absolutely sure?</p>
                <button
                  onClick={onReset}
                  className="w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-full font-extrabold min-h-[48px]"
                >
                  Yes, Delete Everything
                </button>
                <button
                  onClick={() => setResetConfirm(false)}
                  className="w-full break-words px-4 bg-gray-800 text-gray-300 py-3 rounded-full font-extrabold min-h-[48px]"
                >
                  Cancel
                </button>
              </div>
            )}
            <div className="border-t border-gray-800 pt-4 space-y-3">
              <p className="text-red-400 font-semibold text-sm">Delete Account</p>
              <p className="text-gray-400 text-sm">Permanently deletes your account and all cloud data. This cannot be undone.</p>
              {deleteError && <p className="break-words text-xs text-red-400 [overflow-wrap:anywhere]" role="alert">{deleteError}</p>}
              {!deleteConfirm ? (
                <button onClick={() => setDeleteConfirm(true)} className="w-full break-words px-4 border border-red-700/60 text-red-400 py-3 rounded-full font-extrabold min-h-[48px] hover:bg-red-900/30 transition-all">
                  Delete My Account
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-white text-sm text-center font-semibold">Delete your account forever?</p>
                  <button
                    onClick={async () => {
                      const result = await deleteAccount();
                      if (result.ok) { onClose(); if (onSignOut) onSignOut(); }
                      else setDeleteError('Account deletion is not enabled on the server yet. Your data was not deleted. (' + result.error + ')');
                    }}
                    className="w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-full font-extrabold min-h-[48px]"
                  >Yes, Delete My Account</button>
                  <button onClick={() => setDeleteConfirm(false)} className="w-full break-words px-4 bg-gray-800 text-gray-300 py-3 rounded-full font-extrabold min-h-[48px]">Cancel</button>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        backgroundColor: 'rgba(18,11,38,0.82)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'flex-end',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="mx-auto max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[32px] border-t border-gray-800 bg-gray-950"
        style={{ animation: 'slide-up 0.25s ease-out' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-800 px-4 pb-4 pt-5 min-[390px]:px-5">
          {section ? (
            <button onClick={() => setSection(null)} className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-gray-800 bg-gray-900 px-4 py-2 text-sm font-bold text-gray-300 transition-all hover:border-cyan-400/60 hover:text-white active:scale-95">
              ← Back
            </button>
          ) : (
            <div className="min-w-0"><p className="break-words text-[11px] font-extrabold uppercase tracking-wider text-cyan-400">Mission Control</p><h2 className="break-words text-2xl font-black leading-tight text-white">Headquarters</h2></div>
          )}
          <button onClick={onClose} aria-label="Close Headquarters" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-800 bg-gray-900 text-gray-400 transition-all hover:border-cyan-400/60 hover:text-white active:scale-95">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 min-[390px]:px-5">
          {!section ? (
            <div className="space-y-2">
              {/* Traveler card */}
              {(() => { const lvl = levelForXP(userData.zenoXP || 0);
                const days = userData.sobrietyDate ? Math.floor(Math.max(0, Date.now() - new Date(userData.sobrietyDate).getTime()) / 86400000) : 0;
                return (
                <div className="rounded-3xl p-4 mb-2" style={{ background: 'linear-gradient(135deg,rgba(103,215,232,.18),rgba(201,147,245,.18))', border: '1px solid rgba(255,255,255,.16)' }}>
                  <div className="flex items-center gap-3">
                    <AvatarArt id={userData.zenoAvatar || 'astronaut'} size={56} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-white font-extrabold text-lg truncate">{userData.name || 'Traveler'}</p>
                      <p className="text-gray-400 text-xs font-bold">Level {lvl.level} · {userData.zenoXP || 0} XP</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="min-w-0"><p className="break-words text-lg font-black text-white [overflow-wrap:anywhere] min-[390px]:text-xl">{days}</p><p className="break-words text-[11px] font-bold text-gray-400">Orbit days</p></div>
                    <div className="min-w-0"><p className="break-words text-lg font-black text-white [overflow-wrap:anywhere] min-[390px]:text-xl">{userData.zenoXP || 0}</p><p className="break-words text-[11px] font-bold text-gray-400">Total XP</p></div>
                    <div className="min-w-0"><p className="break-words text-lg font-black text-white [overflow-wrap:anywhere] min-[390px]:text-xl">{lvl.level}</p><p className="break-words text-[11px] font-bold text-gray-400">Level</p></div>
                  </div>
                  <div className="h-2.5 rounded-full mt-3 overflow-hidden" style={{ background: 'rgba(255,255,255,.14)' }} role="progressbar" aria-valuenow={lvl.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
                    <div className="h-full rounded-full transition-all" style={{ width: lvl.pct + '%', background: 'linear-gradient(90deg,#67D7E8,#F6C453)' }} />
                  </div>
                  <p className="text-gray-400 text-[11px] font-bold mt-1">{lvl.into} / {lvl.span} XP to level {lvl.level + 1}</p>
                  {Array.isArray(userData.zenoStruggles) && userData.zenoStruggles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {userData.zenoStruggles.map(id => {
                        const x = STRUGGLES.find(v => v.id === id);
                        return x ? <span key={id} className="max-w-full break-words rounded-full border border-gray-700 bg-gray-900/60 px-2.5 py-1 text-[11px] font-extrabold text-cyan-100">{x.icon} {x.label}</span> : null;
                      })}
                    </div>
                  )}
                  <button onClick={() => setSection('profile')} className="mt-3 min-h-[44px] max-w-full break-words rounded-full px-4 py-2 bg-gray-900/70 border border-cyan-400/40 text-cyan-400 text-xs font-extrabold transition-all active:scale-95">
                    Edit avatar &amp; forces
                  </button>
                </div>); })()}
              {/* Account info */}
              {userEmail && (
                <div className="bg-gray-900 border border-gray-800 rounded-3xl px-4 py-3 flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-gray-400 text-xs">Signed in as</p>
                    <p className="text-white text-sm font-medium truncate">{userEmail}</p>
                  </div>
                </div>
              )}

              {SECTIONS.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={`zeno-card-in flex min-h-[64px] w-full items-center gap-3 rounded-[24px] border p-4 text-left transition-all active:scale-[0.98] min-[390px]:gap-4 ${
                    s.id === 'danger'
                      ? 'border-red-900/40 bg-red-900/10 hover:bg-red-900/20'
                      : 'border-gray-800 bg-gray-900 hover:bg-gray-800'
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: s.color + '22' }}
                  >
                    <s.icon style={{ width: '18px', height: '18px', color: s.color }} />
                  </div>
                  <span className={`min-w-0 flex-1 break-words text-sm font-medium ${s.id === 'danger' ? 'text-red-400' : 'text-white'}`}>
                    {s.label}
                  </span>
                  <ChevronRight className="w-5 h-5 text-cyan-400 flex-shrink-0" aria-hidden="true" />
                </button>
              ))}
              {/* Sign out */}
              {onSignOut && (
                <div className="pt-2 border-t border-gray-800 mt-2">
                  {!signOutConfirm ? (
                    <button
                      onClick={() => setSignOutConfirm(true)}
                      className="flex min-h-[64px] w-full items-center gap-3 rounded-3xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:bg-gray-800 min-[390px]:gap-4"
                    >
                      <div className="w-9 h-9 rounded-3xl bg-gray-700/50 flex items-center justify-center flex-shrink-0">
                        <LogOut className="w-4 h-4 text-gray-400" />
                      </div>
                      <span className="min-w-0 break-words text-sm font-medium text-gray-300">Sign Out</span>
                    </button>
                  ) : (
                    <div className="bg-gray-900 border border-gray-700 rounded-3xl p-4 space-y-3">
                      <p className="text-white text-sm font-semibold">Sign out of RecoverWell?</p>
                      <p className="text-gray-400 text-xs">Your data is safely stored in the cloud.</p>
                      <div className="flex flex-col gap-2 min-[390px]:flex-row">
                        <button onClick={onSignOut} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-full text-sm font-extrabold min-h-[44px]">
                          Sign Out
                        </button>
                        <button onClick={() => setSignOutConfirm(false)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-full text-sm font-extrabold min-h-[44px]">
                          Stay
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <h3 className="mb-4 break-words font-bold text-white">
                {SECTIONS.find(s => s.id === section)?.label}
              </h3>
              {renderSection()}
            </>
          )}
        </div>
        <div className="h-8" />
      </div>
    </div>
  );
}
