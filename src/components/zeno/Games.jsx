import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Play, Pause, Check, Clock, Sparkles, MessageCircle, RotateCcw, Heart } from 'lucide-react';
import { Astronaut, Rocket, StarMascot, Planet, UFO } from './Art';
import { awardXP, MYTHS } from '../../lib/zeno';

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

const GAMES = [
  {
    id: 'bubbles', family: 'Tactile', title: 'Pop the Pull', mins: 1, xp: 15,
    desc: 'Pop soft bubbles until the pull gets quieter. Hands busy, mind settling.',
    Art: UFO, tint: '#67D7E8',
  },
  {
    id: 'breathing', family: 'Mindful', title: 'Breath of Space', mins: 1, xp: 20,
    desc: 'Breathe with a growing planet — in for 4, hold for 4, out for 6.',
    Art: Planet, tint: '#F2A9B8',
  },
  {
    id: 'myth', family: 'Distraction', title: 'Myth or Fact', mins: 2, xp: 30,
    desc: 'Swipe through statements about recovery and keep what is true.',
    Art: StarMascot, tint: '#F5C542',
  },
  {
    id: 'cycle', family: 'Mindful', title: 'Break the Loop', mins: 2, xp: 30,
    desc: 'Place each stage of the cycle in orbit, then see where you can step out.',
    Art: Rocket, tint: '#B9A7F2',
  },
];
const FAMILIES = ['Distraction', 'Mindful', 'Tactile'];
const GAME_IDS = GAMES.map((g) => g.id);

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

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold transition active:scale-[0.98] disabled:opacity-40"
      style={CTA}
    >
      {children}
    </button>
  );
}

function GameHeader({ title, subtitle, onBack, right }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="mb-2 text-sm font-bold"
          style={{ color: '#67D7E8' }}
        >
          ← All missions
        </button>
        <h2 className="text-2xl font-black" style={{ color: '#FFFFFF' }}>{title}</h2>
        {subtitle && <p className="mt-1 text-sm font-semibold" style={{ color: '#C9C2E0' }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ── Mission complete ─────────────────────────────────────────────── */

function MissionComplete({ result, onClose, onOpenChat, onMore }) {
  const awarded = useRef(false);
  useEffect(() => {
    if (awarded.current) return;
    awarded.current = true;
    awardXP(result.xp, result.title);
  }, [result]);

  return (
    <div className="zeno-card-in flex flex-col items-center px-2 pt-8 text-center">
      <div
        className="zeno-coin flex items-center justify-center rounded-full"
        style={{
          width: 148, height: 148,
          background: 'radial-gradient(circle at 35% 30%, #FFE9A8, #F6C453 55%, #D99A2B)',
          border: '4px solid rgba(255,255,255,0.35)',
          boxShadow: '0 18px 44px rgba(246,196,83,0.35)',
        }}
      >
        <StarMascot size={96} />
      </div>
      <p className="mt-6 text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#F5C542' }}>
        Mission complete
      </p>
      <h2 className="mt-2 text-3xl font-black" style={{ color: '#FFFFFF' }}>{result.title}</h2>
      <p className="mt-2 max-w-xs text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
        {result.message}
      </p>
      <div className="mt-5 flex items-center gap-2">
        {result.score && (
          <span className="rounded-full px-4 py-2 text-sm font-extrabold" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {result.score}
          </span>
        )}
        <span
          className="zeno-pop rounded-full px-4 py-2 text-sm font-black"
          style={{ background: 'rgba(246,196,83,0.18)', border: '1px solid rgba(246,196,83,0.5)', color: '#F6C453' }}
        >
          +{result.xp} XP
        </span>
      </div>
      <div className="mt-8 w-full space-y-3">
        <PrimaryButton onClick={onClose}>
          <Rocket size={22} /> Continue journey
        </PrimaryButton>
        <button
          type="button"
          onClick={onOpenChat || onClose}
          className="flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold transition active:scale-[0.98]"
          style={{ ...GLASS, borderRadius: 24, color: '#FFFFFF' }}
        >
          <MessageCircle size={20} style={{ color: '#67D7E8' }} /> Chat with companion
        </button>
        <button
          type="button"
          onClick={onMore}
          className="w-full py-1 text-sm font-bold"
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
          <span className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-extrabold" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            <Clock size={16} style={{ color: '#67D7E8' }} /> {seconds}s
          </span>
        )}
      />
      <div className="mb-1 flex justify-between text-xs font-bold" style={{ color: '#9A92B8' }}>
        <span>{popped.size} popped</span>
        <span>{bubbles.length - popped.size} drifting</span>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <div
          className="h-full rounded-full transition-all duration-300"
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
              className={isPopped ? '' : 'zeno-float'}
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
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => finish(popped.size)}
        className="mt-6 w-full py-2 text-sm font-bold"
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
          <span className="shrink-0 rounded-full px-3 py-2 text-sm font-extrabold" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            Cycle {Math.min(cycles + 1, 3)} / 3
          </span>
        )}
      />
      <div className="relative mx-auto my-4 flex items-center justify-center" style={{ height: 300 }}>
        <div
          aria-hidden
          className="absolute rounded-full"
          style={{
            width: 250, height: 250,
            border: '2px dashed rgba(255,255,255,0.18)',
          }}
        />
        <div
          className="flex items-center justify-center rounded-full"
          style={{
            width: 190, height: 190,
            background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), ${phase.color}44 60%, transparent)`,
            border: `2px solid ${phase.color}88`,
            boxShadow: `0 0 60px ${phase.color}44`,
            transform: `scale(${running || cycles > 0 || phaseIdx > 0 ? phase.scale : 1})`,
            transition: `transform ${phase.secs}s ease-in-out, border-color 600ms, box-shadow 600ms`,
          }}
        >
          <div className="zeno-breathe">
            <Planet size={120} />
          </div>
        </div>
      </div>
      <div className="text-center">
        <p className="text-2xl font-black" style={{ color: '#FFFFFF' }}>
          {running ? phase.name : cycles > 0 ? 'Paused — resume when ready' : 'Ready when you are'}
        </p>
        <p className="mt-1 text-4xl font-black tabular-nums" style={{ color: phase.color }}>
          {running ? left : '·'}
        </p>
        <div className="mt-3 flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-8 rounded-full"
              style={{ background: i < cycles ? '#F6C453' : 'rgba(255,255,255,0.15)' }}
            />
          ))}
        </div>
      </div>
      <div className="mt-7 space-y-3">
        <PrimaryButton onClick={() => setRunning((r) => !r)}>
          {running ? <><Pause size={20} /> Pause</> : <><Play size={20} /> {cycles > 0 || phaseIdx > 0 ? 'Resume breathing' : 'Start breathing'}</>}
        </PrimaryButton>
        {(cycles > 0 || phaseIdx > 0) && (
          <button type="button" onClick={reset} className="flex w-full items-center justify-center gap-1.5 py-1 text-sm font-bold" style={{ color: '#9A92B8' }}>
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
    setDragX(e.clientX - dragStart.current);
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
          <span className="shrink-0 rounded-full px-3 py-2 text-sm font-extrabold" style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}>
            {idx + 1} / {MYTHS.length} · ★ {score}
          </span>
        )}
      />
      <div className="relative mx-auto" style={{ height: 300, maxWidth: 360 }}>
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
          className="absolute inset-x-3 top-2 flex touch-none select-none flex-col items-center justify-center rounded-[28px] px-7 text-center"
          style={{
            height: 272,
            background: CARD_TINTS[idx % CARD_TINTS.length],
            boxShadow: '0 22px 44px rgba(0,0,0,0.35)',
            transform: `translateX(${dragX}px) rotate(${dragX / 18}deg)`,
            transition: dragStart.current === null ? 'transform 220ms ease-out' : 'none',
            cursor: answer === null ? 'grab' : 'default',
          }}
        >
          <span
            className="mb-4 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em]"
            style={{ background: 'rgba(59,21,48,0.18)', color: '#3B1530' }}
          >
            {dragX > 24 ? 'Fact →' : dragX < -24 ? '← Myth' : 'Statement'}
          </span>
          <p className="text-[22px] font-black leading-snug" style={{ color: '#3B1530' }}>
            “{card.statement}”
          </p>
        </div>
      </div>

      {answer === null ? (
        <div className="mx-auto mt-5 grid max-w-[360px] grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => choose(false)}
            className="h-14 text-base font-black transition active:scale-[0.97]"
            style={{ ...GLASS, borderRadius: 24, color: '#FFFFFF' }}
          >
            ← Myth
          </button>
          <button
            type="button"
            onClick={() => choose(true)}
            className="h-14 text-base font-black transition active:scale-[0.97]"
            style={CTA}
          >
            Fact →
          </button>
        </div>
      ) : (
        <div className="zeno-card-in mx-auto mt-5 max-w-[360px] p-5" style={GLASS}>
          <p className="flex items-center gap-2 text-base font-black" style={{ color: correct ? '#5ED6A5' : '#F5C542' }}>
            {correct ? <Check size={19} /> : <Heart size={18} />}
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
      <div className="relative mx-auto" style={{ width: 300, height: 300, maxWidth: '88vw' }}>
        <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="150" cy="150" r="108" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
        </svg>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="zeno-float"><Planet size={64} /></div>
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
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center transition active:scale-95"
              style={{
                left: `${x}%`, top: `${y}%`, width: 88, height: 88,
                background: isLocked
                  ? 'rgba(94,214,165,0.2)'
                  : chip ? 'rgba(103,215,232,0.18)' : 'rgba(255,255,255,0.07)',
                border: `2px ${chip ? 'solid' : 'dashed'} ${isLocked ? '#5ED6A5' : chip ? '#67D7E8' : 'rgba(255,255,255,0.3)'}`,
                color: '#FFFFFF',
              }}
            >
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
              className="rounded-full px-4 py-2.5 text-sm font-extrabold transition active:scale-95"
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
        <p className="zeno-card-in mx-auto mt-4 max-w-sm rounded-3xl p-4 text-center text-sm font-semibold leading-relaxed" style={{ ...GLASS, color: '#C9C2E0' }}>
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

/* ── Picker + shell ───────────────────────────────────────────────── */

function Picker({ onPick }) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <div className="zeno-bob shrink-0"><Astronaut size={72} /></div>
        <div>
          <h2 className="text-2xl font-black leading-tight" style={{ color: '#FFFFFF' }}>
            Pick a mission
          </h2>
          <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
            Short games for loud moments. Every one ends with XP — none of them can be failed.
          </p>
        </div>
      </div>
      {FAMILIES.map((family) => (
        <div key={family} className="mb-6">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.2em]" style={{ color: '#9A92B8' }}>
            {family}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {GAMES.filter((g) => g.family === family).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onPick(g.id)}
                className="zeno-card-in p-4 text-left transition active:scale-[0.97]"
                style={GLASS}
              >
                <div
                  className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl"
                  style={{ background: `${g.tint}22`, border: `1px solid ${g.tint}55` }}
                >
                  <g.Art size={48} />
                </div>
                <p className="text-base font-black leading-tight" style={{ color: '#FFFFFF' }}>{g.title}</p>
                <p className="mt-1 text-xs font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>{g.desc}</p>
                <p className="mt-3 flex items-center gap-2 text-xs font-extrabold">
                  <span style={{ color: '#9A92B8' }}>{g.mins} min</span>
                  <span style={{ color: '#F6C453' }}>+{g.xp} XP</span>
                </p>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Games({ initialGame, onClose, onNavigate, onOpenChat }) {
  const [screen, setScreen] = useState(() =>
    GAME_IDS.includes(initialGame) ? initialGame : 'picker'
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

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto"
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
      <div className="relative mx-auto w-full max-w-md px-5 pb-16 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-black uppercase tracking-[0.22em]" style={{ color: '#9A92B8' }}>
            Mission deck
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close missions"
            className="flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95"
            style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}
          >
            <X size={19} />
          </button>
        </div>

        {screen === 'picker' && <Picker onPick={openGame} />}
        {screen === 'bubbles' && (
          <BubblesGame key={runKey} onBack={backToPicker} onComplete={complete} />
        )}
        {screen === 'breathing' && (
          <BreathingGame key={runKey} onBack={backToPicker} onComplete={complete} />
        )}
        {screen === 'myth' && (
          <MythGame key={runKey} onBack={backToPicker} onComplete={complete} />
        )}
        {screen === 'cycle' && (
          <CycleGame key={runKey} onBack={backToPicker} onComplete={complete} />
        )}
        {screen === 'complete' && result && (
          <MissionComplete
            result={result}
            onClose={onClose}
            onOpenChat={onOpenChat}
            onMore={backToPicker}
          />
        )}
      </div>
    </div>
  );
}
