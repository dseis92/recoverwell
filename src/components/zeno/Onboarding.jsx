import React, { useMemo, useState } from 'react';
import { STRUGGLES, TRIGGERS, WORLDS } from '../../lib/zeno';
import { Astronaut, Rocket, Planet, StarMascot, GuideMascot, AvatarArt, AVATARS } from './Art';

/* Cosmic-journey onboarding: welcome → nickname/avatar → Struggle Bingo → confirm.
   Original copy. Colours are inline so the app's light-mode overrides
   (which repaint .text-white etc.) can never wash this overlay out. */

const MAX_STRUGGLES = 6;
const STEPS = ['Welcome', 'Your traveller', 'Struggle Bingo', 'Planet map', 'First check-in', 'Confirm'];

const INK = '#FFFFFF';
const BODY = '#C9C2E0';
const MUTED = '#9A92B8';
const PLUM = '#3B1530';
const CYAN = '#67D7E8';
const GOLD = '#F6C453';
const GLASS = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
};

const SPARKLE_SPOTS = [[6, 10, 0], [88, 6, 0.3], [12, 82, 0.6], [92, 78, 0.15], [50, 2, 0.45]];
function AliveSparkles() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SPARKLE_SPOTS.map(([x, y, d], i) => (
        <span key={i} className="alive-sparkle" style={{ '--x': `${x}%`, '--y': `${y}%`, '--d': `${d}s` }} />
      ))}
    </span>
  );
}

function PrimaryButton({ children, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="alive-press alive-lift w-full break-words px-4 py-3 text-base font-extrabold leading-tight transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-4 min-[360px]:text-lg"
      style={{
        minHeight: 64,
        borderRadius: 24,
        color: PLUM,
        background: 'linear-gradient(135deg, #F7C8C8 0%, #EE93A8 100%)',
        boxShadow: '0 12px 32px rgba(238,147,168,0.35)',
        '--tw-ring-color': 'rgba(103,215,232,0.7)',
      }}
    >
      {children}
    </button>
  );
}

function OrbitProgress({ step }) {
  return (
    <div
      className="flex min-w-0 flex-1 items-center justify-center gap-0 px-1"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={STEPS.length}
      aria-valuenow={step + 1}
      aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}
    >
      {STEPS.map((label, i) => (
        <React.Fragment key={label}>
          {i > 0 && (
            <span
              aria-hidden="true"
              className={`${i <= step ? 'alive-progress-fill ' : ''}h-[3px] min-w-[6px] flex-1 rounded-full transition-all duration-500`}
              style={{ background: i <= step ? GOLD : 'rgba(255,255,255,0.18)' }}
            />
          )}
          <span
            aria-hidden="true"
            className={i === step ? 'alive-ring-pulse' : i < step ? 'alive-count-pop' : undefined}
            style={{
              width: i === step ? 18 : 12,
              height: i === step ? 18 : 12,
              borderRadius: '50%',
              flexShrink: 0,
              background: i < step ? GOLD : i === step ? CYAN : 'rgba(255,255,255,0.22)',
              border: i === step ? '3px solid rgba(103,215,232,0.35)' : '3px solid transparent',
              boxShadow: i === step ? '0 0 16px rgba(103,215,232,0.8)' : 'none',
              transition: 'all 0.45s cubic-bezier(.34,1.56,.64,1)',
              transform: i === step ? 'scale(1.15)' : 'scale(1)',
            }}
          />
        </React.Fragment>
      ))}
    </div>
  );
}

export default function Onboarding({ userData = {}, onComplete, onSkip, onOpenCheckIn }) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState(userData.name || '');
  const [avatar, setAvatar] = useState(
    AVATARS.some((a) => a.id === userData.zenoAvatar) ? userData.zenoAvatar : 'astronaut'
  );
  const [picked, setPicked] = useState(() =>
    Array.isArray(userData.zenoStruggles)
      ? userData.zenoStruggles.filter((id) => STRUGGLES.some((s) => s.id === id)).slice(0, MAX_STRUGGLES)
      : []
  );

  // Deterministic starfield (no layout shift between renders).
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => {
        const x = (i * 37.31 + 11) % 100;
        const y = (i * 53.77 + 7) % 100;
        const s = (i % 3) + 1;
        return { x, y, s, o: 0.25 + ((i * 13) % 70) / 100, gold: i % 9 === 0 };
      }),
    []
  );

  // First check-in (optional): null = not logged during onboarding.
  const [firstPull, setFirstPull] = useState(3);
  const [firstTriggers, setFirstTriggers] = useState([]);
  const [firstCheckIn, setFirstCheckIn] = useState(null); // {intensity, triggers} | 'skipped' | null
  const toggleFirstTrigger = (t) =>
    setFirstTriggers((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const toggleStruggle = (id) =>
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= MAX_STRUGGLES) return prev;
      return [...prev, id];
    });

  const finish = () => {
    const updates = {
      name: nickname.trim() || userData.name || '',
      zenoAvatar: avatar,
      zenoStruggles: picked,
      zenoOnboarded: true,
    };
    if (firstCheckIn && firstCheckIn !== 'skipped') {
      const prev = Array.isArray(userData.zenoCheckIns) ? userData.zenoCheckIns : [];
      updates.zenoCheckIns = [
        ...prev,
        { date: new Date().toISOString(), intensity: firstCheckIn.intensity, triggers: firstCheckIn.triggers, note: 'First check-in (onboarding)' },
      ];
    }
    onComplete?.(updates);
  };

  const avatarLabel = AVATARS.find((a) => a.id === avatar)?.label || 'Astronaut';
  const displayName = nickname.trim() || userData.name || 'traveller';

  return (
    <div
      className="fixed inset-0 z-[70] overflow-x-clip overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to RecoverWell"
      style={{
        fontFamily: "'Nunito', system-ui, -apple-system, sans-serif",
        color: INK,
        background:
          'radial-gradient(1100px 620px at 85% -10%, rgba(122,79,163,0.55), transparent 60%),' +
          'radial-gradient(800px 520px at -10% 110%, rgba(103,215,232,0.20), transparent 60%),' +
          'linear-gradient(180deg, #241447 0%, #17102E 55%, #120B26 100%)',
      }}
    >
      {/* starfield */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        {stars.map((s, i) => (
          <span
            key={i}
            className={i % 7 === 0 ? 'zeno-shimmer' : undefined}
            style={{
              position: 'absolute',
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              borderRadius: '50%',
              background: s.gold ? GOLD : '#FFFFFF',
              opacity: s.o,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] min-[360px]:px-5">
        {/* top bar: back · progress · skip */}
        <div className="flex items-center justify-between gap-2">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              aria-label={`Back to ${STEPS[step - 1]}`}
              className="alive-press flex items-center gap-1 rounded-full px-3 font-bold transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
              style={{ ...GLASS, minHeight: 44, minWidth: 44, color: BODY, '--tw-ring-color': 'rgba(103,215,232,0.7)' }}
            >
              <span aria-hidden="true">←</span> Back
            </button>
          ) : (
            <span className="w-[68px] shrink-0" aria-hidden="true" />
          )}
          <OrbitProgress step={step} />
          <button
            type="button"
            onClick={() => onSkip?.()}
            aria-label="Skip onboarding"
            className="alive-press rounded-full px-3 font-bold underline-offset-4 transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
            style={{ minHeight: 44, minWidth: 56, color: MUTED, '--tw-ring-color': 'rgba(103,215,232,0.7)' }}
          >
            Skip
          </button>
        </div>

        {/* ── (a) Welcome ─────────────────────────────── */}
        {step === 0 && (
          <div key="welcome" className="alive-msg-pop flex flex-1 flex-col">
            <h1
              className="mt-6 break-words text-center text-[40px] font-extrabold leading-tight tracking-tight min-[390px]:text-5xl"
              style={{
                background: 'linear-gradient(92deg, #F7C8C8 0%, #EE93A8 45%, #67D7E8 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              RecoverWell
            </h1>
            <p className="mt-2 text-center text-base font-bold" style={{ color: BODY }}>
              Your recovery, one small orbit at a time.
            </p>

            {/* guide speech bubble */}
            <div className="relative mt-7 flex items-end gap-2 min-[390px]:gap-3">
              <div className="zeno-bob relative w-16 shrink-0 min-[390px]:w-[86px]">
                <AliveSparkles />
                <Astronaut size={86} />
              </div>
              <div
                className="alive-msg-pop relative min-w-0 flex-1 break-words p-4"
                style={{ ...GLASS, borderRadius: 24, borderBottomLeftRadius: 8 }}
              >
                <p className="text-[15px] font-semibold leading-relaxed" style={{ color: INK }}>
                  Hey, I&apos;m Nova — your co-pilot. We&apos;ll travel this together, one
                  gentle day at a time. Some days the pull feels loud; that&apos;s just
                  gravity, and we&apos;ll learn how to quiet it, step by small step.
                </p>
                <p className="mt-2 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
                  No judgment out here. Just you, me, and a sky full of second chances.
                </p>
              </div>
            </div>

            {/* hero scene */}
            <div className="relative mx-auto mt-4 w-full max-w-[340px]" aria-hidden="true">
              <div className="zeno-float absolute left-0 top-6 w-16 min-[390px]:w-[84px]">
                <AliveSparkles />
                <Planet size={84} color="#B07CC6" />
              </div>
              <div className="zeno-bob absolute right-0 top-0 w-14 min-[390px]:w-[72px]" style={{ animationDelay: '0.6s' }}>
                <AliveSparkles />
                <GuideMascot size={72} pose="cheer" />
              </div>
              <div className="flex items-end justify-center">
                <div className="zeno-bob z-10 -mr-4 w-[52%] max-w-[168px] min-w-0">
                  <Astronaut size={168} />
                </div>
                <div className="zeno-float w-[46%] max-w-[150px] min-w-0" style={{ animationDelay: '0.4s' }}>
                  <Rocket size={150} />
                </div>
              </div>
            </div>

            <div className="mt-auto pt-8">
              <PrimaryButton onClick={() => setStep(1)} ariaLabel="Start onboarding">
                Start the journey 🚀
              </PrimaryButton>
              <p className="mt-3 text-center text-sm font-semibold" style={{ color: MUTED }}>
                Takes about a minute. You can change everything later.
              </p>
            </div>
          </div>
        )}

        {/* ── (b) Nickname + avatar ───────────────────── */}
        {step === 1 && (
          <div key="traveller" className="alive-msg-pop flex flex-1 flex-col">
            <h2 className="mt-7 text-3xl font-extrabold leading-tight" style={{ color: INK }}>
              Who&apos;s travelling with us?
            </h2>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
              Pick a name we can cheer for, and a traveller to ride along with you.
            </p>

            <label
              htmlFor="zeno-nickname"
              className="mt-6 text-sm font-extrabold uppercase tracking-wide"
              style={{ color: MUTED }}
            >
              Nickname
            </label>
            <input
              id="zeno-nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.slice(0, 24))}
              placeholder="What should we call you?"
              autoComplete="nickname"
              maxLength={24}
              className="mt-2 w-full min-w-0 max-w-full px-5 text-lg font-bold focus:outline-none focus-visible:ring-4"
              style={{
                ...GLASS,
                minHeight: 60,
                borderRadius: 24,
                color: INK,
                caretColor: CYAN,
                '--tw-ring-color': 'rgba(103,215,232,0.7)',
              }}
            />

            <p className="mt-7 text-sm font-extrabold uppercase tracking-wide" style={{ color: MUTED }}>
              Choose your traveller
            </p>
            <div className="alive-stagger mt-3 grid grid-cols-3 gap-2 min-[390px]:grid-cols-4 min-[390px]:gap-3" role="group" aria-label="Avatar choices">
              {AVATARS.map((a) => {
                const selected = avatar === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAvatar(a.id)}
                    aria-pressed={selected}
                    aria-label={`${a.label}${selected ? ', selected' : ''}`}
                    className="alive-press alive-lift relative flex min-w-0 flex-col items-center gap-1.5 rounded-[24px] px-1 py-3 transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
                    style={{
                      ...GLASS,
                      minHeight: 44,
                      border: selected ? `2px solid ${CYAN}` : '1px solid rgba(255,255,255,0.14)',
                      boxShadow: selected ? '0 0 0 3px rgba(103,215,232,0.30), 0 8px 24px rgba(103,215,232,0.25)' : 'none',
                      '--tw-ring-color': 'rgba(103,215,232,0.7)',
                    }}
                  >
                    <span className={selected ? 'alive-face-bounce block w-full max-w-[56px]' : 'block w-full max-w-[56px]'}>
                      <AvatarArt id={a.id} size={56} />
                    </span>
                    <span
                      className="max-w-full break-words text-center text-xs font-extrabold leading-tight"
                      style={{ color: selected ? CYAN : BODY }}
                    >
                      {a.label}
                    </span>
                    {selected && <AliveSparkles />}
                    {selected && (
                      <span aria-hidden="true" className="alive-ring-pulse pointer-events-none rounded-[24px]" style={{ position: 'absolute', inset: 0 }} />
                    )}
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="alive-count-pop absolute -right-1 -top-1 flex items-center justify-center rounded-full text-xs font-extrabold"
                        style={{ width: 24, height: 24, background: CYAN, color: PLUM }}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-auto pt-8">
              <PrimaryButton onClick={() => setStep(2)} ariaLabel="Continue to Struggle Bingo">
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* ── (c) Struggle Bingo ──────────────────────── */}
        {step === 2 && (
          <div key="bingo" className="alive-msg-pop flex flex-1 flex-col">
            <div className="mt-7 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-3xl font-extrabold leading-tight" style={{ color: INK }}>
                  Struggle Bingo
                </h2>
                <p className="mt-2 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
                  Tap the things that pull at you most. We&apos;ll aim your daily
                  missions and tools at exactly those — no wrong answers.
                </p>
              </div>
              <span
                key={picked.length}
                className="alive-count-pop shrink-0 rounded-full px-3 py-1.5 text-sm font-extrabold"
                style={{ ...GLASS, color: picked.length ? CYAN : MUTED }}
                aria-label={`${picked.length} of ${MAX_STRUGGLES} chosen`}
              >
                {picked.length}/{MAX_STRUGGLES}
              </span>
            </div>

            <div className="alive-stagger mt-5 grid grid-cols-2 gap-2.5 min-[390px]:gap-3" role="group" aria-label="Struggles, choose up to 6">
              {STRUGGLES.map((s) => {
                const selected = picked.includes(s.id);
                const full = !selected && picked.length >= MAX_STRUGGLES;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleStruggle(s.id)}
                    aria-pressed={selected}
                    aria-label={`${s.label}${selected ? ', selected' : ''}${full ? ', board full' : ''}`}
                    className="alive-press alive-lift relative flex min-w-0 items-center gap-2 px-3 py-3.5 text-left transition-transform active:scale-[0.97] focus:outline-none focus-visible:ring-4 min-[390px]:gap-2.5 min-[390px]:px-4"
                    style={{
                      minHeight: 64,
                      borderRadius: 24,
                      background: selected ? CYAN : 'rgba(255,255,255,0.08)',
                      border: selected ? `2px solid ${CYAN}` : '1px solid rgba(255,255,255,0.14)',
                      color: selected ? PLUM : INK,
                      opacity: full ? 0.45 : 1,
                      boxShadow: selected ? '0 8px 24px rgba(103,215,232,0.35)' : 'none',
                      '--tw-ring-color': 'rgba(103,215,232,0.7)',
                    }}
                  >
                    <span aria-hidden="true" className={`shrink-0 text-xl leading-none min-[390px]:text-2xl ${selected ? 'alive-face-bounce' : ''}`}>
                      {s.icon}
                    </span>
                    <span className="min-w-0 flex-1 break-words text-sm font-extrabold leading-snug min-[390px]:text-[15px]">{s.label}</span>
                    {selected && <AliveSparkles />}
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="alive-count-pop flex shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                        style={{ width: 22, height: 22, background: PLUM, color: CYAN }}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-center text-sm font-semibold" aria-live="polite" style={{ color: MUTED }}>
              {picked.length === 0
                ? 'Pick any that fit — or none at all, and explore freely.'
                : picked.length >= MAX_STRUGGLES
                  ? 'That\u2019s a full board. Tap one to swap it out.'
                  : `${picked.length} on your board. Add up to ${MAX_STRUGGLES - picked.length} more, or keep it simple.`}
            </p>

            <div className="mt-auto pt-6">
              <PrimaryButton onClick={() => setStep(3)} ariaLabel="Continue to see your planet map">
                Continue
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* ── (d) Planet-map reveal + how it works ────── */}
        {step === 3 && (
          <div key="planetmap" className="alive-msg-pop flex flex-1 flex-col">
            <h2 className="mt-7 break-words text-3xl font-extrabold leading-tight [overflow-wrap:anywhere]" style={{ color: INK }}>
              Your planet map, {displayName}
            </h2>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
              This is home base. Lessons and games orbit in worlds — finish one
              world to unlock the next, and your support tools are always open.
            </p>

            {/* mini orbit reveal */}
            <div className="relative mx-auto mt-5 aspect-square" style={{ width: 'min(300px, 86vw)' }} aria-hidden="true">
              {[86, 60].map((size) => (
                <span
                  key={size}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ width: `${size}%`, height: `${size}%`, border: '2px dashed rgba(255,255,255,0.25)' }}
                />
              ))}
              <span className="zeno-float absolute left-1/2 top-1/2 w-[36%] max-w-[104px] -translate-x-1/2 -translate-y-1/2">
                <Planet size={104} />
              </span>
              {WORLDS.flatMap((w) => w.lessons.slice(0, 3).map((l) => ({ ...l, color: w.color }))).map((node, i, all) => {
                const ring = i % 2 === 0 ? 43 : 30;
                const angle = (Math.floor(i / 2) / Math.ceil(all.length / 2)) * Math.PI * 2 - Math.PI / 2 + (i % 2) * 0.2;
                return (
                  <span
                    key={node.id}
                    className="alive-count-pop absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-black"
                    style={{
                      left: `${50 + Math.cos(angle) * ring}%`,
                      top: `${50 + Math.sin(angle) * ring}%`,
                      width: 36, height: 36,
                      background: `${node.color}33`,
                      border: `2px solid ${node.color}`,
                      color: INK,
                      animationDelay: `${i * 0.12}s`,
                    }}
                  >
                    {i === 0 && <span aria-hidden="true" className="alive-ring-pulse pointer-events-none rounded-full" style={{ position: 'absolute', inset: 0 }} />}
                    {i + 1}
                  </span>
                );
              })}
              <span className="zeno-bob absolute bottom-0 right-0 w-12 min-[390px]:w-16">
                <AliveSparkles />
                <GuideMascot size={64} pose="point" />
              </span>
            </div>

            <ul className="alive-stagger mt-2 flex flex-wrap justify-center gap-2" aria-label="Worlds on your planet map">
              {WORLDS.map((w) => (
                <li
                  key={w.id}
                  className="flex max-w-full items-center gap-1.5 break-words rounded-full px-3 py-1.5 text-center text-[11px] font-extrabold"
                  style={{ ...GLASS, color: INK }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: w.color }} aria-hidden="true" />
                  {w.name} · {w.lessons.length} stops
                </li>
              ))}
            </ul>

            <div className="alive-stagger mt-6 space-y-3">
              {[
                ['1 · Check in (15 seconds)', 'Rate the pull, tap what is nearby, get pointed at the right tool for that altitude.'],
                ['2 · Fly missions, earn XP', 'Short games and lessons — distraction, mindful, tactile. None of them can be failed.'],
                ['3 · Dock for support', 'Nova, your people, meetings, and crisis lines are always one tap away.'],
              ].map(([title, body]) => (
                <div key={title} className="p-4" style={{ ...GLASS, borderRadius: 24 }}>
                  <p className="font-extrabold" style={{ color: INK }}>{title}</p>
                  <p className="mt-0.5 text-sm font-semibold leading-relaxed" style={{ color: BODY }}>{body}</p>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-8">
              <PrimaryButton onClick={() => setStep(4)} ariaLabel="Continue to your first check-in">
                Got it — first check-in
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* ── (e) First check-in ──────────────────────── */}
        {step === 4 && (
          <div key="firstcheckin" className="alive-msg-pop flex flex-1 flex-col">
            <div className="mt-6 flex items-end gap-2 min-[390px]:gap-3">
              <div className="zeno-bob relative w-14 shrink-0 min-[390px]:w-[72px]">
                <AliveSparkles />
                <GuideMascot size={72} pose="think" />
              </div>
              <div className="min-w-0 flex-1 break-words p-4" style={{ ...GLASS, borderRadius: 24, borderBottomLeftRadius: 8 }}>
                <p className="text-[15px] font-semibold leading-relaxed" style={{ color: INK }}>
                  One honest reading before lift-off: how strong is the pull
                  right now? There is no wrong number on this scanner.
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 min-[390px]:p-5" style={{ ...GLASS, borderRadius: 28 }}>
              <div className="flex items-end justify-between">
                <p key={firstPull} className="alive-count-pop text-5xl font-extrabold leading-none" style={{ color: INK }} aria-live="polite">
                  {firstPull}<span className="text-xl" style={{ color: MUTED }}>/10</span>
                </p>
                <p className="text-sm font-extrabold" style={{ color: firstPull >= 8 ? '#F27059' : firstPull >= 4 ? '#F2C94C' : CYAN }}>
                  {firstPull >= 8 ? 'Critical pull' : firstPull >= 4 ? 'Tension' : 'Calm'}
                </p>
              </div>
              <label className="mt-4 block text-xs font-extrabold uppercase tracking-wide" style={{ color: MUTED }} htmlFor="zeno-first-pull">
                Craving intensity
              </label>
              <input
                id="zeno-first-pull"
                type="range"
                min="0"
                max="10"
                step="1"
                value={firstPull}
                onChange={(e) => setFirstPull(Number(e.target.value))}
                className="mt-2 w-full"
                style={{ accentColor: CYAN, minHeight: 44 }}
                aria-valuetext={`${firstPull} of 10`}
              />
              <div className="flex flex-wrap justify-between gap-x-2 gap-y-1 text-[11px] font-bold" style={{ color: MUTED }}>
                <span>0 · barely a whisper</span>
                <span>10 · full gravity</span>
              </div>

              <p className="mt-5 text-xs font-extrabold uppercase tracking-wide" style={{ color: MUTED }}>
                Anything drifting nearby? (optional)
              </p>
              <div className="alive-stagger mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Triggers nearby">
                {TRIGGERS.slice(0, 8).map((t) => {
                  const selected = firstTriggers.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleFirstTrigger(t)}
                      className={`alive-press relative max-w-full break-words rounded-full px-3.5 py-2 text-left text-sm font-extrabold leading-tight transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 ${selected ? 'alive-count-pop' : ''}`}
                      style={{
                        minHeight: 44,
                        background: selected ? CYAN : 'rgba(255,255,255,0.08)',
                        border: `1px solid ${selected ? CYAN : 'rgba(255,255,255,0.16)'}`,
                        color: selected ? PLUM : INK,
                        '--tw-ring-color': 'rgba(103,215,232,0.7)',
                      }}
                    >
                      {selected && <AliveSparkles />}
                      {t}
                    </button>
                  );
                })}
              </div>
              {firstPull >= 8 && (
                <p className="alive-msg-pop mt-4 text-sm font-semibold leading-relaxed" style={{ color: '#F7C8C8' }} role="status">
                  That is a strong pull, and saying so is a brave first log. After
                  lift-off, the support station and craving tools will be right
                  there — and 988 is always one call away.
                </p>
              )}
            </div>

            <div className="mt-auto space-y-3 pt-8">
              <PrimaryButton
                onClick={() => { setFirstCheckIn({ intensity: firstPull, triggers: firstTriggers }); setStep(5); }}
                ariaLabel="Log this first check-in and continue"
              >
                Log it — that is check-in one ✓
              </PrimaryButton>
              {onOpenCheckIn && (
                <button
                  type="button"
                  onClick={() => onOpenCheckIn()}
                  className="alive-press alive-lift w-full rounded-full font-extrabold transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
                  style={{ ...GLASS, minHeight: 52, color: BODY, '--tw-ring-color': 'rgba(103,215,232,0.7)' }}
                >
                  Open the full check-in instead
                </button>
              )}
              <button
                type="button"
                onClick={() => { setFirstCheckIn('skipped'); setStep(5); }}
                className="alive-press w-full font-bold underline-offset-4 transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
                style={{ minHeight: 44, color: MUTED, '--tw-ring-color': 'rgba(103,215,232,0.7)' }}
              >
                Not right now — I will check in later
              </button>
            </div>
          </div>
        )}

        {/* ── (d) Confirm ─────────────────────────────── */}
        {step === 5 && (
          <div key="confirm" className="alive-msg-pop flex flex-1 flex-col">
            <h2 className="mt-7 break-words text-3xl font-extrabold leading-tight [overflow-wrap:anywhere]" style={{ color: INK }}>
              Ready for lift-off, {displayName}?
            </h2>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
              Here&apos;s your crew card. Give it a quick once-over — everything here
              can be changed later in Settings.
            </p>

            <div className="alive-msg-pop mt-6 p-4 min-[390px]:p-5" style={{ ...GLASS, borderRadius: 32 }}>
              <div className="flex items-center gap-3 min-[390px]:gap-4">
                <div className="zeno-breathe relative w-16 shrink-0 min-[390px]:w-[84px]">
                  <AliveSparkles />
                  <AvatarArt id={avatar} size={84} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-2xl font-extrabold" style={{ color: INK }}>
                    {displayName}
                  </p>
                  <p className="text-sm font-bold" style={{ color: MUTED }}>
                    Travelling as the {avatarLabel.toLowerCase()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Edit nickname and avatar"
                  className="alive-press shrink-0 rounded-full px-4 font-extrabold transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
                  style={{
                    minHeight: 44,
                    background: '#F5C542',
                    color: PLUM,
                    '--tw-ring-color': 'rgba(103,215,232,0.7)',
                  }}
                >
                  Edit
                </button>
              </div>

              <div
                className="my-5 h-px"
                style={{ background: 'rgba(255,255,255,0.14)' }}
                aria-hidden="true"
              />

              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-extrabold uppercase tracking-wide" style={{ color: MUTED }}>
                  On your board
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  aria-label="Edit your Struggle Bingo picks"
                  className="alive-press rounded-full px-4 font-extrabold transition-transform active:scale-95 focus:outline-none focus-visible:ring-4"
                  style={{
                    minHeight: 44,
                    background: '#F5C542',
                    color: PLUM,
                    '--tw-ring-color': 'rgba(103,215,232,0.7)',
                  }}
                >
                  Edit
                </button>
              </div>

              {picked.length > 0 ? (
                <ul className="alive-stagger mt-3 flex flex-wrap gap-2" aria-label="Your chosen struggles">
                  {picked.map((id) => {
                    const s = STRUGGLES.find((x) => x.id === id);
                    if (!s) return null;
                    return (
                      <li
                        key={id}
                        className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold"
                        style={{ background: 'rgba(103,215,232,0.16)', border: `1px solid ${CYAN}`, color: CYAN }}
                      >
                        <span aria-hidden="true">{s.icon}</span> {s.label}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-[15px] font-semibold leading-relaxed" style={{ color: BODY }}>
                  Nothing pinned yet — that&apos;s fine. We&apos;ll learn what pulls at
                  you as we go, and you can fill your board in anytime.
                </p>
              )}
            </div>

            {firstCheckIn && firstCheckIn !== 'skipped' && (
              <p className="alive-msg-pop mt-4 text-center text-sm font-bold" style={{ color: CYAN }} role="status">
                First check-in ready to log: pull {firstCheckIn.intensity}/10
                {firstCheckIn.triggers.length ? ` · ${firstCheckIn.triggers.join(', ')}` : ''}
              </p>
            )}
            <div className="relative mx-auto mt-6 w-full max-w-[200px]" aria-hidden="true">
              <div className="zeno-float relative mx-auto w-[104px] max-w-[56%]">
                <AliveSparkles />
                <Rocket size={104} />
              </div>
              <div className="zeno-bob absolute right-0 top-2 w-12 min-[390px]:w-14" style={{ animationDelay: '0.5s' }}>
                <AliveSparkles />
                <GuideMascot size={56} pose="wave" />
              </div>
            </div>

            <div className="mt-auto pt-8">
              <PrimaryButton onClick={finish} ariaLabel="Confirm and start using RecoverWell">
                Confirm — let&apos;s fly ✨
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
