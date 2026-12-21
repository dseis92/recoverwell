import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Pause, Check, Clock, Sparkles, MessageCircle, RotateCcw, Heart } from 'lucide-react';
import { Astronaut, Rocket, StarMascot, Planet, UFO, RobotCompanion } from './Art';
import { awardXP, MYTHS, GAMES, GAME_FAMILIES } from '../../lib/zeno';
import { SparkleBurst, CountUp } from './Alive';

export { GAMES } from '../../lib/zeno';

// Cosmic-journey mini-missions. Every game ends in MissionComplete —
// there are no fail states, timers just close the mission gently.

const FONT = { fontFamily: "'Nunito', system-ui, sans-serif" };
const GLASS = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 28,
};
const CTA = {
  background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)',
  color: '#3B1530',
  borderRadius: 24,
};
const STARS = [
  [6, 4], [18, 12], [88, 7], [72, 16], [40, 6], [94, 28], [4, 34],
  [58, 11], [28, 22], [82, 44], [12, 58], [92, 66], [48, 88], [8, 86], [78, 92],
];

const GAME_ART = {
  bubbles: { Art: UFO, tint: '#67D7E8' },
  breathing: { Art: Planet, tint: '#F2A9B8' },
  myth: { Art: StarMascot, tint: '#F5C542' },
  cycle: { Art: Rocket, tint: '#B9A7F2' },
  starcatch: { Art: StarMascot, tint: '#F6C453' },
  memory: { Art: Planet, tint: '#B9A7F2' },
  cargo: { Art: Rocket, tint: '#F2A65A' },
  grounding: { Art: Astronaut, tint: '#5ED6A5' },
  focusdot: { Art: RobotCompanion, tint: '#67D7E8' },
  squish: { Art: StarMascot, tint: '#EE93A8' },
  constellation: { Art: Astronaut, tint: '#F5C542' },
};
const GAME_CARDS = GAMES.map((g) => ({ ...g, ...(GAME_ART[g.id] || GAME_ART.bubbles) }));
const FAMILIES = GAME_FAMILIES;
const GAME_IDS = GAMES.map((g) => g.id);
const FAMILY_BLURB = {
  Distraction: 'Busy hands, busy eyes — ride out the loud minutes.',
  Mindful: 'Slow the ship down and land back in your body.',
  Tactile: 'Touch-first missions for restless energy.',
};

function Stars() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map(([x, y], i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${x}%`, top: `${y}%`,
            width: i % 3 === 0 ? 3 : 2, height: i % 3 === 0 ? 3 : 2,
            background: i % 4 === 0 ? '#F5C542' : '#FFFFFF',
            opacity: 0.35 + (i % 5) * 0.12,
          }}
        />
      ))}
    </div>
  );
}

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

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="alive-press alive-lift flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight transition active:scale-[0.98] disabled:opacity-40"
      style={CTA}
    >
      {children}
    </button>
  );
}

function GameHeader({ title, subtitle, onBack, right }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-2.5">
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onBack}
          className="alive-press -ml-2 mb-1 flex min-h-[44px] items-center px-2 text-left text-sm font-bold leading-tight"
          style={{ color: '#67D7E8' }}
        >
          ← All missions
        </button>
        <h2 className="break-words text-2xl font-black leading-tight" style={{ color: '#FFFFFF' }}>{title}</h2>
        {subtitle && <p className="mt-1 break-words text-sm font-semibold leading-snug" style={{ color: '#C9C2E0' }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ── Mission complete ─────────────────────────────────────────────── */

function MissionComplete({ result, onClose, onOpenChat, onMore, onRerate }) {
  const [rerate, setRerate] = useState(null);
  const awarded = useRef(false);
  useEffect(() => {
    if (awarded.current) return;
    awarded.current = true;
    awardXP(result.xp, result.title);
  }, [result]);

  return (
    <div className="zeno-card-in relative flex min-w-0 flex-col items-center px-1 pt-8 text-center min-[390px]:px-2">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-5">
        {['#F6C453', '#EE93A8', '#67D7E8', '#5ED6A5', '#B9A7F2'].map((c, i) => (
          <span key={c} className="zeno-confetti inline-block h-2.5 w-2.5 rounded-full" style={{ background: c, animationDelay: `${i * 0.13}s` }} />
        ))}
      </div>
      <div className="relative">
        <SparkleBurst />
        <AliveSparkles />
      <div
        className="alive-coin-spin flex items-center justify-center rounded-full"
        style={{
          width: 'min(148px, 46vw)', aspectRatio: '1 / 1',
          background: 'radial-gradient(circle at 35% 30%, #FFE9A8, #F6C453 55%, #D99A2B)',
          border: '4px solid rgba(255,255,255,0.35)',
          boxShadow: '0 18px 44px rgba(246,196,83,0.35)',
        }}
      >
        <span className="alive-face-bounce block w-[96px] max-w-[68%]"><StarMascot size={96} /></span>
      </div>
      </div>
      <p className="mt-6 text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#F5C542' }}>
        Mission complete
      </p>
      <h2 className="mt-2 max-w-full break-words text-3xl font-black leading-tight" style={{ color: '#FFFFFF' }}>{result.title}</h2>
      <p className="mt-2 w-full max-w-xs break-words text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
        {result.message}
      </p>
      <div className="mt-5 flex max-w-full flex-wrap items-center justify-center gap-2">
        {result.score && (
          <span className="alive-msg-pop max-w-full break-words rounded-full px-4 py-2 text-center text-sm font-extrabold leading-tight" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {result.score}
          </span>
        )}
        <span
          className="alive-count-pop rounded-full px-4 py-2 text-sm font-black"
          style={{ background: 'rgba(246,196,83,0.18)', border: '1px solid rgba(246,196,83,0.5)', color: '#F6C453' }}
        >
          +<CountUp value={result.xp} /> XP
        </span>
      </div>
      <div className="mt-6 w-full min-w-0 p-4" style={GLASS}>
        <p className="text-sm font-extrabold" style={{ color: '#FFFFFF' }}>
          Quick re-scan — how strong is the pull now?
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5" role="group" aria-label="Rate the pull now, 0 to 10">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={rerate === n}
              aria-label={`Pull is ${n} of 10 now`}
              onClick={() => { setRerate(n); onRerate?.(n, result); }}
              className={`alive-press flex h-11 w-11 items-center justify-center rounded-full text-sm font-black transition active:scale-90 ${rerate === n ? 'alive-face-bounce' : ''}`}
              style={rerate === n
                ? { background: '#67D7E8', color: '#12303A', border: '2px solid #67D7E8' }
                : { background: 'rgba(255,255,255,0.07)', color: '#C9C2E0', border: '1px solid rgba(255,255,255,0.18)' }}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs font-bold" style={{ color: '#9A92B8' }} aria-live="polite">
          {rerate === null
            ? 'Optional — it helps you see the mission working.'
            : rerate <= 3
              ? 'Steadier skies. That mission did its job.'
              : rerate <= 6
                ? 'Still some gravity — another mission or a check-in could help.'
                : 'Still loud. Consider the craving tools or telling someone — you do not have to white-knuckle it.'}
        </p>
      </div>
      <div className="alive-stagger mt-6 w-full space-y-3">
        <PrimaryButton onClick={onClose}>
          <Rocket size={22} /> Continue journey
        </PrimaryButton>
        <button
          type="button"
          onClick={onOpenChat || onClose}
          className="alive-press alive-lift flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight transition active:scale-[0.98]"
          style={{ ...GLASS, borderRadius: 24, color: '#FFFFFF' }}
        >
          <MessageCircle size={20} style={{ color: '#67D7E8' }} /> Chat with companion
        </button>
        <button
          type="button"
          onClick={onMore}
          className="alive-press min-h-[44px] w-full break-words px-4 py-2 text-sm font-bold leading-tight"
          style={{ color: '#9A92B8' }}
        >
          More missions
        </button>
      </div>
    </div>
  );
}

/* ── Bubbles (Tactile) ────────────────────────────────────────────── */

const BUBBLE_COLORS = [
  ['#F7C8C8', '#EE93A8'], ['#A8E6F0', '#67D7E8'], ['#D9C8FF', '#9B7EDE'],
  ['#FFE9A8', '#F5C542'], ['#B8F0D8', '#5ED6A5'], ['#FFD3B8', '#F2A65A'],
];

function BubblesGame({ onBack, onComplete }) {
  const bubbles = useMemo(
    () => Array.from({ length: 24 }, (_, i) => ({
      id: i,
      size: 52 + ((i * 37) % 30),
      colors: BUBBLE_COLORS[i % BUBBLE_COLORS.length],
      delay: (i % 6) * 0.35,
    })),
    []
  );
  const [popped, setPopped] = useState(() => new Set());
  const [bursting, setBursting] = useState(() => new Set());
  const [seconds, setSeconds] = useState(45);
  const done = useRef(false);

  const finish = (count) => {
    if (done.current) return;
    done.current = true;
    onComplete({
      title: 'Pop the Pull', xp: 15, score: `${count} bubbles popped`,
      message: count >= bubbles.length
        ? 'Every last bubble. That pull had no chance against busy hands.'
        : 'Time well spent. Even a short distraction can carry you past the loudest part of a craving.',
    });
  };

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (seconds === 0) finish(popped.size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);

  const pop = (id) => {
    if (popped.has(id) || bursting.has(id)) return;
    setBursting((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setPopped((prev) => {
        const next = new Set(prev).add(id);
        if (next.size >= bubbles.length) setTimeout(() => finish(next.size), 250);
        return next;
      });
    }, 180);
  };

  return (
    <div>
      <GameHeader
        title="Pop the Pull"
        subtitle="Tap each bubble to pop it. No score to beat — just busy hands."
        onBack={onBack}
        right={(
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            <Clock size={16} style={{ color: '#67D7E8' }} /> {seconds}s
          </span>
        )}
      />
      <div className="mb-1 flex justify-between text-xs font-bold" style={{ color: '#9A92B8' }}>
        <span key={popped.size} className="alive-count-pop inline-block">{popped.size} popped</span>
        <span>{bubbles.length - popped.size} drifting</span>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <div
          className="alive-progress-fill h-full rounded-full transition-all duration-300"
          style={{ width: `${(popped.size / bubbles.length) * 100}%`, background: 'linear-gradient(90deg,#67D7E8,#EE93A8)' }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 py-2">
        {bubbles.map((b) => {
          const isPopped = popped.has(b.id);
          const isBursting = bursting.has(b.id) && !isPopped;
          return (
            <button
              key={b.id}
              type="button"
              aria-label={isPopped ? 'Popped bubble' : 'Pop bubble'}
              onClick={() => pop(b.id)}
              className={`relative ${isPopped ? '' : 'zeno-float'}`}
              style={{
                width: b.size, height: b.size, borderRadius: '50%',
                animationDelay: `${b.delay}s`,
                background: isPopped
                  ? 'transparent'
                  : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95), ${b.colors[0]} 42%, ${b.colors[1]} 100%)`,
                border: isPopped ? '2px dashed rgba(255,255,255,0.14)' : '1px solid rgba(255,255,255,0.45)',
                boxShadow: isPopped ? 'none' : `0 10px 24px ${b.colors[1]}55, inset 0 -8px 16px rgba(255,255,255,0.25)`,
                transform: isBursting ? 'scale(1.45)' : 'scale(1)',
                opacity: isBursting ? 0 : 1,
                transition: 'transform 180ms ease-out, opacity 180ms ease-out',
                pointerEvents: isPopped ? 'none' : 'auto',
              }}
            >
              {isPopped && <Sparkles size={16} className="mx-auto" style={{ color: 'rgba(255,255,255,0.25)' }} />}
              {isBursting && [[-34, -26], [30, -32], [-40, 8], [38, 14], [-16, 34], [18, 30]].map(([x, y], i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="alive-pop-particle"
                  style={{ '--x': `${x}px`, '--y': `${y}px`, background: b.colors[1] }}
                />
              ))}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => finish(popped.size)}
        className="alive-press mt-6 min-h-[44px] w-full break-words px-4 py-2 text-sm font-bold leading-tight"
        style={{ color: '#9A92B8' }}
      >
        I feel steadier — finish here
      </button>
    </div>
  );
}

/* ── Breathing (Mindful) ──────────────────────────────────────────── */

const PHASES = [
  { name: 'Breathe in', secs: 4, scale: 1.28, color: '#67D7E8' },
  { name: 'Hold', secs: 4, scale: 1.28, color: '#F5C542' },
  { name: 'Let it go', secs: 6, scale: 0.92, color: '#EE93A8' },
];

function BreathingGame({ onBack, onComplete }) {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [left, setLeft] = useState(PHASES[0].secs);
  const [cycles, setCycles] = useState(0);
  const done = useRef(false);
  const phase = PHASES[phaseIdx];

  // Tick down once a second while running.
  useEffect(() => {
    if (!running || left <= 0) return undefined;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);

  // Advance to the next phase when the counter reaches zero.
  useEffect(() => {
    if (!running || left > 0) return;
    const next = (phaseIdx + 1) % PHASES.length;
    if (next === 0) {
      const nc = cycles + 1;
      setCycles(nc);
      if (nc >= 3) {
        if (!done.current) {
          done.current = true;
          setRunning(false);
          setTimeout(() => onComplete({
            title: 'Breath of Space', xp: 20, score: '3 calm cycles',
            message: 'Three full orbits of breath. Notice how the ship feels a little steadier now.',
          }), 400);
        }
        return;
      }
    }
    setPhaseIdx(next);
    setLeft(PHASES[next].secs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, left, phaseIdx, cycles]);

  const reset = () => {
    setRunning(false); setPhaseIdx(0); setLeft(PHASES[0].secs); setCycles(0);
  };

  return (
    <div>
      <GameHeader
        title="Breath of Space"
        subtitle="Follow the planet. In for 4, hold for 4, out for 6 — three cycles."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            Cycle {Math.min(cycles + 1, 3)} / 3
          </span>
        )}
      />
      <div className="relative mx-auto my-4 flex items-center justify-center" style={{ height: 'min(300px, 82vw)' }}>
        <div
          aria-hidden
          className="absolute rounded-full"
          style={{
            width: 'min(250px, 76vw)', aspectRatio: '1 / 1',
            border: '2px dashed rgba(255,255,255,0.18)',
          }}
        />
        {running && [0, 1.6, 3.2].map((d) => (
          <span
            key={d}
            aria-hidden="true"
            className="alive-breath-ring absolute rounded-full"
            style={{
              left: '50%', top: '50%',
              width: 'min(190px, 58vw)', aspectRatio: '1 / 1',
              marginLeft: 'calc(min(190px, 58vw) / -2)',
              marginTop: 'calc(min(190px, 58vw) / -2)',
              border: `2px solid ${phase.color}66`,
              '--d': `${d}s`,
            }}
          />
        ))}
        <div
          className="flex items-center justify-center rounded-full"
          style={{
            width: 'min(190px, 58vw)', aspectRatio: '1 / 1',
            background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), ${phase.color}44 60%, transparent)`,
            border: `2px solid ${phase.color}88`,
            boxShadow: `0 0 60px ${phase.color}44`,
            transform: `scale(${running || cycles > 0 || phaseIdx > 0 ? phase.scale : 1})`,
            transition: `transform ${phase.secs}s ease-in-out, border-color 600ms, box-shadow 600ms`,
          }}
        >
          <div className="zeno-breathe w-[120px] max-w-[64%]">
            <Planet size={120} />
          </div>
        </div>
      </div>
      <div className="text-center">
        <p key={running ? phase.name : 'idle'} className="alive-msg-pop break-words px-2 text-2xl font-black leading-tight" style={{ color: '#FFFFFF' }}>
          {running ? phase.name : cycles > 0 ? 'Paused — resume when ready' : 'Ready when you are'}
        </p>
        <p key={running ? left : 'dot'} className="alive-count-pop mt-1 text-4xl font-black tabular-nums" style={{ color: phase.color }}>
          {running ? left : '·'}
        </p>
        <div className="mt-3 flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-8 rounded-full transition-transform duration-500"
              style={{ background: i < cycles ? '#F6C453' : 'rgba(255,255,255,0.15)', transform: i < cycles ? 'scale(1.15)' : 'scale(1)' }}
            />
          ))}
        </div>
      </div>
      <div className="mt-7 space-y-3">
        <PrimaryButton onClick={() => setRunning((r) => !r)}>
          {running ? <><Pause size={20} /> Pause</> : <><Play size={20} /> {cycles > 0 || phaseIdx > 0 ? 'Resume breathing' : 'Start breathing'}</>}
        </PrimaryButton>
        {(cycles > 0 || phaseIdx > 0) && (
          <button type="button" onClick={reset} className="alive-press flex min-h-[44px] w-full items-center justify-center gap-1.5 break-words px-4 py-2 text-sm font-bold leading-tight" style={{ color: '#9A92B8' }}>
            <RotateCcw size={15} /> Start over
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Myth or Fact (Distraction) ───────────────────────────────────── */

const CARD_TINTS = [
  'linear-gradient(150deg,#F2A9B8,#EE93A8)',
  'linear-gradient(150deg,#8FD8EA,#5FA8D3)',
  'linear-gradient(150deg,#B9A7F2,#8B6FD8)',
];

function MythGame({ onBack, onComplete }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState(null); // true = chose Fact
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef(null);
  const card = MYTHS[idx];
  const correct = answer !== null && answer === card.fact;

  const choose = (choseFact) => {
    if (answer !== null) return;
    setAnswer(choseFact);
    setDragX(0);
    if (choseFact === card.fact) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= MYTHS.length) {
      onComplete({
        title: 'Myth or Fact', xp: 30, score: `${score} of ${MYTHS.length} spotted`,
        message: 'You sorted signal from static. The true statements are the ones worth carrying with you.',
      });
    } else {
      setIdx(idx + 1);
      setAnswer(null);
    }
  };

  const onPointerDown = (e) => { if (answer === null) dragStart.current = e.clientX; };
  const onPointerMove = (e) => {
    if (dragStart.current === null || answer !== null) return;
    setDragX(Math.max(-110, Math.min(110, e.clientX - dragStart.current)));
  };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragX > 72) choose(true);
    else if (dragX < -72) choose(false);
    else setDragX(0);
  };

  return (
    <div>
      <GameHeader
        title="Myth or Fact"
        subtitle="Swipe right for fact, left for myth — or use the buttons."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {idx + 1} / {MYTHS.length} · <span key={score} className="alive-count-pop inline-block">★ {score}</span>
          </span>
        )}
      />
      <div className="relative mx-auto w-full" style={{ height: 300, maxWidth: 360 }}>
        {[2, 1].map((behind) => (
          <div
            key={behind}
            aria-hidden
            className="absolute inset-x-3 top-2 rounded-[28px]"
            style={{
              height: 272,
              background: CARD_TINTS[(idx + behind) % CARD_TINTS.length],
              opacity: 0.45,
              transform: `rotate(${behind === 1 ? -3 : 3.5}deg) translateY(${behind * 8}px) scale(${1 - behind * 0.03})`,
              transition: 'transform 480ms cubic-bezier(.34,1.56,.64,1)',
            }}
          />
        ))}
        <div
          role="button"
          aria-label="Statement card — swipe or use Myth and Fact buttons"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="absolute inset-x-3 top-2 flex touch-none select-none flex-col items-center justify-center overflow-hidden rounded-[28px] px-5 text-center min-[390px]:px-7"
          style={{
            height: 272,
            background: CARD_TINTS[idx % CARD_TINTS.length],
            boxShadow: '0 22px 44px rgba(0,0,0,0.35)',
            transform: `translateX(${dragX}px) rotate(${dragX / 18}deg) scale(${1 + Math.min(Math.abs(dragX), 110) / 1400})`,
            transition: dragStart.current === null ? 'transform 480ms cubic-bezier(.34,1.56,.64,1)' : 'none',
            cursor: answer === null ? 'grab' : 'default',
          }}
        >
          <span
            className="mb-4 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em]"
            style={{ background: 'rgba(59,21,48,0.18)', color: '#3B1530' }}
          >
            {dragX > 24 ? 'Fact →' : dragX < -24 ? '← Myth' : 'Statement'}
          </span>
          <p className="max-w-full break-words text-[20px] font-black leading-snug min-[390px]:text-[22px]" style={{ color: '#3B1530' }}>
            “{card.statement}”
          </p>
        </div>
      </div>

      {answer === null ? (
        <div className="mx-auto mt-5 grid w-full max-w-[360px] grid-cols-2 gap-2.5 min-[390px]:gap-3">
          <button
            type="button"
            onClick={() => choose(false)}
            className="alive-press alive-lift min-h-[56px] min-w-0 break-words px-2 py-3 text-base font-black leading-tight transition active:scale-[0.97]"
            style={{ ...GLASS, borderRadius: 24, color: '#FFFFFF' }}
          >
            ← Myth
          </button>
          <button
            type="button"
            onClick={() => choose(true)}
            className="alive-press alive-lift min-h-[56px] min-w-0 break-words px-2 py-3 text-base font-black leading-tight transition active:scale-[0.97]"
            style={CTA}
          >
            Fact →
          </button>
        </div>
      ) : (
        <div className="alive-msg-pop mx-auto mt-5 w-full min-w-0 max-w-[360px] p-4 min-[390px]:p-5" style={GLASS}>
          <p className="flex items-center gap-2 text-base font-black" style={{ color: correct ? '#5ED6A5' : '#F5C542' }}>
            <span className="alive-face-bounce inline-flex">{correct ? <Check size={19} /> : <Heart size={18} />}</span>
            {correct ? 'Exactly right.' : `That one is a ${card.fact ? 'fact' : 'myth'} — good to know.`}
          </p>
          <p className="mt-2 text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
            {card.explain}
          </p>
          <div className="mt-4">
            <PrimaryButton onClick={next}>
              {idx + 1 >= MYTHS.length ? 'Finish mission' : 'Next statement'}
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Break the Loop (Mindful) ─────────────────────────────────────── */

const CYCLE_SLOTS = [
  { id: 'trigger', label: 'Trigger', hint: 'Something sets it off' },
  { id: 'craving', label: 'Craving', hint: 'The pull gets loud' },
  { id: 'use', label: 'Use', hint: 'Giving in to the pull' },
  { id: 'shame', label: 'Shame', hint: 'Beating yourself up' },
  { id: 'isolation', label: 'Isolation', hint: 'Pulling away from people' },
];
const CHIP_ORDER = ['shame', 'trigger', 'isolation', 'use', 'craving'];

function CycleGame({ onBack, onComplete }) {
  const [placed, setPlaced] = useState({}); // slotId -> chipId
  const [selected, setSelected] = useState(null); // chipId
  const [locked, setLocked] = useState(() => new Set()); // slotIds confirmed correct
  const [note, setNote] = useState('');
  const usedChips = new Set(Object.values(placed));
  const allPlaced = Object.keys(placed).length === CYCLE_SLOTS.length;

  const place = (slotId, chipId) => {
    if (!chipId || locked.has(slotId)) return;
    setPlaced((prev) => {
      const next = { ...prev };
      // free the chip from wherever it was, and return any chip it replaces
      Object.keys(next).forEach((k) => { if (next[k] === chipId) delete next[k]; });
      next[slotId] = chipId;
      return next;
    });
    setSelected(null);
    setNote('');
  };

  const tapSlot = (slotId) => {
    if (locked.has(slotId)) return;
    if (selected) { place(slotId, selected); return; }
    if (placed[slotId]) {
      setPlaced((prev) => { const next = { ...prev }; delete next[slotId]; return next; });
    }
  };

  const check = () => {
    const correctSlots = CYCLE_SLOTS.filter((s) => placed[s.id] === s.id).map((s) => s.id);
    if (correctSlots.length === CYCLE_SLOTS.length) {
      onComplete({
        title: 'Break the Loop', xp: 30, score: 'Loop mapped · 5 of 5',
        message: 'Trigger → craving → use → shame → isolation, and back around. The good news: you can step out at any point — a call, a walk, a pause all break the orbit.',
      });
      return;
    }
    setLocked(new Set(correctSlots));
    setPlaced((prev) => {
      const next = {};
      correctSlots.forEach((id) => { next[id] = prev[id]; });
      return next;
    });
    setNote(
      correctSlots.length > 0
        ? `${correctSlots.length} in the right orbit and locked in. The rest drifted back — try them again, no rush.`
        : 'None landed yet, and that is fine. Think about what usually happens first, then what follows.'
    );
  };

  return (
    <div>
      <GameHeader
        title="Break the Loop"
        subtitle="Tap a chip, then tap where it belongs in the cycle. You can also drag."
        onBack={onBack}
      />
      <div className="relative mx-auto aspect-square" style={{ width: 'min(300px, 88vw)' }}>
        <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="150" cy="150" r="108" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
        </svg>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="zeno-float mx-auto w-[52px] max-w-full min-[430px]:w-16"><Planet size={64} /></div>
          <p className="mt-1 text-[11px] font-black uppercase tracking-[0.16em]" style={{ color: '#9A92B8' }}>
            The loop
          </p>
        </div>
        {CYCLE_SLOTS.map((slot, i) => {
          const angle = (i / CYCLE_SLOTS.length) * Math.PI * 2 - Math.PI / 2;
          const x = 50 + Math.cos(angle) * 36;
          const y = 50 + Math.sin(angle) * 36;
          const chip = CYCLE_SLOTS.find((c) => c.id === placed[slot.id]);
          const isLocked = locked.has(slot.id);
          return (
            <button
              key={slot.id}
              type="button"
              aria-label={`Slot ${i + 1}: ${chip ? chip.label : 'empty'}`}
              onClick={() => tapSlot(slot.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); place(slot.id, e.dataTransfer.getData('text/plain')); }}
              className="alive-press absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center transition active:scale-95"
              style={{
                left: `${x}%`, top: `${y}%`, width: 'clamp(68px, 27%, 88px)', aspectRatio: '1 / 1',
                background: isLocked
                  ? 'rgba(94,214,165,0.2)'
                  : chip ? 'rgba(103,215,232,0.18)' : 'rgba(255,255,255,0.07)',
                border: `2px ${chip ? 'solid' : 'dashed'} ${isLocked ? '#5ED6A5' : chip ? '#67D7E8' : 'rgba(255,255,255,0.3)'}`,
                color: '#FFFFFF',
              }}
            >
              {isLocked && <span aria-hidden="true" className="alive-ring-pulse pointer-events-none rounded-full" style={{ position: 'absolute', inset: 0 }} />}
              <span className="text-[10px] font-black" style={{ color: '#9A92B8' }}>{i + 1}</span>
              {chip ? (
                <span className="flex items-center gap-0.5 px-1 text-[13px] font-black leading-tight">
                  {isLocked && <Check size={13} style={{ color: '#5ED6A5' }} />}{chip.label}
                </span>
              ) : (
                <span className="px-2 text-[10px] font-bold leading-tight" style={{ color: '#9A92B8' }}>
                  {slot.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {CHIP_ORDER.filter((id) => !usedChips.has(id)).map((id) => {
          const chip = CYCLE_SLOTS.find((c) => c.id === id);
          const isSel = selected === id;
          return (
            <button
              key={id}
              type="button"
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', id)}
              onClick={() => setSelected(isSel ? null : id)}
              className={`alive-press min-h-[44px] max-w-full break-words rounded-full px-4 py-2.5 text-sm font-extrabold leading-tight transition active:scale-95 ${isSel ? 'alive-count-pop' : ''}`}
              style={isSel
                ? { ...CTA, borderRadius: 999 }
                : { ...GLASS, borderRadius: 999, color: '#FFFFFF' }}
            >
              {chip.label}
            </button>
          );
        })}
        {usedChips.size === CYCLE_SLOTS.length && (
          <p className="text-sm font-bold" style={{ color: '#C9C2E0' }}>
            All placed. Tap a slot to take its chip back, or check your loop.
          </p>
        )}
      </div>

      {note && (
        <p className="alive-msg-pop mx-auto mt-4 w-full max-w-sm break-words rounded-3xl p-4 text-center text-sm font-semibold leading-relaxed" style={{ ...GLASS, color: '#C9C2E0' }}>
          {note}
        </p>
      )}
      <div className="mt-5">
        <PrimaryButton onClick={check} disabled={!allPlaced}>
          Check my loop
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ── Star Catch (Distraction) ─────────────────────────────────────── */

function StarCatchGame({ onBack, onComplete }) {
  const [stars, setStars] = useState([]);
  const [caught, setCaught] = useState(0);
  const [seconds, setSeconds] = useState(45);
  const idRef = useRef(0);
  const done = useRef(false);
  const caughtRef = useRef(0);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onComplete({
      title: 'Star Catch', xp: 20, score: `${caughtRef.current} stars caught`,
      message: 'Quick hands, busy eyes — that is a craving window well spent. Notice if the pull feels even a little further away.',
    });
  };

  useEffect(() => {
    const spawn = setInterval(() => {
      idRef.current += 1;
      const id = idRef.current;
      setStars((prev) => [...prev.slice(-14), {
        id,
        x: 2 + Math.random() * 76,
        size: 40 + Math.random() * 22,
        fall: 3.4 + Math.random() * 1.8,
        gold: Math.random() > 0.35,
      }]);
    }, 650);
    const tick = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => { clearInterval(spawn); clearInterval(tick); };
  }, []);

  useEffect(() => { if (seconds === 0) finish(); /* eslint-disable-next-line */ }, [seconds]);

  const catchStar = (id) => {
    setStars((prev) => prev.filter((s) => s.id !== id));
    caughtRef.current += 1;
    setCaught(caughtRef.current);
  };

  return (
    <div>
      <GameHeader
        title="Star Catch"
        subtitle="Tap the falling stars to catch them. Missed stars just drift on — no penalty."
        onBack={onBack}
        right={(
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            <Clock size={16} style={{ color: '#67D7E8' }} /> {seconds}s
          </span>
        )}
      />
      <p className="mb-3 text-sm font-extrabold" style={{ color: '#F6C453' }} aria-live="polite">
        <span key={caught} className="alive-count-pop inline-block">★ {caught} caught</span>
      </p>
      <div
        className="relative overflow-hidden"
        style={{ ...GLASS, height: 'clamp(260px, 58dvh, 380px)', background: 'linear-gradient(180deg,rgba(36,20,71,.85),rgba(23,16,46,.6))' }}
        aria-label="Falling stars play area"
      >
        <Stars />
        {stars.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label="Catch star"
            onClick={() => catchStar(s.id)}
            onAnimationEnd={() => setStars((prev) => prev.filter((x) => x.id !== s.id))}
            className="zeno-fall absolute flex items-center justify-center"
            style={{
              left: `${s.x}%`, top: -70, width: 56, height: 56,
              animationDuration: `${s.fall}s`,
              color: s.gold ? '#F6C453' : '#A8E9F2',
              filter: 'drop-shadow(0 0 10px rgba(246,196,83,.65))',
            }}
          >
            <svg className="alive-trail" width={s.size} height={s.size} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1.8l3.1 6.6 7.1.8-5.3 4.9 1.5 7-6.4-3.6-6.4 3.6 1.5-7L1.8 9.2l7.1-.8z" fill="currentColor" />
            </svg>
          </button>
        ))}
        {stars.length === 0 && (
          <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm font-bold" style={{ color: '#C9C2E0' }}>
            Stars incoming…
          </p>
        )}
      </div>
      <button type="button" onClick={finish} className="alive-press mt-5 min-h-[44px] w-full py-2 text-sm font-bold" style={{ color: '#C9C2E0' }}>
        I feel steadier — finish here
      </button>
    </div>
  );
}

/* ── Memory Match (Distraction) ───────────────────────────────────── */

const MEMORY_PLANETS = [
  { id: 'cyan', color: '#67D7E8', label: 'cyan ringed planet' },
  { id: 'pink', color: '#EE93A8', label: 'pink planet' },
  { id: 'gold', color: '#F6C453', label: 'gold planet' },
  { id: 'mint', color: '#5ED6A5', label: 'mint planet' },
  { id: 'violet', color: '#B9A7F2', label: 'violet planet' },
  { id: 'peach', color: '#F2A65A', label: 'peach planet' },
];

function MemoryGame({ onBack, onComplete }) {
  const deck = useMemo(() => {
    const cards = MEMORY_PLANETS.flatMap((p, i) => [
      { key: `${p.id}-a`, ...p }, { key: `${p.id}-b`, ...p },
    ]);
    // Deterministic-ish shuffle so a remount feels fresh but stable in render.
    return cards
      .map((c, i) => ({ c, r: Math.sin(i * 127.1 + Date.now() % 997) }))
      .sort((a, b) => a.r - b.r)
      .map(({ c }) => c);
  }, []);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState(() => new Set());
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const done = useRef(false);

  const flip = (card) => {
    if (lock.current || matched.has(card.id) || flipped.some((f) => f.key === card.key)) return;
    const next = [...flipped, card];
    setFlipped(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    if (next[0].id === next[1].id) {
      const nextMatched = new Set(matched).add(card.id);
      setMatched(nextMatched);
      setFlipped([]);
      if (nextMatched.size === MEMORY_PLANETS.length && !done.current) {
        done.current = true;
        setTimeout(() => onComplete({
          title: 'Memory Match', xp: 25, score: `All 6 pairs · ${moves + 1} tries`,
          message: 'Every planet found its twin. Focused attention is a muscle, and you just gave it a gentle workout.',
        }), 650);
      }
    } else {
      lock.current = true;
      setTimeout(() => { setFlipped([]); lock.current = false; }, 850);
    }
  };

  return (
    <div>
      <GameHeader
        title="Memory Match"
        subtitle="Flip two cards at a time and find the matching planets. No timer, no failing."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            <span key={matched.size} className="alive-count-pop inline-block">{matched.size} / 6 pairs</span>
          </span>
        )}
      />
      <div className="alive-stagger grid grid-cols-3 gap-2.5 min-[390px]:gap-3" role="group" aria-label="Memory cards">
        {deck.map((card) => {
          const faceUp = matched.has(card.id) || flipped.some((f) => f.key === card.key);
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(card)}
              aria-label={faceUp ? card.label : 'Face-down card'}
              aria-pressed={faceUp}
              className={`alive-flip alive-press ${faceUp ? 'alive-flipped' : ''}`}
              style={{ height: 'clamp(84px, 27vw, 104px)', borderRadius: 24 }}
            >
              <span className="alive-flip-inner relative block h-full w-full">
                <span
                  aria-hidden="true"
                  className="alive-flip-face flex items-center justify-center"
                  style={{
                    borderRadius: 24,
                    background: 'linear-gradient(150deg,rgba(185,167,242,.35),rgba(103,215,232,.18))',
                    border: '2px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <span className="text-3xl" style={{ color: '#F6C453' }}>✦</span>
                </span>
                <span
                  aria-hidden="true"
                  className="alive-flip-face alive-flip-back flex items-center justify-center"
                  style={{
                    borderRadius: 24,
                    background: `radial-gradient(circle at 35% 30%, ${card.color}55, rgba(255,255,255,0.07))`,
                    border: `2px solid ${matched.has(card.id) ? '#5ED6A5' : card.color}`,
                  }}
                >
                  <span className="block w-[72px] max-w-[84%]"><Planet size={72} color={card.color} /></span>
                  {matched.has(card.id) && <AliveSparkles />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-center text-sm font-bold" style={{ color: '#C9C2E0' }} aria-live="polite">
        {matched.size === MEMORY_PLANETS.length ? 'All pairs found!' : `${moves} ${moves === 1 ? 'try' : 'tries'} so far — take your time.`}
      </p>
    </div>
  );
}

/* ── Sort the Cargo (Distraction) ─────────────────────────────────── */

const CARGO_BINS = [
  { id: 'fuel', label: 'Fuel & Food', color: '#F6C453', hint: 'things that nourish' },
  { id: 'tools', label: 'Tools', color: '#67D7E8', hint: 'things that fix' },
  { id: 'comfort', label: 'Comfort', color: '#EE93A8', hint: 'things that soothe' },
];
const CARGO_ITEMS = [
  { label: 'Water bottle', bin: 'fuel' }, { label: 'Wrench', bin: 'tools' },
  { label: 'Warm blanket', bin: 'comfort' }, { label: 'Trail mix', bin: 'fuel' },
  { label: 'Headlamp', bin: 'tools' }, { label: 'Soft pillow', bin: 'comfort' },
  { label: 'Apple', bin: 'fuel' }, { label: 'Duct tape', bin: 'tools' },
  { label: 'Favourite hoodie', bin: 'comfort' }, { label: 'Rice cakes', bin: 'fuel' },
  { label: 'Notebook & pen', bin: 'tools' }, { label: 'Calm playlist', bin: 'comfort' },
];

function CargoGame({ onBack, onComplete }) {
  const [idx, setIdx] = useState(0);
  const [sorted, setSorted] = useState(0);
  const [note, setNote] = useState('');
  const [shake, setShake] = useState(0);
  const [popBin, setPopBin] = useState(null);
  const item = CARGO_ITEMS[idx];
  const done = useRef(false);

  const sort = (binId) => {
    if (!item || done.current) return;
    if (binId !== item.bin) {
      setShake((s) => s + 1);
      const right = CARGO_BINS.find((b) => b.id === item.bin);
      setNote(`Not quite — “${item.label}” belongs with ${right.hint}. Try that bay.`);
      return;
    }
    const nextSorted = sorted + 1;
    setPopBin(binId);
    setSorted(nextSorted);
    setNote('');
    if (idx + 1 >= CARGO_ITEMS.length) {
      done.current = true;
      setTimeout(() => onComplete({
        title: 'Sort the Cargo', xp: 25, score: `${CARGO_ITEMS.length} crates sorted`,
        message: 'Cargo bay tidy, ship balanced. Small ordering tasks are a quiet way to tell your brain: we are in control here.',
      }), 350);
    } else {
      setIdx(idx + 1);
    }
  };

  return (
    <div>
      <GameHeader
        title="Sort the Cargo"
        subtitle="Tap the bay each crate belongs in. Wrong bay? It just bounces back, no harm done."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {sorted} / {CARGO_ITEMS.length}
          </span>
        )}
      />
      <div className="mb-5 h-2 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }} aria-hidden="true">
        <div className="alive-progress-fill h-full rounded-full transition-all duration-300" style={{ width: `${(sorted / CARGO_ITEMS.length) * 100}%`, background: 'linear-gradient(90deg,#F6C453,#EE93A8)' }} />
      </div>
      {item && (
        <div key={`${item.label}-${shake}`} className={shake ? 'zeno-shake' : 'alive-msg-pop'}>
          <div className="mx-auto flex w-full max-w-[280px] flex-col items-center p-5 text-center min-[390px]:p-6" style={{ ...GLASS, background: 'rgba(246,196,83,0.12)', border: '1px solid rgba(246,196,83,0.45)' }}>
            <span aria-hidden="true" className="text-4xl">📦</span>
            <p className="mt-2 max-w-full break-words text-xl font-black leading-tight" style={{ color: '#FFFFFF' }}>{item.label}</p>
            <p className="text-xs font-bold" style={{ color: '#C9C2E0' }}>Crate {idx + 1} of {CARGO_ITEMS.length}</p>
          </div>
        </div>
      )}
      {note && (
        <p className="alive-msg-pop mx-auto mt-4 max-w-sm text-center text-sm font-semibold" style={{ color: '#F5C542' }} aria-live="polite">{note}</p>
      )}
      <div className="alive-stagger mt-6 grid grid-cols-3 gap-2.5 min-[390px]:gap-3">
        {CARGO_BINS.map((bin) => (
          <button
            key={bin.id}
            type="button"
            onClick={() => sort(bin.id)}
            aria-label={`Sort into ${bin.label} bay`}
            className={`alive-press alive-lift relative flex min-h-[104px] min-w-0 flex-col items-center justify-center gap-1 break-words p-2 text-center transition active:scale-95 min-[390px]:p-3 ${popBin === bin.id ? 'alive-count-pop' : ''}`}
            style={{ ...GLASS, border: `2px solid ${bin.color}88`, color: '#FFFFFF' }}
          >
            {popBin === bin.id && <AliveSparkles />}
            <span className="max-w-full break-words text-[13px] font-black leading-tight min-[390px]:text-sm">{bin.label}</span>
            <span className="text-[11px] font-bold leading-tight" style={{ color: '#C9C2E0' }}>{bin.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── 5-4-3-2-1 Grounding (Mindful) ────────────────────────────────── */

const GROUNDING_STEPS = [
  { count: 5, sense: 'see', prompt: 'Name five things you can see. Tap a star for each one you spot.', color: '#67D7E8' },
  { count: 4, sense: 'hear', prompt: 'Four things you can hear — near, far, even the quiet hums.', color: '#B9A7F2' },
  { count: 3, sense: 'touch', prompt: 'Three things you can feel: the chair, your clothes, the air.', color: '#EE93A8' },
  { count: 2, sense: 'smell', prompt: 'Two things you can smell, or two scents you like remembering.', color: '#F6C453' },
  { count: 1, sense: 'taste', prompt: 'One thing you can taste, or one kind thing you can say to yourself.', color: '#5ED6A5' },
];

function GroundingGame({ onBack, onComplete }) {
  const [step, setStep] = useState(0);
  const [tapped, setTapped] = useState(() => new Set());
  const current = GROUNDING_STEPS[step];
  const completeStep = tapped.size >= current.count;

  const next = () => {
    if (step + 1 >= GROUNDING_STEPS.length) {
      onComplete({
        title: '5-4-3-2-1 Landing', xp: 25, score: 'All five senses landed',
        message: 'You are here, in this room, in this moment — not in the pull. That is the whole landing, and you just did it.',
      });
    } else {
      setStep(step + 1);
      setTapped(new Set());
    }
  };

  return (
    <div>
      <GameHeader
        title="5-4-3-2-1 Landing"
        subtitle="A guided senses check to land back in the room. Go at your own pace."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {step + 1} / 5
          </span>
        )}
      />
      <div className="min-w-0 p-4 text-center min-[390px]:p-6" style={GLASS}>
        <p key={step} className="alive-count-pop text-6xl font-black" style={{ color: current.color }}>{current.count}</p>
        <p className="mt-1 break-words text-lg font-black uppercase leading-snug tracking-[0.14em] min-[390px]:tracking-[0.18em]" style={{ color: '#FFFFFF' }}>
          things you can {current.sense}
        </p>
        <p className="mx-auto mt-3 max-w-xs text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
          {current.prompt}
        </p>
        <div key={step} className="alive-stagger mt-6 flex flex-wrap justify-center gap-3" role="group" aria-label={`Tap ${current.count} stars as you notice things you can ${current.sense}`}>
          {Array.from({ length: current.count }, (_, i) => {
            const on = tapped.has(i);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                aria-label={`${current.sense} item ${i + 1}${on ? ', noticed' : ''}`}
                onClick={() => setTapped((prev) => {
                  const n = new Set(prev);
                  if (n.has(i)) n.delete(i); else n.add(i);
                  return n;
                })}
                className={`alive-press relative flex h-14 w-14 items-center justify-center rounded-full text-2xl transition active:scale-90 ${on ? 'alive-face-bounce' : ''}`}
                style={{
                  background: on ? `${current.color}33` : 'rgba(255,255,255,0.07)',
                  border: `2px solid ${on ? current.color : 'rgba(255,255,255,0.2)'}`,
                  color: on ? current.color : '#9A92B8',
                }}
              >
                {on && <AliveSparkles />}
                {on ? '★' : '☆'}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-sm font-bold" style={{ color: '#C9C2E0' }} aria-live="polite">
          <span key={tapped.size} className="alive-count-pop inline-block">{tapped.size} of {current.count} noticed</span>
        </p>
      </div>
      <div className="mt-5">
        <PrimaryButton onClick={next} disabled={!completeStep}>
          {step + 1 >= GROUNDING_STEPS.length ? 'Finish landing' : `Next sense →`}
        </PrimaryButton>
        {!completeStep && (
          <button type="button" onClick={next} className="alive-press mt-2 min-h-[44px] w-full text-sm font-bold" style={{ color: '#C9C2E0' }}>
            Skip this sense — that is allowed
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Focus Dot Body Scan (Mindful) ────────────────────────────────── */

const SCAN_STEPS = [
  { area: 'Top of your head', x: 50, y: 8, prompt: 'Notice the crown of your head. Let it soften.' },
  { area: 'Face & jaw', x: 50, y: 20, prompt: 'Unclench your jaw. Let your face go slack and easy.' },
  { area: 'Neck & shoulders', x: 50, y: 32, prompt: 'Drop your shoulders away from your ears.' },
  { area: 'Arms & hands', x: 26, y: 48, prompt: 'Feel the weight of your arms. Wiggle your fingers, then rest.' },
  { area: 'Chest & breath', x: 50, y: 46, prompt: 'Watch one breath arrive and leave, all on its own.' },
  { area: 'Belly', x: 50, y: 60, prompt: 'Let your belly be soft. No holding, no bracing.' },
  { area: 'Legs', x: 42, y: 78, prompt: 'Feel your legs, heavy and supported.' },
  { area: 'Feet & ground', x: 50, y: 94, prompt: 'Feel the ground holding you up. You are landed.' },
];

function FocusDotGame({ onBack, onComplete }) {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(12);
  const done = useRef(false);
  const current = SCAN_STEPS[step];

  const advance = () => {
    if (step + 1 >= SCAN_STEPS.length) {
      if (done.current) return;
      done.current = true;
      setRunning(false);
      onComplete({
        title: 'Focus Dot Body Scan', xp: 25, score: 'Head-to-toe scan complete',
        message: 'You travelled the whole ship, head to toe, and softened every stop. Carry that looseness into the next hour.',
      });
    } else {
      setStep(step + 1);
      setLeft(12);
    }
  };

  useEffect(() => {
    if (!running) return undefined;
    if (left <= 0) { advance(); return undefined; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, left, step]);

  return (
    <div>
      <GameHeader
        title="Focus Dot Body Scan"
        subtitle="Follow the dot of light. Twelve slow seconds at each stop — or tap Next sooner."
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {step + 1} / {SCAN_STEPS.length}
          </span>
        )}
      />
      <div className="relative mx-auto w-full overflow-hidden" style={{ ...GLASS, height: 'clamp(280px, 52dvh, 340px)', maxWidth: 320 }} aria-label={`Body scan, now at ${current.area}`}>
        <Stars />
        {/* simple body silhouette */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
          <ellipse cx="50" cy="14" rx="11" ry="10" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.25)" />
          <path d="M38 28 Q50 24 62 28 L66 58 Q50 64 34 58Z" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.25)" />
          <path d="M36 32 L24 56 M64 32 L76 56" stroke="rgba(255,255,255,0.25)" strokeWidth="5" strokeLinecap="round" />
          <path d="M42 62 L40 94 M58 62 L60 94" stroke="rgba(255,255,255,0.25)" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <span
          key={`ring-${step}`}
          aria-hidden="true"
          className="alive-breath-ring absolute rounded-full"
          style={{
            left: `${current.x}%`, top: `${current.y}%`, width: 34, height: 34,
            marginLeft: -17, marginTop: -17,
            border: '2px solid rgba(246,196,83,0.65)',
            '--d': '0s',
            transition: 'left 1.2s ease-in-out, top 1.2s ease-in-out',
          }}
        />
        <span
          aria-hidden="true"
          className="zeno-focus-dot absolute rounded-full"
          style={{
            left: `${current.x}%`, top: `${current.y}%`, width: 34, height: 34,
            transform: 'translate(-50%,-50%)',
            background: 'radial-gradient(circle at 40% 35%, #FFF3C4, #F6C453 60%, rgba(246,196,83,.25))',
            boxShadow: '0 0 34px rgba(246,196,83,.8)',
            transition: 'left 1.2s ease-in-out, top 1.2s ease-in-out',
          }}
        />
      </div>
      <div className="mt-5 text-center" aria-live="polite">
        <p key={step} className="alive-msg-pop text-xl font-black" style={{ color: '#FFFFFF' }}>{current.area}</p>
        <p className="mx-auto mt-1 max-w-xs text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>{current.prompt}</p>
        <p className="mt-2 text-sm font-extrabold tabular-nums" style={{ color: '#67D7E8' }}>
          {running ? `${left}s at this stop` : 'Paused'}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 min-[390px]:gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="alive-press alive-lift flex min-h-[56px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-3 text-center text-base font-extrabold leading-tight transition active:scale-[0.98]"
          style={CTA}
        >
          {running ? <><Pause size={19} /> Pause</> : <><Play size={19} /> {step === 0 && left === 12 ? 'Start scan' : 'Resume'}</>}
        </button>
        <button
          type="button"
          onClick={advance}
          className="alive-press alive-lift flex min-h-[56px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-3 text-center text-base font-extrabold leading-tight transition active:scale-[0.98]"
          style={{ ...GLASS, borderRadius: 24, color: '#FFFFFF' }}
        >
          {step + 1 >= SCAN_STEPS.length ? 'Finish' : 'Next stop →'}
        </button>
      </div>
    </div>
  );
}

/* ── Squish Blob (Tactile) ────────────────────────────────────────── */

function SquishGame({ onBack, onComplete }) {
  const [squeezes, setSqueezes] = useState(0);
  const [holding, setHolding] = useState(false);
  const [holdSecs, setHoldSecs] = useState(0);
  const holdStart = useRef(null);
  const done = useRef(false);
  const TARGET = 12;

  const finish = (count) => {
    if (done.current) return;
    done.current = true;
    onComplete({
      title: 'Squish Blob', xp: 15, score: `${count} squeezes`,
      message: 'Tension in, squish out. Your hands did the work so your mind could take a breath.',
    });
  };

  const press = () => { holdStart.current = Date.now(); setHolding(true); };
  const release = () => {
    if (!holding) return;
    setHolding(false);
    const held = holdStart.current ? (Date.now() - holdStart.current) / 1000 : 0;
    holdStart.current = null;
    setHoldSecs((s) => Math.round((s + held) * 10) / 10);
    setSqueezes((n) => {
      const next = n + 1;
      if (next >= TARGET) setTimeout(() => finish(next), 450);
      return next;
    });
  };

  return (
    <div>
      <GameHeader
        title="Squish Blob"
        subtitle={`Press and hold the blob, then let go. ${TARGET} squeezes finishes the mission.`}
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            <span key={squeezes} className="alive-count-pop inline-block">{squeezes} / {TARGET}</span>
          </span>
        )}
      />
      <div className="flex flex-col items-center py-6">
        <button
          type="button"
          aria-label={holding ? 'Squishing blob — release to complete the squeeze' : 'Press and hold the squish blob'}
          onPointerDown={press}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(); }}
          onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') release(); }}
          className="alive-squish relative touch-none select-none"
          style={{
            width: 'min(230px, 76vw)', aspectRatio: '1 / 1', borderRadius: '48% 52% 55% 45% / 55% 48% 52% 45%',
            background: 'radial-gradient(circle at 34% 28%, #FFE3EE, #F2A9B8 45%, #EE7FA0 100%)',
            border: '2px solid rgba(255,255,255,0.45)',
            boxShadow: holding
              ? '0 10px 28px rgba(238,147,168,.45), inset 0 -14px 28px rgba(59,21,48,.18)'
              : '0 26px 48px rgba(238,147,168,.4), inset 0 -18px 32px rgba(59,21,48,.15)',
            transition: 'transform 320ms cubic-bezier(.34,2.2,.64,1), box-shadow 260ms',
          }}
        >
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <span key={squeezes} className="alive-face-bounce block text-4xl" style={{ color: '#3B1530' }}>{holding ? '◡‿◡' : '•‿•'}</span>
            <span className="mt-1 block text-xs font-black uppercase tracking-[0.16em]" style={{ color: '#7A2E4D' }}>
              {holding ? 'squiiish…' : 'hold me'}
            </span>
          </span>
        </button>
        <p className="mt-6 text-sm font-bold" style={{ color: '#C9C2E0' }} aria-live="polite">
          {squeezes === 0
            ? 'Press, hold for a slow breath out, release.'
            : `${squeezes} squeezes · ${holdSecs}s of holding so far`}
        </p>
        <div className="mt-4 flex max-w-full flex-wrap justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: TARGET }, (_, i) => (
            <span key={i} className="h-2.5 w-3.5 rounded-full transition-transform duration-300 min-[390px]:w-4" style={{ background: i < squeezes ? '#EE93A8' : 'rgba(255,255,255,0.15)', transform: i < squeezes ? 'scale(1.25)' : 'scale(1)' }} />
          ))}
        </div>
      </div>
      {squeezes >= 3 && (
        <button type="button" onClick={() => finish(squeezes)} className="alive-press min-h-[44px] w-full py-2 text-sm font-bold" style={{ color: '#C9C2E0' }}>
          That is enough squishing — finish here
        </button>
      )}
    </div>
  );
}

/* ── Trace the Constellation (Tactile) ────────────────────────────── */

const CONSTELLATIONS = [
  {
    name: 'The Little Rocket',
    stars: [[50, 10], [38, 30], [62, 30], [34, 54], [66, 54], [44, 78], [56, 78], [50, 92]],
  },
  {
    name: 'The Sleepy Moon',
    stars: [[68, 12], [46, 20], [32, 40], [30, 62], [42, 82], [64, 90], [80, 76]],
  },
];

function ConstellationGame({ onBack, onComplete }) {
  const [round, setRound] = useState(0);
  const [nextIdx, setNextIdx] = useState(0);
  const [note, setNote] = useState('');
  const shape = CONSTELLATIONS[round];
  const done = useRef(false);

  const tap = (i) => {
    if (done.current) return;
    if (i < nextIdx) return;
    if (i !== nextIdx) {
      setNote(`That star comes later — look for the pulsing ${nextIdx + 1}.`);
      return;
    }
    setNote('');
    const advanced = nextIdx + 1;
    if (advanced >= shape.stars.length) {
      if (round + 1 >= CONSTELLATIONS.length) {
        done.current = true;
        setNextIdx(advanced);
        setTimeout(() => onComplete({
          title: 'Trace the Constellation', xp: 25, score: '2 constellations drawn',
          message: 'You connected the dots, one star at a time. Recovery works the same way — small points of light, joined up.',
        }), 700);
      } else {
        setNextIdx(advanced);
        setTimeout(() => { setRound(round + 1); setNextIdx(0); }, 900);
      }
    } else {
      setNextIdx(advanced);
    }
  };


  return (
    <div>
      <GameHeader
        title="Trace the Constellation"
        subtitle={`Tap the stars in number order to draw ${shape.name}.`}
        onBack={onBack}
        right={(
          <span className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-extrabold tabular-nums min-[390px]:px-3 min-[390px]:text-sm" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            Sky {round + 1} / {CONSTELLATIONS.length}
          </span>
        )}
      />
      <div className="relative overflow-hidden" style={{ ...GLASS, height: 'clamp(300px, 58dvh, 380px)', background: 'linear-gradient(180deg,rgba(23,16,46,.9),rgba(36,20,71,.65))' }}>
        <Stars />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {shape.stars.slice(1, nextIdx).map(([x2, y2], i) => {
            const [x1, y1] = shape.stars[i];
            return (
              <path
                key={`${round}-${i}`}
                className="alive-draw-line"
                d={`M ${x1} ${y1} L ${x2} ${y2}`}
                pathLength={1}
                fill="none"
                stroke="#F6C453"
                strokeWidth="0.7"
                strokeLinecap="round"
                opacity="0.95"
                style={{ filter: 'drop-shadow(0 0 2px rgba(246,196,83,0.9))' }}
              />
            );
          })}
        </svg>
        {shape.stars.map(([x, y], i) => {
          const lit = i < nextIdx;
          const isNext = i === nextIdx;
          return (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              aria-label={lit ? `Star ${i + 1}, connected` : `Star ${i + 1}${isNext ? ', tap this one next' : ''}`}
              className="alive-press absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-black transition active:scale-90"
              style={{
                left: `${x}%`, top: `${y}%`, width: 48, height: 48,
                background: lit ? 'radial-gradient(circle at 38% 32%, #FFE9A8, #F6C453)' : 'rgba(255,255,255,0.09)',
                border: `2px solid ${lit ? '#F6C453' : isNext ? '#FFFFFF' : 'rgba(255,255,255,0.3)'}`,
                color: lit ? '#3B1530' : '#FFFFFF', fontSize: 15,
              }}
            >
              {lit && <AliveSparkles />}
              {isNext && <span aria-hidden="true" className="alive-ring-pulse pointer-events-none rounded-full" style={{ position: 'absolute', inset: 0 }} />}
              {lit ? '★' : i + 1}
            </button>
          );
        })}
      </div>
      <p key={`${round}-${nextIdx}-${note}`} className="alive-msg-pop mt-4 text-center text-sm font-bold" style={{ color: note ? '#F5C542' : '#C9C2E0' }} aria-live="polite">
        {note || (nextIdx >= shape.stars.length
          ? `${shape.name} complete!`
          : `${nextIdx} of ${shape.stars.length} stars connected`)}
      </p>
    </div>
  );
}

/* ── Picker + shell ───────────────────────────────────────────────── */

/**
 * GameLibrary — standalone mission library, grouped by family.
 * Props: onPick(gameId) (required to play), completedIds?: string[],
 *        title?: string, subtitle?: string.
 */
export function GameLibrary({ onPick, completedIds = [], title = 'Pick a mission', subtitle }) {
  const done = new Set(completedIds || []);
  return (
    <div>
      <div className="mb-6 flex items-center gap-3 min-[390px]:gap-4">
        <div className="zeno-bob relative w-14 shrink-0 min-[390px]:w-[72px]"><AliveSparkles /><Astronaut size={72} /></div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-black leading-tight" style={{ color: '#FFFFFF' }}>{title}</h2>
          <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
            {subtitle || `${GAMES.length} short games for loud moments. Every one ends with XP — none of them can be failed.`}
          </p>
        </div>
      </div>
      {FAMILIES.map((family) => (
        <section key={family} className="mb-7" aria-label={`${family} games`}>
          <p className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#9A92B8' }}>{family}</p>
          <p className="mb-3 mt-0.5 text-[13px] font-semibold" style={{ color: '#C9C2E0' }}>{FAMILY_BLURB[family]}</p>
          <div className="alive-stagger grid grid-cols-2 gap-2.5 min-[390px]:gap-3">
            {GAME_CARDS.filter((g) => g.family === family).map((g, i) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onPick?.(g.id)}
                aria-label={`Play ${g.title}, ${g.mins} minute${g.mins === 1 ? '' : 's'}, plus ${g.xp} XP${done.has(g.id) ? ', completed before' : ''}`}
                className="alive-press alive-lift relative min-w-0 overflow-hidden p-3.5 text-left transition active:scale-[0.97] min-[390px]:p-4"
                style={{ ...GLASS, animationDelay: `${i * 0.06}s`, minHeight: 44 }}
              >
                <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full" style={{ background: `${g.tint}26` }} />
                <span
                  className="relative mb-3 flex h-14 w-14 items-center justify-center rounded-3xl min-[390px]:h-16 min-[390px]:w-16"
                  style={{ background: `${g.tint}22`, border: `1px solid ${g.tint}55` }}
                >
                  <span className="alive-face-bounce block w-[42px] max-w-[84%] min-[390px]:w-12"><g.Art size={48} /></span>
                </span>
                <span className="relative block break-words text-[15px] font-black leading-tight min-[390px]:text-base" style={{ color: '#FFFFFF' }}>{g.title}</span>
                <span className="relative mt-1 block break-words text-xs font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>{g.desc}</span>
                <span className="relative mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                  <span className="flex items-center gap-1 rounded-full px-2 py-1" style={{ background: 'rgba(255,255,255,0.08)', color: '#C9C2E0' }}>
                    <Clock size={11} /> {g.mins} min
                  </span>
                  <span className="rounded-full px-2 py-1" style={{ background: 'rgba(246,196,83,0.16)', color: '#F6C453' }}>+{g.xp} XP</span>
                  {done.has(g.id) && (
                    <span className="flex items-center gap-1 rounded-full px-2 py-1" style={{ background: 'rgba(94,214,165,0.16)', color: '#5ED6A5' }}>
                      <Check size={11} /> Done
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const GAME_COMPONENTS = {
  bubbles: BubblesGame,
  breathing: BreathingGame,
  myth: MythGame,
  cycle: CycleGame,
  starcatch: StarCatchGame,
  memory: MemoryGame,
  cargo: CargoGame,
  grounding: GroundingGame,
  focusdot: FocusDotGame,
  squish: SquishGame,
  constellation: ConstellationGame,
};

export default function Games({ initialGame, onClose, onNavigate, onOpenChat, onRerate, completedIds }) {
  const [screen, setScreen] = useState(() =>
    GAME_IDS.includes(initialGame) ? initialGame : 'picker' // null/'library'/unknown -> library
  );
  const [result, setResult] = useState(null);
  const [runKey, setRunKey] = useState(0); // remount a game on replay

  const openGame = (id) => {
    setResult(null);
    setRunKey((k) => k + 1);
    setScreen(id);
  };
  const complete = (res) => {
    setResult(res);
    setScreen('complete');
  };
  const backToPicker = () => {
    setResult(null);
    setScreen('picker');
  };

  return createPortal((
    <div
      className="fixed inset-0 z-[70] h-dvh touch-pan-y overflow-x-clip overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
      style={{
        ...FONT,
        background: 'linear-gradient(180deg,#241447 0%,#17102E 55%,#120B24 100%)',
        color: '#FFFFFF',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Recovery missions"
    >
      <Stars />
      <div className="alive-sheet relative mx-auto w-full max-w-md px-4 pb-[max(4rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] min-[360px]:px-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-[0.22em]" style={{ color: '#9A92B8' }}>
            Mission deck
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close missions"
            className="alive-press flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95"
            style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}
          >
            <X size={19} />
          </button>
        </div>

        {screen === 'picker' && <GameLibrary onPick={openGame} completedIds={completedIds} />}
        {GAME_COMPONENTS[screen] && (() => {
          const ActiveGame = GAME_COMPONENTS[screen];
          return (
            <div key={`${screen}-${runKey}`} className="alive-msg-pop">
              <ActiveGame onBack={backToPicker} onComplete={complete} />
            </div>
          );
        })()}
        {screen === 'complete' && result && (
          <MissionComplete
            result={result}
            onClose={onClose}
            onOpenChat={onOpenChat}
            onMore={backToPicker}
            onRerate={onRerate}
          />
        )}
      </div>
    </div>
  ), document.body);
}
