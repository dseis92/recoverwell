import React, { useMemo, useState } from 'react';
import { X, Lock, Star, Check, Clock, Play, Map as MapIcon, CalendarCheck } from 'lucide-react';
import { Astronaut, Rocket, Planet, Chest, StarMascot } from './Art';
import { awardXP, WORLDS, dailyAction, levelForXP } from '../../lib/zeno';

// Home scene: a dotted cosmic path with the milestone chest, planet map,
// check-in rocket, and today's lesson — plus the daily action card.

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
const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* ── Planet map modal ─────────────────────────────────────────────── */

function PlanetMap({ userData, onClose, onOpenGame, onNavigate, onUpdateUser }) {
  const completed = useMemo(
    () => new Set(Array.isArray(userData?.zenoLessons) ? userData.zenoLessons : []),
    [userData]
  );

  // A world unlocks once every lesson in the world before it is complete.
  const worlds = useMemo(() => {
    let unlocked = true;
    return WORLDS.map((world) => {
      const state = { ...world, unlocked };
      unlocked = unlocked && world.lessons.every((l) => completed.has(l.id));
      return state;
    });
  }, [completed]);

  const flat = useMemo(
    () => worlds.flatMap((world) =>
      world.lessons.map((lesson) => ({ ...lesson, world, locked: !world.unlocked }))
    ),
    [worlds]
  );
  const current = flat.find((l) => !l.locked && !completed.has(l.id)) || flat[flat.length - 1];
  const [selectedId, setSelectedId] = useState(current?.id);
  const selected = flat.find((l) => l.id === selectedId) || current;
  const selectedDone = selected ? completed.has(selected.id) : false;

  const start = () => {
    if (!selected || selected.locked) return;
    if (!selectedDone) {
      onUpdateUser?.({ zenoLessons: [...completed, selected.id] });
      awardXP(selected.xp, selected.title);
    }
    onClose();
    if (selected.game) onOpenGame?.(selected.game);
    else if (selected.tab) onNavigate?.(selected.tab, selected.target);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
      style={{ ...FONT, background: 'rgba(10,6,26,0.72)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Planet map"
      onClick={onClose}
    >
      <div
        className="zeno-card-in relative max-h-[92vh] w-full max-w-md overflow-y-auto px-5 pb-6 pt-5"
        style={{
          background: 'linear-gradient(180deg,#241447,#17102E)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '32px 32px 0 0',
          color: '#FFFFFF',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-black">Planet map</h3>
            <p className="mt-0.5 text-sm font-semibold" style={{ color: '#C9C2E0' }}>
              Lessons orbit in order. Finish a world to unlock the next.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close planet map"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition active:scale-95"
            style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Orbit */}
        <div className="relative mx-auto my-2" style={{ width: 320, height: 320, maxWidth: '88vw' }}>
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '82%', height: '82%',
              border: '2px dashed rgba(255,255,255,0.25)',
            }}
          />
          <div className="zeno-float absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Planet size={128} />
          </div>
          {flat.map((lesson, i) => {
            const angle = (i / flat.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 41;
            const y = 50 + Math.sin(angle) * 41;
            const done = completed.has(lesson.id);
            const isCurrent = current && lesson.id === current.id && !done;
            const isSelected = selected && lesson.id === selected.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedId(lesson.id)}
                aria-label={`${lesson.title}${done ? ' (complete)' : lesson.locked ? ' (locked)' : ''}`}
                className={`${isCurrent ? 'zeno-node-pulse ' : ''}absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition active:scale-95`}
                style={{
                  left: `${x}%`, top: `${y}%`, width: 52, height: 52,
                  background: done
                    ? 'radial-gradient(circle at 35% 30%, #FFE9A8, #F6C453)'
                    : lesson.locked
                      ? 'rgba(255,255,255,0.08)'
                      : `${lesson.world.color}33`,
                  border: `2px solid ${isSelected ? '#FFFFFF' : done ? '#F6C453' : lesson.locked ? 'rgba(255,255,255,0.2)' : lesson.world.color}`,
                  boxShadow: isCurrent ? `0 0 0 6px ${lesson.world.color}33, 0 0 24px ${lesson.world.color}66` : 'none',
                  color: done ? '#3B1530' : '#FFFFFF',
                }}
              >
                {done ? (
                  <Star size={22} fill="#3B1530" />
                ) : lesson.locked ? (
                  <Lock size={19} style={{ color: '#9A92B8' }} />
                ) : (
                  <span className="text-sm font-black">{i + 1}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* World legend */}
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {worlds.map((world) => (
            <span
              key={world.id}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: world.unlocked ? '#FFFFFF' : '#9A92B8',
              }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: world.color }} />
              {world.name}
              {!world.unlocked && <Lock size={11} />}
            </span>
          ))}
        </div>

        {/* Selected lesson sheet */}
        {selected && (
          <div className="p-5" style={GLASS}>
            <p className="text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: selected.world.color }}>
              {selected.world.name}
            </p>
            <h4 className="mt-1 text-lg font-black">{selected.title}</h4>
            <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: '#C9C2E0' }}>
              {selected.desc}
            </p>
            <p className="mt-3 flex items-center gap-3 text-xs font-extrabold">
              <span className="flex items-center gap-1" style={{ color: '#9A92B8' }}>
                <Clock size={14} /> {selected.mins} min
              </span>
              <span style={{ color: '#F6C453' }}>+{selected.xp} XP</span>
              {selectedDone && (
                <span className="flex items-center gap-1" style={{ color: '#5ED6A5' }}>
                  <Check size={14} /> Complete
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={start}
              disabled={selected.locked}
              className="mt-4 flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold transition active:scale-[0.98] disabled:opacity-40"
              style={CTA}
            >
              {selected.locked ? (
                <><Lock size={18} /> Finish the world before this one</>
              ) : (
                <><Play size={19} /> {selectedDone ? 'Play again' : 'Start lesson'}</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Journey path ─────────────────────────────────────────────────── */

export default function JourneyPath({ userData, days = 0, onOpenCheckIn, onOpenGame, onNavigate, onUpdateUser }) {
  const [mapOpen, setMapOpen] = useState(false);
  const [dailyDoneLocal, setDailyDoneLocal] = useState(false);

  const safeDays = Math.max(0, Math.floor(days) || 0);
  const nextMilestone = MILESTONES.find((m) => m > safeDays);
  const chestOpen = nextMilestone === undefined;
  const daysToChest = chestOpen ? 0 : nextMilestone - safeDays;
  const prevMilestone = [...MILESTONES].reverse().find((m) => m <= safeDays) || 0;
  const chestPct = chestOpen
    ? 100
    : Math.min(100, Math.round(((safeDays - prevMilestone) / (nextMilestone - prevMilestone)) * 100));

  const today = todayString();
  const dailyDone = dailyDoneLocal || userData?.zenoDailyDone === today;
  const action = dailyAction();

  const xp = userData?.zenoXP ?? userData?.xp;
  const level = typeof xp === 'number' ? levelForXP(xp) : null;

  const completeDaily = () => {
    if (dailyDone) return;
    setDailyDoneLocal(true);
    awardXP(20, 'Daily action');
    onUpdateUser?.({ zenoDailyDone: today });
  };

  return (
    <section style={{ ...FONT, color: '#FFFFFF' }} aria-label="Your journey path">
      {/* Scene */}
      <div
        className="relative overflow-hidden px-4 pb-5 pt-5"
        style={{
          background: 'linear-gradient(180deg, rgba(36,20,71,0.65), rgba(23,16,46,0.35))',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 32,
        }}
      >
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.22em]" style={{ color: '#9A92B8' }}>
              Your journey
            </p>
            <h3 className="mt-1 text-xl font-black leading-tight">
              Day {safeDays} in orbit
            </h3>
          </div>
          {level && (
            <span
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-black"
              style={{ background: 'rgba(246,196,83,0.16)', border: '1px solid rgba(246,196,83,0.45)', color: '#F6C453' }}
              aria-label={`Level ${level.level}, ${level.into} of ${level.span} XP to next level`}
            >
              {level.pct}% to Lv {level.level + 1}
            </span>
          )}
        </div>

        <div className="relative" style={{ height: 470 }}>
          {/* Dotted winding path */}
          <svg
            viewBox="0 0 320 470"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            <path
              d="M 238 58 C 120 96, 84 128, 92 178 C 100 228, 228 238, 238 288 C 246 330, 150 356, 160 402"
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="3.5"
              strokeDasharray="1 13"
              strokeLinecap="round"
            />
          </svg>

          {/* Treasure chest — next milestone */}
          <div className="absolute flex flex-col items-center" style={{ right: '4%', top: 6, width: 132 }}>
            <div className={chestOpen ? 'zeno-coin' : 'zeno-float'}>
              <Chest size={76} locked={!chestOpen} />
            </div>
            <div
              className="mt-1 w-full rounded-3xl px-3 py-2 text-center"
              style={{ background: 'rgba(23,16,46,0.72)', border: '1px solid rgba(246,196,83,0.4)' }}
            >
              {chestOpen ? (
                <p className="text-xs font-black" style={{ color: '#F6C453' }}>
                  Every chest opened — legend status
                </p>
              ) : (
                <>
                  <p className="flex items-center justify-center gap-1 text-xs font-black" style={{ color: '#F6C453' }}>
                    <Lock size={12} /> {nextMilestone}-day chest
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold" style={{ color: '#C9C2E0' }}>
                    {daysToChest} {daysToChest === 1 ? 'day' : 'days'} to go
                  </p>
                  <div className="mx-auto mt-1.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.14)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${chestPct}%`, background: 'linear-gradient(90deg,#F5C542,#F6C453)' }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Planet node — opens the map */}
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="absolute flex flex-col items-center transition active:scale-95"
            style={{ left: '2%', top: 128, width: 132 }}
            aria-label="Open planet map"
          >
            <span className="zeno-node-pulse flex items-center justify-center rounded-full" style={{ width: 104, height: 104 }}>
              <Planet size={96} />
            </span>
            <span
              className="mt-1 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black"
              style={{ background: 'rgba(103,215,232,0.18)', border: '1px solid rgba(103,215,232,0.5)', color: '#FFFFFF' }}
            >
              <MapIcon size={13} style={{ color: '#67D7E8' }} /> Planet map
            </span>
          </button>

          {/* Astronaut drifting beside the path */}
          <div aria-hidden className="zeno-bob absolute" style={{ left: '38%', top: 196 }}>
            <Astronaut size={86} />
          </div>
          <div aria-hidden className="zeno-float absolute" style={{ right: '10%', top: 196, animationDelay: '0.8s' }}>
            <StarMascot size={40} />
          </div>

          {/* Rocket — daily check-in */}
          <button
            type="button"
            onClick={onOpenCheckIn}
            className="absolute flex flex-col items-center transition active:scale-95"
            style={{ right: '4%', top: 252, width: 124 }}
            aria-label="Open daily check-in"
          >
            <span className="zeno-float block">
              <Rocket size={78} />
            </span>
            <span
              className="mt-1 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black"
              style={{ background: 'rgba(242,169,184,0.18)', border: '1px solid rgba(242,169,184,0.5)', color: '#FFFFFF' }}
            >
              <CalendarCheck size={13} style={{ color: '#F2A9B8' }} /> Check in
            </span>
          </button>

          {/* Today's lesson card */}
          <div
            className="zeno-card-in absolute inset-x-1 p-4"
            style={{ ...GLASS, bottom: 0, background: 'rgba(36,20,71,0.78)', backdropFilter: 'blur(8px)' }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl"
                style={{ background: 'rgba(242,169,184,0.16)', border: '1px solid rgba(242,169,184,0.45)' }}
              >
                <Planet size={42} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base font-black leading-tight">Breath of Space</p>
                <p className="mt-0.5 text-xs font-bold" style={{ color: '#C9C2E0' }}>
                  World 1 · Lesson 1 of 3 · 3 min · <span style={{ color: '#F6C453' }}>+20 XP</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGame?.('breathing')}
                className="flex h-12 shrink-0 items-center gap-1.5 px-5 text-sm font-extrabold transition active:scale-95"
                style={CTA}
              >
                <Play size={16} /> Start
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Daily action */}
      <div className="mt-4 p-5" style={GLASS}>
        <div className="flex items-start gap-3">
          <div className="zeno-float shrink-0">
            <StarMascot size={52} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: '#F5C542' }}>
              Today&apos;s small mission
            </p>
            <p className="mt-1 text-base font-extrabold leading-snug">{action}</p>
            <p className="mt-1 text-xs font-bold" style={{ color: '#9A92B8' }}>
              Small orbits, big signal. <span style={{ color: '#F6C453' }}>+20 XP</span>
            </p>
          </div>
        </div>
        {dailyDone ? (
          <div
            className="zeno-pop mt-4 flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold"
            style={{
              background: 'rgba(94,214,165,0.16)',
              border: '1px solid rgba(94,214,165,0.5)',
              borderRadius: 24,
              color: '#5ED6A5',
            }}
            role="status"
          >
            <Check size={20} /> Done for today — nice flying
          </div>
        ) : (
          <button
            type="button"
            onClick={completeDaily}
            className="mt-4 flex h-14 w-full items-center justify-center gap-2 text-base font-extrabold transition active:scale-[0.98]"
            style={CTA}
          >
            <Check size={20} /> Done
          </button>
        )}
      </div>

      {mapOpen && (
        <PlanetMap
          userData={userData}
          onClose={() => setMapOpen(false)}
          onOpenGame={onOpenGame}
          onNavigate={onNavigate}
          onUpdateUser={onUpdateUser}
        />
      )}
    </section>
  );
}
