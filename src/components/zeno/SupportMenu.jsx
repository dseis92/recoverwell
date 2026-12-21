import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X, LifeBuoy, Phone, MessageSquare, PenLine, Users, Wind, Waves,
  MapPin, Shield, Radar, ChevronRight, Check, Sparkles,
} from 'lucide-react';
import { Astronaut, Planet } from './Art';
import { ZenoSkeleton, ZenoError, ZenoEmpty } from './Extras';
import { awardXP } from '../../lib/zeno';

// Support station: one calm sheet for hard moments. Every row is a door,
// never a lecture. Tool/section ids verified against src/tabs/Tools.jsx
// ('grounding' | 'craving' | 'relapse') and src/tabs/Resources.jsx ('meetings').
//
// NOTE: onUpdateUser is accepted optionally (beyond the core props) so the
// "log a difficult moment" entry can persist to userData.zenoTurbulence —
// the parent should pass it the same way it does to CheckIn.

const glass = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 24,
};

function Row({ icon: Icon, iconColor, title, sub, onClick, expanded, children, calm = false }) {
  return (
    <div style={glass} className={`${calm ? '' : 'alive-lift '}overflow-hidden`}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={children ? Boolean(expanded) : undefined}
        className={`${calm ? '' : 'alive-press '}flex min-h-[68px] w-full min-w-0 items-center gap-3 px-3.5 py-3.5 text-left min-[390px]:gap-3.5 min-[390px]:px-4`}
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}
        >
          <Icon className="h-5 w-5" style={{ color: iconColor }} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words font-extrabold leading-snug text-white [overflow-wrap:anywhere]">{title}</span>
          <span className="mt-0.5 block break-words text-[13px] leading-snug [overflow-wrap:anywhere]" style={{ color: '#C9C2E0' }}>{sub}</span>
        </span>
        <ChevronRight
          className="h-5 w-5 shrink-0 transition-transform"
          style={{ color: '#9A92B8', transform: expanded ? 'rotate(90deg)' : 'none' }}
        />
      </button>
      {expanded && children ? <div className={`${calm ? '' : 'alive-msg-pop '}min-w-0 px-3.5 pb-4 min-[390px]:px-4`}>{children}</div> : null}
    </div>
  );
}

export default function SupportMenu({ userData, onUpdateUser, onClose, onNavigate, onOpenCheckIn, loading = false, error = null, onRetry }) {
  const [open, setOpen] = useState(null); // 'crisis' | 'log' | 'contacts' | null
  const [note, setNote] = useState('');
  const [logged, setLogged] = useState(false);
  const [logError, setLogError] = useState(null);

  const toggle = (key) => setOpen((cur) => (cur === key ? null : key));

  const go = (tab, target) => {
    onNavigate?.(tab, target);
    onClose?.();
  };

  const saveLog = () => {
    const text = note.trim();
    if (!text || logged) return;
    try {
      const prev = Array.isArray(userData?.zenoTurbulence) ? userData.zenoTurbulence : [];
      onUpdateUser?.({ zenoTurbulence: [...prev, { date: new Date().toISOString(), note: text }] });
      awardXP(10, 'Logged honestly');
      setLogError(null);
      setLogged(true);
    } catch {
      setLogError('That log entry could not be saved. Your words are still in the box — try once more.');
    }
  };

  // Defensive contact reads — real fields are sponsorName/sponsorPhone,
  // emergencyName/emergencyPhone, quickDialContacts[{name,phone}].
  const contacts = [
    { role: 'Sponsor', name: userData?.sponsorName, phone: userData?.sponsorPhone },
    { role: 'Emergency contact', name: userData?.emergencyName, phone: userData?.emergencyPhone },
    ...(Array.isArray(userData?.quickDialContacts) ? userData.quickDialContacts : [])
      .filter(Boolean)
      .map((c) => ({ role: c.role || 'Quick contact', name: c.name, phone: c.phone })),
  ].filter((c) => c.phone && String(c.phone).trim());

  return createPortal((
    <div
      className="alive-backdrop fixed inset-0 z-[70] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Support station"
      style={{ background: 'rgba(10,6,26,0.72)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="alive-sheet max-h-[92dvh] w-full max-w-md overflow-x-clip overflow-y-auto overscroll-contain px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 min-[360px]:px-5"
        style={{
          background: 'linear-gradient(180deg,#241447 0%,#17102E 100%)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '32px 32px 0 0',
          color: '#fff',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Yellow-accent header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 min-[390px]:gap-3">
            <div className="alive-blink w-12 shrink-0 min-[390px]:w-14"><div className="zeno-bob"><Astronaut size={56} /></div></div>
            <div className="min-w-0">
              <h2 className="break-words text-2xl font-extrabold leading-tight" style={{ color: '#F5C542' }}>
                Support station
              </h2>
              <p className="mt-0.5 break-words text-sm leading-snug" style={{ color: '#C9C2E0' }}>
                Dock here any time the flight gets rough. No judgment at this station — just options.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support station"
            className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
            style={glass}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="mt-6">
            <ZenoSkeleton rows={4} label="Docking at the support station…" />
          </div>
        ) : error ? (
          <div className="mt-6">
            <ZenoError
              title="The support station hit static"
              body={typeof error === 'string' ? error : 'Support options could not load. Crisis help is still one call away: 988, any time.'}
              onRetry={onRetry}
            />
            <a
              href="tel:988"
              className="flex min-h-[56px] items-center justify-center gap-2 break-words px-3 py-3 text-center text-base font-extrabold leading-tight [overflow-wrap:anywhere]"
              style={{ background: '#F5C542', color: '#3B2A05', borderRadius: 24 }}
            >
              <Phone className="h-5 w-5" /> Call or text 988
            </a>
          </div>
        ) : (
        <div className="alive-stagger mt-5 flex flex-col gap-3">
          {/* Crisis help now */}
          <Row
            icon={LifeBuoy}
            iconColor="#F5C542"
            title="Crisis help now"
            sub="Real humans, 24/7, free and confidential"
            onClick={() => toggle('crisis')}
            expanded={open === 'crisis'}
            calm
          >
            <div className="flex flex-col gap-2.5">
              <a
                href="tel:988"
                className="flex min-h-[56px] items-center justify-center gap-2 break-words px-3 py-3 text-center text-base font-extrabold leading-tight [overflow-wrap:anywhere]"
                style={{ background: '#F5C542', color: '#3B2A05', borderRadius: 24 }}
              >
                <Phone className="h-5 w-5" /> Call or text 988
              </a>
              <div className="grid grid-cols-1 gap-2.5 min-[390px]:grid-cols-2">
                <a
                  href="sms:988"
                  className="flex min-h-[48px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-2.5 text-center text-sm font-extrabold leading-tight text-white [overflow-wrap:anywhere]"
                  style={{ ...glass, borderRadius: 20 }}
                >
                  <MessageSquare className="h-4 w-4" /> Text 988
                </a>
                <a
                  href="sms:741741?&body=HOME"
                  className="flex min-h-[48px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-2.5 text-center text-sm font-extrabold leading-tight text-white [overflow-wrap:anywhere]"
                  style={{ ...glass, borderRadius: 20 }}
                >
                  <MessageSquare className="h-4 w-4" /> Text HOME to 741741
                </a>
              </div>
              <a
                href="tel:18006624357"
                className="flex min-h-[48px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-2.5 text-center text-sm font-extrabold leading-tight text-white [overflow-wrap:anywhere]"
                style={{ ...glass, borderRadius: 20 }}
              >
                <Phone className="h-4 w-4" /> SAMHSA helpline · 1-800-662-4357
              </a>
              <p className="text-center text-xs leading-relaxed" style={{ color: '#9A92B8' }}>
                Reaching out is a steering move, not a surrender. You deserve support at full strength, not just on good days.
              </p>
            </div>
          </Row>

          {/* Log a difficult moment */}
          <Row
            icon={PenLine}
            iconColor="#EE93A8"
            title="Log a difficult moment"
            sub="Put it in the ship's log — honest counts"
            onClick={() => toggle('log')}
            expanded={open === 'log'}
          >
            {logged ? (
              <div className="zeno-pop p-4 text-center" style={{ ...glass, borderRadius: 20 }}>
                <Check className="alive-check-draw mx-auto h-7 w-7" style={{ color: '#8FE3B0' }} />
                <p className="mt-2 font-extrabold">Logged. +10 XP for honesty.</p>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
                  Writing it down moves it out of the shadows and into the map.
                  A hard moment is weather you passed through — it is not who you are.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="alive-press mt-4 flex min-h-[48px] w-full items-center justify-center break-words px-4 py-2.5 text-center text-sm font-extrabold leading-tight"
                  style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530', borderRadius: 20 }}
                >
                  Back to the journey
                </button>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold" style={{ color: '#C9C2E0' }} htmlFor="zeno-turbulence-note">
                  What happened, in your words?
                </label>
                <textarea
                  id="zeno-turbulence-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="e.g. Rough night, strong craving after work. Called a friend instead. Still shaky, still here."
                  className="mt-2 w-full min-w-0 max-w-full resize-none p-4 text-base text-white outline-none placeholder:text-[#9A92B8]"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 20 }}
                />
                {logError && (
                  <p className="mt-3 rounded-2xl p-3 text-sm font-semibold leading-relaxed" role="alert"
                    style={{ background: 'rgba(242,112,89,0.14)', border: '1px solid rgba(242,112,89,0.5)', color: '#F7C8C8' }}>
                    {logError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={saveLog}
                  disabled={!note.trim()}
                  className="alive-press mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530', borderRadius: 24 }}
                >
                  <Sparkles className="h-5 w-5" /> Save to my log · +10 XP
                </button>
                <p className="mt-2 text-center text-xs" style={{ color: '#9A92B8' }}>
                  Private to your profile. Slips and near-misses belong here too — the log is for learning, not grading.
                </p>
              </div>
            )}
          </Row>

          {/* Sponsor / quick contacts */}
          <Row
            icon={Users}
            iconColor="#67D7E8"
            title="Sponsor & quick contacts"
            sub={contacts.length ? 'One tap to call or text your people' : 'Your people, one tap away'}
            onClick={() => toggle('contacts')}
            expanded={open === 'contacts'}
          >
            {contacts.length > 0 && (
              <div className="mb-3 flex flex-col gap-2.5">
                {contacts.map((c, i) => {
                  const digits = String(c.phone).replace(/[^\d+]/g, '');
                  return (
                    <div key={`${c.role}-${i}`} className="flex min-w-0 items-center gap-2 p-3 min-[390px]:gap-3" style={{ ...glass, borderRadius: 20 }}>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-extrabold">{c.name || c.role}</div>
                        <div className="break-words text-xs leading-snug [overflow-wrap:anywhere]" style={{ color: '#9A92B8' }}>{c.role} · {c.phone}</div>
                      </div>
                      <a
                        href={`tel:${digits}`}
                        aria-label={`Call ${c.name || c.role}`}
                        className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                        style={{ background: '#67D7E8', color: '#12303A' }}
                      >
                        <Phone className="h-5 w-5" />
                      </a>
                      <a
                        href={`sms:${digits}`}
                        aria-label={`Text ${c.name || c.role}`}
                        className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
                        style={glass}
                      >
                        <MessageSquare className="h-5 w-5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
            {contacts.length === 0 && (
              <ZenoEmpty
                title="No crew saved yet"
                body="Add a sponsor or trusted person and they will be one tap away from here — especially on the loud days."
              />
            )}
            <p className="text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              Tip: the <span className="font-extrabold" style={{ color: '#67D7E8' }}>blue phone button at the bottom-right</span> of
              the screen opens your quick-dial crew from anywhere in the app
              {contacts.length ? '.' : ' — add your sponsor there so they are always one tap away.'}
            </p>
          </Row>

          <Row
            icon={Radar}
            iconColor="#F6C453"
            title="Check in now"
            sub="Fifteen seconds — how strong is the pull?"
            onClick={() => { onClose?.(); onOpenCheckIn?.(); }}
          />
          <Row
            icon={Waves}
            iconColor="#F27059"
            title="Craving tools"
            sub="Ride the wave, play the tape, use your plan"
            onClick={() => go('tools', 'craving')}
          />
          <Row
            icon={Wind}
            iconColor="#8FE3B0"
            title="Grounding"
            sub="Breathing, 5-4-3-2-1, and steadying self-talk"
            onClick={() => go('tools', 'grounding')}
          />
          <Row
            icon={MapPin}
            iconColor="#67D7E8"
            title="Meetings near me"
            sub="Find a room — in person or online"
            onClick={() => go('resources', 'meetings')}
          />
          <Row
            icon={Shield}
            iconColor="#F2A9B8"
            title="Relapse plan"
            sub="Your warning signs and what-to-do list, ready ahead of time"
            onClick={() => go('tools', 'relapse')}
          />
        </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 px-1 text-center">
          <span className="alive-tilt inline-flex"><Planet size={30} /></span>
          <p className="min-w-0 max-w-[260px] break-words text-xs leading-relaxed" style={{ color: '#9A92B8' }}>
            Asking for support is part of the mission, not a detour from it.
          </p>
        </div>
      </div>
    </div>
  ), document.body);
}
