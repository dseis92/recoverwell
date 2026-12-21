import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Lock, Star, Check, Clock, Play, Map as MapIcon, CalendarCheck } from 'lucide-react';
import { Astronaut, Rocket, Planet, Chest, StarMascot, UFO } from './Art';
import { SparkleBurst } from './Alive';
import { awardXP, WORLDS, MILESTONE_CHESTS, chestXP, dailyAction, levelForXP } from '../../lib/zeno';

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
const MILESTONES = MILESTONE_CHESTS;

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* ── Planet map modal ─────────────────────────────────────────────── */

/**
 * Merge WORLDS with optional coordinator-supplied extra nodes.
 * extraNodes: Array<{ id, title, desc?, mins?, xp?,
 *                     game? (game id) | tab? + target? (app route),
 *                     worldId? (attach to that world; default: bonus world),
 *                     color?, locked? (explicit lock overrides world lock) }>
 */
export function buildWorlds(userData, extraNodes = []) {
  const completed = new Set(Array.isArray(userData?.zenoLessons) ? userData.zenoLessons : []);
  const extras = (Array.isArray(extraNodes) ? extraNodes : []).filter((n) => n && n.id && n.title);
  const byWorld = new Map();
  const bonus = [];
  extras.forEach((node) => {
    const lesson = { mins: 2, xp: 20, desc: '', ...node };
    if (node.worldId && WORLDS.some((w) => w.id === node.worldId)) {
      byWorld.set(node.worldId, [...(byWorld.get(node.worldId) || []), lesson]);
    } else {
      bonus.push(lesson);
    }
  });
  const merged = WORLDS.map((world) => ({
    ...world,
    lessons: [...world.lessons, ...(byWorld.get(world.id) || [])],
  }));
  if (bonus.length) {
    merged.push({ id: 'bonus', name: 'Bonus Orbit', color: '#5ED6A5', alwaysUnlocked: true, lessons: bonus });
  }
  let unlocked = true;
  const worlds = merged.map((world) => {
    const isUnlocked = Boolean(world.alwaysUnlocked) || unlocked;
    const state = { ...world, unlocked: isUnlocked };
    // Only sequential (non-always-unlocked) worlds gate the next world.
    if (!world.alwaysUnlocked) {
      unlocked = unlocked && world.lessons.every((l) => completed.has(l.id));
    }
    return state;
  });
  const flat = worlds.flatMap((world) =>
    world.lessons.map((lesson) => ({
      ...lesson,
      world,
      locked: typeof lesson.locked === 'boolean' ? lesson.locked : !world.unlocked,
    }))
  );
  return { worlds, flat, completed };
}

export function PlanetMap({ userData, onClose, onOpenGame, onNavigate, onUpdateUser, extraNodes = [] }) {
  const { worlds, flat, completed } = useMemo(
    () => buildWorlds(userData, extraNodes),
    [userData, extraNodes]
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

  return createPortal((
    <div
      className="alive-backdrop fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
      style={{ ...FONT, background: 'rgba(10,6,26,0.72)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Planet map"
      onClick={onClose}
    >
      <div
        className="alive-sheet zeno-card-in relative max-h-[92dvh] w-full max-w-md overflow-x-clip overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 min-[360px]:px-5"
        style={{
          background: 'linear-gradient(180deg,#241447,#17102E)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '32px 32px 0 0',
          color: '#FFFFFF',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xl font-black">Planet map</h3>
            <p className="mt-0.5 text-sm font-semibold" style={{ color: '#C9C2E0' }}>
              Lessons orbit in order. Finish a world to unlock the next.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close planet map"
            className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-95"
            style={{ ...GLASS, borderRadius: 999, color: '#FFFFFF' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Orbit */}
        <div className="alive-sparkles relative mx-auto my-2 aspect-square" style={{ width: 'min(320px, 88vw)' }}>
          <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '8%', '--y': '14%', '--d': '0s' }} />
          <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '90%', '--y': '20%', '--d': '0.7s' }} />
          <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '84%', '--y': '86%', '--d': '1.3s' }} />
          <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '12%', '--y': '82%', '--d': '1.9s' }} />
          {[82, 58].map((size) => (
            <div
              key={size}
              aria-hidden
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ width: `${size}%`, height: `${size}%`, border: '2px dashed rgba(255,255,255,0.22)' }}
            />
          ))}
          <div className="alive-ring-pulse zeno-float absolute left-1/2 top-1/2 w-[30%] max-w-[92px] -translate-x-1/2 -translate-y-1/2 rounded-full">
            <Planet size={92} />
          </div>
          {flat.map((lesson, i) => {
            const ring = i % 2 === 0 ? 41 : 29;
            const angle = (Math.floor(i / 2) / Math.ceil(flat.length / 2)) * Math.PI * 2 - Math.PI / 2 + (i % 2) * 0.18;
            const x = 50 + Math.cos(angle) * ring;
            const y = 50 + Math.sin(angle) * ring;
            const done = completed.has(lesson.id);
            const isCurrent = current && lesson.id === current.id && !done;
            const isSelected = selected && lesson.id === selected.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedId(lesson.id)}
                aria-label={`${lesson.title}${done ? ' (complete)' : lesson.locked ? ' (locked)' : ''}`}
                className={`${isCurrent ? 'alive-ring-pulse zeno-node-pulse ' : ''}alive-press absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition active:scale-95`}
                style={{
                  left: `${x}%`, top: `${y}%`, width: 46, height: 46, minWidth: 44, minHeight: 44,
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
                {!lesson.locked && <SparkleBurst count={5} />}
                {done ? (
                  <Star size={19} fill="#3B1530" />
                ) : lesson.locked ? (
                  <Lock size={16} style={{ color: '#9A92B8' }} />
                ) : (
                  <span className="text-sm font-black">{i + 1}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* World legend */}
        <div className="alive-stagger mb-4 flex flex-wrap justify-center gap-2">
          {worlds.map((world) => (
            <span
              key={world.id}
              className="flex max-w-full items-center gap-1.5 break-words rounded-full px-3 py-1.5 text-center text-[11px] font-extrabold"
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
          <div className="alive-stagger alive-lift min-w-0 p-4 min-[390px]:p-5" style={GLASS}>
            <p className="text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: selected.world.color }}>
              {selected.world.name}
            </p>
            <h4 className="mt-1 break-words text-lg font-black [overflow-wrap:anywhere]">{selected.title}</h4>
            <p className="mt-1 break-words text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]" style={{ color: '#C9C2E0' }}>
              {selected.desc}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-extrabold">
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
              className="alive-press alive-lift mt-4 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight transition active:scale-[0.98] disabled:opacity-40"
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

        {/* Every node, grouped by world — the orbit is the picture, this is the index */}
        <div className="alive-stagger mt-5 space-y-4">
          {worlds.map((world) => (
            <section key={world.id} aria-label={world.name}>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: world.color }}>
                <span className="h-2 w-2 rounded-full" style={{ background: world.color }} />
                {world.name}
                {!world.unlocked && <Lock size={11} />}
              </p>
              <div className="flex flex-wrap gap-2">
                {flat.filter((l) => l.world.id === world.id).map((lesson) => {
                  const done = completed.has(lesson.id);
                  const isSel = selected && lesson.id === selected.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setSelectedId(lesson.id)}
                      aria-pressed={isSel}
                      aria-label={`${lesson.title}${done ? ' (complete)' : lesson.locked ? ' (locked)' : ''}, ${lesson.mins} minutes, ${lesson.xp} XP`}
                      className="alive-press flex min-h-[44px] max-w-full items-center gap-1.5 break-words rounded-full px-3.5 py-2 text-left text-[13px] font-extrabold leading-tight transition active:scale-95"
                      style={{
                        background: isSel ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)',
                        border: `1px solid ${isSel ? '#FFFFFF' : done ? 'rgba(94,214,165,0.55)' : 'rgba(255,255,255,0.16)'}`,
                        color: lesson.locked ? '#9A92B8' : '#FFFFFF',
                      }}
                    >
                      {done ? <Check size={13} style={{ color: '#5ED6A5' }} /> : lesson.locked ? <Lock size={12} /> : null}
                      {lesson.title}
                      <span style={{ color: '#F6C453' }}>+{lesson.xp}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  ), document.body);
}

/* ── Journey path ─────────────────────────────────────────────────── */

export default function JourneyPath({ userData, days = 0, onOpenCheckIn, onOpenGame, onNavigate, onUpdateUser, extraNodes = [], onClaimChest }) {
  const [mapOpen, setMapOpen] = useState(false);
  const [dailyDoneLocal, setDailyDoneLocal] = useState(false);
  const [claimedLocal, setClaimedLocal] = useState(() => new Set());
  const [justClaimed, setJustClaimed] = useState(null);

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

  // Milestone chests: claim XP once per milestone, persisted in
  // userData.zenoChests (number[]) via onUpdateUser when available.
  const claimedChests = new Set([
    ...(Array.isArray(userData?.zenoChests) ? userData.zenoChests : []),
    ...claimedLocal,
  ]);
  const claimableChest = MILESTONES.find((m) => safeDays >= m && !claimedChests.has(m));
  const claimChest = () => {
    if (!claimableChest) return;
    const xpAward = chestXP(claimableChest);
    setClaimedLocal((prev) => new Set(prev).add(claimableChest));
    setJustClaimed({ milestone: claimableChest, xp: xpAward });
    awardXP(xpAward, `${claimableChest}-day chest`);
    onUpdateUser?.({ zenoChests: [...claimedChests, claimableChest] });
    onClaimChest?.(claimableChest, xpAward);
  };

  const { flat: lessonFlat, completed: lessonsDone } = buildWorlds(userData, extraNodes);
  const todaysLesson =
    lessonFlat.find((l) => !l.locked && !lessonsDone.has(l.id)) || lessonFlat[0];
  const startTodaysLesson = () => {
    if (!todaysLesson) return;
    if (!lessonsDone.has(todaysLesson.id)) {
      onUpdateUser?.({ zenoLessons: [...lessonsDone, todaysLesson.id] });
      awardXP(todaysLesson.xp, todaysLesson.title);
    }
    if (todaysLesson.game) onOpenGame?.(todaysLesson.game);
    else if (todaysLesson.tab) onNavigate?.(todaysLesson.tab, todaysLesson.target);
  };

  const completeDaily = () => {
    if (dailyDone) return;
    setDailyDoneLocal(true);
    awardXP(20, 'Daily action');
    onUpdateUser?.({ zenoDailyDone: today });
  };

  return (
    <section className="alive-stagger" style={{ ...FONT, color: '#FFFFFF' }} aria-label="Your journey path">
      {/* Scene */}
      <div
        className="relative overflow-hidden px-3 pb-5 pt-5 min-[390px]:px-4"
        style={{
          background: 'linear-gradient(180deg, rgba(36,20,71,0.65), rgba(23,16,46,0.35))',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 32,
        }}
      >
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[0.22em]" style={{ color: '#9A92B8' }}>
              Your journey
            </p>
            <h3 className="mt-1 text-xl font-black leading-tight">
              Day {safeDays} in orbit
            </h3>
          </div>
          {level && (
            <span
              className="alive-count-pop max-w-full shrink-0 break-words rounded-full px-3 py-1.5 text-center text-xs font-black"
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
              className="alive-dash-march"
              d="M 238 58 C 120 96, 84 128, 92 178 C 100 228, 228 238, 238 288 C 246 330, 150 356, 160 402"
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="3.5"
              strokeDasharray="1 13"
              strokeLinecap="round"
            />
          </svg>

          {/* UFO occasionally drifting across the scene */}
          <div aria-hidden="true" className="alive-ufo-drift pointer-events-none absolute w-14 opacity-90 min-[430px]:w-16" style={{ left: '6%', top: 18, animationDuration: '16s' }}>
            <UFO size={64} />
          </div>

          {/* Treasure chest — next milestone */}
          <div className="absolute flex flex-col items-center" style={{ right: 0, top: 6, width: 'clamp(112px, 44%, 132px)' }}>
            <div className={`${claimableChest ? 'alive-chest-wiggle ' : ''}${claimableChest || justClaimed ? 'zeno-coin' : 'zeno-float'} w-[64px] max-w-full min-[430px]:w-[76px]`} style={{ position: 'relative', overflow: 'visible' }}>
              {(claimableChest || justClaimed) && <SparkleBurst count={8} />}
              <Chest size={76} locked={!claimableChest && !justClaimed && !chestOpen} />
              {justClaimed && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center gap-3">
                  {['#F6C453', '#EE93A8', '#67D7E8', '#5ED6A5'].map((c, i) => (
                    <span key={c} className="zeno-confetti inline-block h-2 w-2 rounded-full" style={{ background: c, animationDelay: `${i * 0.12}s` }} />
                  ))}
                </span>
              )}
            </div>
            <div
              className="mt-1 w-full min-w-0 break-words rounded-3xl px-2.5 py-2 text-center min-[430px]:px-3"
              style={{ background: 'rgba(23,16,46,0.72)', border: '1px solid rgba(246,196,83,0.4)' }}
            >
              {justClaimed ? (
                <div role="status">
                  <p className="alive-count-pop zeno-pop text-xs font-black" style={{ color: '#F6C453' }}>
                    {justClaimed.milestone}-day chest opened!
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold" style={{ color: '#C9C2E0' }}>
                    +{justClaimed.xp} XP banked. Legend behaviour.
                  </p>
                </div>
              ) : claimableChest ? (
                <div>
                  <p className="text-xs font-black" style={{ color: '#F6C453' }}>
                    {claimableChest}-day chest unlocked!
                  </p>
                  <button
                    type="button"
                    onClick={claimChest}
                    aria-label={`Open your ${claimableChest} day milestone chest and claim ${chestXP(claimableChest)} XP`}
                    className="alive-press alive-ring-pulse zeno-node-pulse mt-1.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 break-words rounded-full px-2 py-2 text-center text-xs font-black leading-tight transition active:scale-95"
                    style={{ background: 'linear-gradient(135deg,#FFE9A8,#F6C453)', color: '#3B2A05' }}
                  >
                    Open chest · +{chestXP(claimableChest)} XP
                  </button>
                </div>
              ) : chestOpen ? (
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
                      className="alive-progress-fill h-full rounded-full"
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
            className="alive-press absolute flex min-h-[44px] flex-col items-center transition active:scale-95"
            style={{ left: 0, top: 128, width: 'clamp(104px, 42%, 132px)', overflow: 'visible' }}
            aria-label="Open planet map"
          >
            <span className="alive-ring-pulse alive-sparkles zeno-node-pulse relative flex aspect-square w-full max-w-[104px] items-center justify-center rounded-full">
              <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '6%', '--y': '10%', '--d': '0.2s' }} />
              <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '92%', '--y': '78%', '--d': '1.1s' }} />
              <span className="block w-[92%] max-w-[96px]"><Planet size={96} /></span>
            </span>
            <span
              className="mt-1 flex max-w-full items-center justify-center gap-1.5 break-words rounded-full px-2.5 py-1.5 text-center text-[11px] font-black leading-tight min-[430px]:px-3 min-[430px]:text-xs"
              style={{ background: 'rgba(103,215,232,0.18)', border: '1px solid rgba(103,215,232,0.5)', color: '#FFFFFF' }}
            >
              <MapIcon size={13} style={{ color: '#67D7E8' }} /> Planet map
            </span>
          </button>

          {/* Astronaut drifting beside the path */}
          <div aria-hidden className="zeno-bob absolute w-16 min-[430px]:w-[86px]" style={{ left: '41%', top: 196 }}>
            <Astronaut size={86} />
          </div>
          <div aria-hidden className="zeno-float absolute w-8 min-[430px]:w-10" style={{ right: '4%', top: 196, animationDelay: '0.8s' }}>
            <StarMascot size={40} />
          </div>

          {/* Rocket — daily check-in */}
          <button
            type="button"
            onClick={onOpenCheckIn}
            className="alive-press absolute flex min-h-[44px] flex-col items-center transition active:scale-95"
            style={{ right: 0, top: 252, width: 'clamp(104px, 42%, 124px)' }}
            aria-label="Open daily check-in"
          >
            <span className="alive-face-bounce zeno-float block w-[64px] max-w-full min-[430px]:w-[78px]">
              <Rocket size={78} />
            </span>
            <span
              className="mt-1 flex max-w-full items-center justify-center gap-1.5 break-words rounded-full px-2.5 py-1.5 text-center text-[11px] font-black leading-tight min-[430px]:px-3 min-[430px]:text-xs"
              style={{ background: 'rgba(242,169,184,0.18)', border: '1px solid rgba(242,169,184,0.5)', color: '#FFFFFF' }}
            >
              <CalendarCheck size={13} style={{ color: '#F2A9B8' }} /> Check in
            </span>
          </button>

          {/* Today's lesson card */}
          <div
            className="alive-lift zeno-card-in absolute inset-x-0 min-w-0 p-3.5 min-[430px]:inset-x-1 min-[430px]:p-4"
            style={{ ...GLASS, bottom: 0, background: 'rgba(36,20,71,0.78)', backdropFilter: 'blur(8px)' }}
          >
            <div className="flex items-center gap-2.5 min-[430px]:gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-3xl min-[430px]:h-14 min-[430px]:w-14"
                style={{ background: 'rgba(242,169,184,0.16)', border: '1px solid rgba(242,169,184,0.45)' }}
              >
                <span className="block w-[36px] max-w-full min-[430px]:w-[42px]"><Planet size={42} /></span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-[15px] font-black leading-tight [overflow-wrap:anywhere] min-[430px]:text-base">{todaysLesson?.title || 'Breath of Space'}</p>
                <p className="mt-0.5 break-words text-xs font-bold leading-snug" style={{ color: '#C9C2E0' }}>
                  {todaysLesson?.world?.name || 'World 1'} · {todaysLesson?.mins ?? 3} min ·{' '}
                  <span style={{ color: '#F6C453' }}>+{todaysLesson?.xp ?? 20} XP</span>
                </p>
              </div>
              <button
                type="button"
                onClick={startTodaysLesson}
                className="alive-press flex min-h-[48px] shrink-0 items-center gap-1.5 px-4 py-2 text-sm font-extrabold transition active:scale-95 min-[430px]:px-5"
                style={CTA}
              >
                <Play size={16} /> Start
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Daily action */}
      <div className="alive-lift mt-4 min-w-0 p-4 min-[390px]:p-5" style={GLASS}>
        <div className="flex items-start gap-3">
          <div className="zeno-float w-11 shrink-0 min-[390px]:w-[52px]">
            <StarMascot size={52} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: '#F5C542' }}>
              Today&apos;s small mission
            </p>
            <p className="mt-1 break-words text-base font-extrabold leading-snug">{action}</p>
            <p className="mt-1 text-xs font-bold" style={{ color: '#9A92B8' }}>
              Small orbits, big signal. <span style={{ color: '#F6C453' }}>+20 XP</span>
            </p>
          </div>
        </div>
        {dailyDone ? (
          <div
            className="alive-count-pop zeno-pop mt-4 flex min-h-[56px] w-full items-center justify-center gap-2 break-words px-4 py-3 text-center text-base font-extrabold leading-tight"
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
            className="alive-press alive-lift mt-4 flex min-h-[56px] w-full items-center justify-center gap-2 px-4 py-3 text-base font-extrabold transition active:scale-[0.98]"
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
          extraNodes={extraNodes}
        />
      )}
    </section>
  );
}
