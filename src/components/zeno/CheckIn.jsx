import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Phone, MessageSquare, Wind, Waves, Sparkles, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { RobotCompanion, StarMascot, Planet } from './Art';
import { ZenoSkeleton, ZenoError } from './Extras';
import { SparkleBurst } from './Alive';
import { awardXP, TRIGGERS, dailyAction } from '../../lib/zeno';

// 15-second cosmic check-in: gravitational pull -> sector scan -> note -> routed support.
// Original copy throughout; no shame language at any intensity.

const SEGMENT_COLORS = [
  '#6FE3E0', '#7FE3C8', '#8FE3B0', '#A8E08A', '#C6D94E',
  '#E3D44E', '#F2C94C', '#F5B04A', '#F2994A', '#F27059',
];

function zoneFor(v) {
  if (v >= 8) return { label: 'Critical pull', color: '#F27059', blurb: 'The pull is strong right now. That is information, not a verdict — and you do not have to ride it alone.' };
  if (v >= 4) return { label: 'Tension', color: '#F2C94C', blurb: 'Something is tugging at your orbit. Naming it early is exactly how you stay on course.' };
  return { label: 'Calm', color: '#6FE3E0', blurb: 'Steady orbit. Checking in while things are calm builds the signal for harder days.' };
}

const glass = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 28,
};
const ctaStyle = {
  background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)',
  color: '#3B1530',
  borderRadius: 24,
};
const yellowStyle = { background: '#F5C542', color: '#3B2A05', borderRadius: 24 };

export default function CheckIn({ userData, onUpdateUser, onClose, onNavigate, onOpenGame, loading = false, error = null, onRetry }) {
  const [step, setStep] = useState(1); // 1 pull, 2 triggers, 3 note, 4 result
  const [intensity, setIntensity] = useState(3);
  const [triggers, setTriggers] = useState([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(90);
  const barRef = useRef(null);
  const draggingRef = useRef(false);

  const zone = zoneFor(intensity);
  const survival = step === 4 && intensity >= 8;
  // Gentle mascot reaction per zone — critical gets only a soft pulse, never anything alarming.
  const zoneMascotClass = intensity >= 8 ? 'alive-critical-pulse' : intensity >= 4 ? 'alive-wiggle' : 'alive-face-bounce';
  const zoneMascotStyle = {
    transform: `scale(${intensity >= 8 ? 0.98 : intensity >= 4 ? 1.03 : 1}) rotate(${intensity >= 4 && intensity < 8 ? -1.5 : 0}deg)`,
    filter: `drop-shadow(0 0 ${intensity >= 8 ? 10 : 18}px ${zone.color}66)`,
    transition: 'transform 0.45s ease, filter 0.45s ease',
  };

  // 90-second survival countdown (only on the high-intensity result screen).
  useEffect(() => {
    if (!survival || secondsLeft <= 0) return undefined;
    const t = setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [survival, secondsLeft]);

  const setFromPointer = (clientX) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setIntensity(Math.round(ratio * 10));
  };

  const toggleTrigger = (t) =>
    setTriggers((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const save = () => {
    if (saved || saving) return;
    setSaving(true);
    setSaveError(null);
    // Brief in-concept saving beat; the write itself is synchronous.
    setTimeout(() => {
      try {
        const entry = {
          date: new Date().toISOString(),
          intensity,
          triggers,
          note: note.trim(),
        };
        const prev = Array.isArray(userData?.zenoCheckIns) ? userData.zenoCheckIns : [];
        onUpdateUser?.({ zenoCheckIns: [...prev, entry] });
        awardXP(15, 'Check-in complete');
        setSaved(true);
        setSecondsLeft(90);
        setStep(4);
      } catch {
        setSaveError('Your check-in could not be saved to the ship log. Nothing was lost — your answers are still here.');
      } finally {
        setSaving(false);
      }
    }, 550);
  };

  const goTools = (tool) => {
    onNavigate?.('tools', tool);
    onClose?.();
  };
  const goGame = (game) => {
    onOpenGame?.(game);
    onClose?.();
  };

  return createPortal((
    <div
      className="fixed inset-0 z-[70] h-dvh touch-pan-y overflow-x-clip overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
      role="dialog"
      aria-modal="true"
      aria-label="Check in"
      style={{ background: 'linear-gradient(180deg,#17102E 0%,#241447 100%)', color: '#fff' }}
    >
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] min-[360px]:px-5">
        {/* Header — close is always available */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className="h-2 rounded-full transition-all"
                style={{
                  width: step >= n && step < 4 ? 26 : 10,
                  background: step === 4 || step >= n ? '#67D7E8' : 'rgba(255,255,255,0.22)',
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in"
            className="alive-press flex h-11 w-11 items-center justify-center rounded-full text-white"
            style={glass}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading && (
          <div className="mt-8 flex-1">
            <ZenoSkeleton rows={4} label="Warming up the pull scanner…" />
          </div>
        )}
        {!loading && error && (
          <div className="mt-8 flex-1">
            <ZenoError
              title="The scanner hit space static"
              body={typeof error === 'string' ? error : 'Your check-in could not load. Your progress is safe — try again in a moment.'}
              onRetry={onRetry}
            />
          </div>
        )}

        {!loading && !error && step === 1 && (
          <div className="zeno-card-in alive-stagger mt-4 flex flex-1 flex-col">
            <div className="flex justify-center">
              <div className="w-[104px] max-w-full" style={zoneMascotStyle}><div className={zoneMascotClass}><div className="zeno-bob"><RobotCompanion size={104} /></div></div></div>
            </div>
            <h2 className="mt-3 break-words text-center text-3xl font-extrabold leading-tight">
              How strong is the pull right now?
            </h2>
            <p className="mt-2 text-center text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              Fifteen seconds, honest numbers. There is no wrong reading on this scanner.
            </p>

            <div className="mt-7 min-w-0 p-4 min-[390px]:p-5" style={glass}>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-5xl font-extrabold leading-none" aria-live="polite">
                    <span key={intensity} className="alive-msg-pop inline-block">{intensity}</span><span className="text-xl" style={{ color: '#9A92B8' }}>/10</span>
                  </div>
                  <div className="mt-2 text-sm font-bold" style={{ color: zone.color, transition: 'color 0.35s ease' }}>{zone.label}</div>
                </div>
                <div aria-hidden="true" style={{ transform: `scale(${1 + intensity * 0.012})`, filter: `drop-shadow(0 0 12px ${zone.color}55)`, transition: 'transform 0.45s ease, filter 0.45s ease' }}><Planet size={52} /></div>
              </div>

              {/* Segmented gravitational-pull bar: tap or drag */}
              <div
                ref={barRef}
                className="mt-5 flex touch-none gap-1 min-[390px]:gap-1.5"
                role="presentation"
                onPointerDown={(e) => { draggingRef.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); setFromPointer(e.clientX); }}
                onPointerMove={(e) => { if (draggingRef.current) setFromPointer(e.clientX); }}
                onPointerUp={() => { draggingRef.current = false; }}
                onPointerCancel={() => { draggingRef.current = false; }}
              >
                {SEGMENT_COLORS.map((color, i) => {
                  const value = i + 1;
                  const filled = intensity >= value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`Set craving intensity to ${value} of 10`}
                      aria-pressed={intensity === value}
                      onClick={() => setIntensity(value)}
                      className={`h-14 min-w-0 flex-1 transition-all ${filled ? 'alive-seg-wave' : ''}`}
                      style={{
                        '--d': `${i * 45}ms`,
                        borderRadius: 10,
                        background: filled ? color : 'rgba(255,255,255,0.10)',
                        border: `1px solid ${filled ? color : 'rgba(255,255,255,0.14)'}`,
                        transform: intensity === value ? 'scaleY(1.08)' : 'scaleY(1)',
                        boxShadow: filled ? `0 0 14px ${color}55` : 'none',
                      }}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-x-2 gap-y-1 text-[11px] font-semibold" style={{ color: '#9A92B8' }}>
                <span>0 · barely a whisper</span>
                <span>10 · full gravity</span>
              </div>

              {/* Accessible slider mirrors the segments */}
              <label className="mt-4 block text-xs font-bold" style={{ color: '#C9C2E0' }} htmlFor="zeno-pull-range">
                Craving intensity
              </label>
              <input
                id="zeno-pull-range"
                type="range"
                min="0"
                max="10"
                step="1"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="mt-1 h-11 w-full accent-[#67D7E8]"
                aria-valuetext={`${intensity} of 10, ${zone.label}`}
              />
              <button
                type="button"
                onClick={() => setIntensity(0)}
                className="alive-press mt-1 flex min-h-[44px] items-center px-2 text-left text-xs font-bold leading-tight underline underline-offset-2"
                style={{ color: intensity === 0 ? '#67D7E8' : '#9A92B8' }}
              >
                No pull at all — set it to 0
              </button>

              <p className="mt-4 text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>{zone.blurb}</p>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="alive-press mt-6 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
              style={ctaStyle}
            >
              Scan the sector <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {!loading && !error && step === 2 && (
          <div className="zeno-card-in alive-stagger mt-4 flex flex-1 flex-col">
            <div className="flex justify-center">
              <div className="alive-face-bounce w-[88px] max-w-full"><div className="zeno-float"><StarMascot size={88} /></div></div>
            </div>
            <h2 className="mt-3 break-words text-center text-3xl font-extrabold leading-tight">Sector scan</h2>
            <p className="mt-2 text-center text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              What is drifting nearby? Tap anything that fits — or nothing at all. Both are useful data.
            </p>

            <div className="alive-stagger mt-6 flex flex-wrap justify-center gap-2.5">
              {(TRIGGERS || []).map((t) => {
                const selected = triggers.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTrigger(t)}
                    className="zeno-pop alive-press relative flex min-h-[48px] max-w-full items-center gap-1.5 break-words px-4 py-2.5 text-left text-sm font-bold leading-tight transition-all"
                    style={{
                      borderRadius: 999,
                      background: selected ? '#67D7E8' : 'rgba(255,255,255,0.08)',
                      border: `1px solid ${selected ? '#67D7E8' : 'rgba(255,255,255,0.14)'}`,
                      color: selected ? '#12303A' : '#fff',
                    }}
                  >
                    {selected && (
                      <>
                        <span className="alive-msg-pop inline-flex"><Check className="alive-check-draw h-4 w-4" /></span>
                        {[['12%', '-9px', '0ms'], ['50%', '-13px', '70ms'], ['88%', '-9px', '140ms']].map(([x, y, d]) => (
                          <span key={d} aria-hidden="true" className="alive-sparkle pointer-events-none" style={{ '--x': x, '--y': y, '--d': d }} />
                        ))}
                      </>
                    )}
                    {t}
                  </button>
                );
              })}
            </div>

            <div className="mt-auto pt-8">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="alive-press flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
                style={ctaStyle}
              >
                {triggers.length ? `Continue (${triggers.length} spotted)` : 'Continue'} <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="alive-press mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 break-words px-4 py-2 text-center text-sm font-bold leading-tight"
                style={{ color: '#C9C2E0' }}
              >
                <ArrowLeft className="h-4 w-4" /> Back to the pull meter
              </button>
            </div>
          </div>
        )}

        {!loading && !error && step === 3 && (
          <div className="zeno-card-in alive-stagger mt-4 flex flex-1 flex-col">
            <div className="flex justify-center">
              <div className="alive-blink w-[88px] max-w-full"><div className="zeno-bob"><RobotCompanion size={88} /></div></div>
            </div>
            <h2 className="mt-3 break-words text-center text-3xl font-extrabold leading-tight">Anything to log?</h2>
            <p className="mt-2 text-center text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              Optional. A few words now can be a handrail for future you.
            </p>

            <div className="mt-6 min-w-0 p-4 min-[390px]:p-5" style={glass}>
              <div className="alive-stagger flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full px-3 py-1.5" style={{ background: 'rgba(255,255,255,0.10)', color: zone.color }}>
                  Pull {intensity}/10 · {zone.label}
                </span>
                {triggers.map((t) => (
                  <span key={t} className="rounded-full px-3 py-1.5" style={{ background: 'rgba(103,215,232,0.16)', color: '#A8E9F2' }}>
                    {t}
                  </span>
                ))}
              </div>
              <label className="mt-5 block text-xs font-bold" style={{ color: '#C9C2E0' }} htmlFor="zeno-checkin-note">
                Note (optional)
              </label>
              <textarea
                id="zeno-checkin-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="e.g. Long shift, skipped lunch, heading home past the old spot…"
                className="mt-2 w-full min-w-0 max-w-full resize-none p-4 text-base text-white outline-none placeholder:text-[#9A92B8]"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 20 }}
              />
            </div>

            <div className="mt-auto pt-8">
              {saveError && (
                <div className="mb-4" role="alert">
                  <ZenoError title="Save hit a snag" body={saveError} onRetry={save} />
                </div>
              )}
              <button
                type="button"
                onClick={save}
                disabled={saving}
                aria-busy={saving}
                className="alive-press flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold disabled:opacity-60"
                style={ctaStyle}
              >
                {saving
                  ? <><span className="zeno-skeleton-star" aria-hidden="true" /> Saving to the ship log…</>
                  : <>Save check-in · +15 XP <Sparkles className="h-5 w-5" /></>}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="alive-press mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 break-words px-4 py-2 text-center text-sm font-bold leading-tight"
                style={{ color: '#C9C2E0' }}
              >
                <ArrowLeft className="h-4 w-4" /> Back to sector scan
              </button>
            </div>
          </div>
        )}

        {!loading && !error && step === 4 && intensity >= 8 && (
          <div className="zeno-card-in mt-2 flex flex-1 flex-col items-center text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ color: '#F5C542' }}>
              90-second survival mode
            </p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight">You only have to do the next 90 seconds.</h2>
            <p className="mt-2 w-full max-w-sm break-words text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              A pull this strong is a wave, and waves crest and fall. Breathe with the circle.
              You already did the brave part — you said it out loud here.
            </p>

            <div className="relative mt-8 flex aspect-square w-[min(13rem,72vw)] items-center justify-center">
              <div
                className="zeno-breathe absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(103,215,232,0.35) 0%, rgba(238,147,168,0.18) 55%, rgba(255,255,255,0) 72%)',
                  border: '1px solid rgba(103,215,232,0.45)',
                }}
                aria-hidden="true"
              />
              {[0, 1].map((i) => (
                <span
                  key={i}
                  className="alive-breath-ring"
                  style={{ '--d': `${i * 2300}ms`, borderColor: i ? 'rgba(238,147,168,0.4)' : 'rgba(103,215,232,0.5)' }}
                  aria-hidden="true"
                />
              ))}
              <div className="relative max-w-full px-6 text-center">
                <div className="text-6xl font-extrabold tabular-nums" aria-live="polite">{secondsLeft}</div>
                <div className="mt-1 text-xs font-bold" style={{ color: '#C9C2E0' }}>
                  {secondsLeft > 0 ? 'seconds · breathe in… and out…' : 'You made it through. Still here. Still steering.'}
                </div>
              </div>
            </div>

            <div className="mt-8 grid w-full grid-cols-1 gap-3 min-[390px]:grid-cols-2">
              <a
                href="tel:988"
                className="flex min-h-[56px] min-w-0 items-center justify-center gap-2 break-words px-3 py-3 text-center text-base font-extrabold leading-tight"
                style={yellowStyle}
              >
                <Phone className="h-5 w-5" /> Call 988
              </a>
              <a
                href="sms:988"
                className="flex min-h-[56px] min-w-0 items-center justify-center gap-2 break-words px-3 py-3 text-center text-base font-extrabold leading-tight"
                style={{ ...glass, color: '#fff', borderRadius: 24 }}
              >
                <MessageSquare className="h-5 w-5" /> Text 988
              </a>
            </div>
            <button
              type="button"
              onClick={() => goTools('craving')}
              className="alive-press mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
              style={ctaStyle}
            >
              <Waves className="h-5 w-5" /> Open craving tools
            </button>
            <button
              type="button"
              onClick={onClose}
              className="alive-press mt-3 min-h-[48px] w-full break-words px-4 py-2 text-sm font-bold leading-tight"
              style={{ color: '#C9C2E0' }}
            >
              I am steadier now — close
            </button>
          </div>
        )}

        {!loading && !error && step === 4 && intensity >= 5 && intensity < 8 && (
          <div className="zeno-card-in alive-stagger mt-4 flex flex-1 flex-col items-center text-center">
            <div className="alive-face-bounce relative w-[104px] max-w-full"><SparkleBurst /><div className="zeno-float"><StarMascot size={104} /></div></div>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight">Logged. That took honesty.</h2>
            <p className="mt-2 w-full max-w-sm break-words text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              A {intensity}/10 pull is real, and catching it at this altitude gives you options.
              A couple of slow breaths can lower the gravity before it climbs.
            </p>
            <div className="mt-7 w-full min-w-0 p-4 text-left min-[390px]:p-5" style={glass}>
              <div className="flex items-center gap-3">
                <Wind className="h-6 w-6 shrink-0" style={{ color: '#67D7E8' }} />
                <div>
                  <div className="font-extrabold">Try the breathing game</div>
                  <div className="text-sm" style={{ color: '#C9C2E0' }}>Three minutes of slow orbit breathing.</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => goGame('breathing')}
              className="alive-press mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
              style={ctaStyle}
            >
              <Wind className="h-5 w-5" /> Start breathing
            </button>
            <button
              type="button"
              onClick={() => goTools('craving')}
              className="alive-press mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
              style={{ ...glass, color: '#fff', borderRadius: 24 }}
            >
              <Waves className="h-5 w-5" /> Open craving tools instead
            </button>
            <button type="button" onClick={onClose} className="alive-press mt-3 min-h-[48px] w-full break-words px-4 py-2 text-sm font-bold leading-tight" style={{ color: '#C9C2E0' }}>
              Done for now
            </button>
          </div>
        )}

        {!loading && !error && step === 4 && intensity < 5 && (
          <div className="zeno-card-in alive-stagger mt-4 flex flex-1 flex-col items-center text-center">
            <div className="alive-face-bounce relative w-[104px] max-w-full"><SparkleBurst /><div className="zeno-bob"><RobotCompanion size={104} /></div></div>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight">Steady orbit, traveler.</h2>
            <p className="mt-2 w-full max-w-sm break-words text-sm leading-relaxed" style={{ color: '#C9C2E0' }}>
              Pull at {intensity}/10 and you still showed up to log it. That is how calm days
              become a pattern instead of luck. +15 XP banked.
            </p>
            <div className="mt-7 w-full min-w-0 p-4 text-left min-[390px]:p-5" style={glass}>
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-6 w-6 shrink-0" style={{ color: '#F6C453' }} />
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: '#F6C453' }}>
                    Today&apos;s small mission
                  </div>
                  <div className="mt-1 font-bold leading-snug">{dailyAction()}</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="alive-press mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
              style={ctaStyle}
            >
              Back to the journey <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  ), document.body);
}
