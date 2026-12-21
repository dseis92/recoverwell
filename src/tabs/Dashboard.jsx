import React, { useState, useEffect } from 'react';
import { Zap, MapPin, TrendingUp, Star, ChevronRight, ChevronDown, Sun, Moon, Settings, BookOpen, LifeBuoy, Sparkles } from 'lucide-react';
import JourneyPath from '../components/zeno/JourneyPath';
import CheckIn from '../components/zeno/CheckIn';
import SupportMenu from '../components/zeno/SupportMenu';
import Games from '../components/zeno/Games';
import { levelForXP } from '../lib/zeno';
import { parseSubstances } from '../lib/substances';
import JournalSection, { JOURNAL_PROMPTS, getDailyJournalPromptIndex } from '../components/JournalSection';
import { Astronaut, Planet, StarMascot } from '../components/zeno/Art';
import { CountUp, SparkleBurst } from '../components/zeno/Alive';

const AFFIRMATIONS = [
  "Every day sober is a victory worth celebrating.",
  "You are stronger than your cravings.",
  "Recovery is not a race. Be gentle with yourself.",
  "One day at a time. That's all you need.",
  "Your best days are still ahead of you.",
  "Healing is not linear, but you are always moving forward.",
  "The courage it takes to face each day sober is extraordinary.",
  "You didn't come this far to only come this far.",
  "Each moment of sobriety is a gift you give yourself.",
  "Progress, not perfection.",
  "You are rewriting your story every single day.",
  "Sobriety is the greatest adventure you'll ever embark on.",
  "The hardest battles are fought by the strongest warriors.",
  "You are not alone. Millions stand with you in recovery.",
  "Today is a new beginning.",
];

const MOODS = [
  { id: 1, emoji: '😰', label: 'Struggling', color: '#EE93A8' },
  { id: 2, emoji: '😔', label: 'Low',       color: '#F5B26B' },
  { id: 3, emoji: '😐', label: 'Okay',      color: '#F6C453' },
  { id: 4, emoji: '🙂', label: 'Good',      color: '#8FE3B0' },
  { id: 5, emoji: '😊', label: 'Great',     color: '#67D7E8' },
];

const MILESTONES = [
  { days: 1, label: '24 Hours' }, { days: 3, label: '3 Days' }, { days: 7, label: '1 Week' },
  { days: 14, label: '2 Weeks' }, { days: 30, label: '1 Month' }, { days: 60, label: '2 Months' },
  { days: 90, label: '3 Months' }, { days: 180, label: '6 Months' }, { days: 365, label: '1 Year' },
  { days: 730, label: '2 Years' }, { days: 1825, label: '5 Years' },
];

function getElapsed(sobrietyDate) {
  const diff = Math.max(0, Date.now() - new Date(sobrietyDate).getTime());
  const s = Math.floor(diff / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60) };
}
function getNextMilestone(days) { return MILESTONES.find(m => m.days > days) || MILESTONES[MILESTONES.length - 1]; }
function getPrevMilestone(days) { const p = MILESTONES.filter(m => m.days <= days); return p[p.length - 1] || { days: 0, label: 'Start' }; }
function getGreeting() { const h = new Date().getHours(); return h < 12 ? { text: 'Good morning', Icon: Sun } : h < 18 ? { text: 'Good afternoon', Icon: Sun } : { text: 'Good evening', Icon: Moon }; }

// 7-day SVG mood chart
function MoodChart({ moodLog }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d;
  });
  const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const MOOD_COLORS = ['', '#EE93A8', '#F5B26B', '#F6C453', '#8FE3B0', '#67D7E8'];

  return (
    <svg width="100%" className="block h-auto w-full max-w-full" viewBox="0 0 245 68" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mood over the last seven days">
      {days.map((day, i) => {
        const entry = moodLog?.find(m => new Date(m.date).toDateString() === day.toDateString());
        const mood = entry?.mood || 0;
        const barH = mood ? Math.max(8, (mood / 5) * 44) : 4;
        const color = mood ? MOOD_COLORS[mood] : 'rgba(255,255,255,0.14)';
        return (
          <g key={i}>
            <rect x={i * 35 + 2} y={52 - barH} width={28} height={barH} rx={7} fill={color} opacity={mood ? 1 : 0.4} className="alive-seg-wave" style={{ '--d': `${i * 0.09}s` }} />
            <text x={i * 35 + 16} y={66} textAnchor="middle" fill="#A79BCB" fontSize={9}>
              {DAY_LABELS[day.getDay()]}
            </text>
            {mood > 0 && (
              <text x={i * 35 + 16} y={50 - barH} textAnchor="middle" fill={color} fontSize={8} fontWeight="bold">
                {mood}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// Quest completion this week
function weeklyHabitRate(habits, habitLog) {
  if (!habits?.length) return 0;
  let total = 0, done = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toDateString();
    total += habits.length;
    done += (habitLog?.[key] || []).length;
  }
  return total ? Math.round((done / total) * 100) : 0;
}

function avgMood(moodLog) {
  if (!moodLog?.length) return null;
  const week = moodLog.filter(m => Date.now() - new Date(m.date).getTime() < 7 * 86400000);
  if (!week.length) return null;
  return (week.reduce((s, m) => s + m.mood, 0) / week.length).toFixed(1);
}

// Milestones as planets on an orbit line (log scale so early wins show).
function MilestoneOrbit({ days }) {
  const pos = (d) => 4 + (Math.log10(d + 1) / Math.log10(1826)) * 92;
  const next = MILESTONES.find(m => m.days > days);
  return (
    <div className="relative mt-5 mb-1" role="img"
      aria-label={next ? `${days} days in orbit. Next milestone ${next.label} in ${next.days - days} days.` : `${days} days in orbit. Every milestone reached.`}>
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/20" aria-hidden="true" />
      <div className="relative flex h-9 items-center">
        {MILESTONES.map((m, i) => {
          const earned = days >= m.days;
          const isNext = next && m.days === next.days;
          return (
            <span key={m.days} title={`${m.label}${earned ? ' — reached' : ''}`}
              className={`alive-orbit-dot absolute -translate-x-1/2 rounded-full ${isNext ? 'alive-ring-pulse zeno-node-pulse' : ''}`}
              style={{
                '--d': `${i * 0.14}s`,
                left: `${pos(m.days)}%`,
                width: earned || isNext ? 14 : 9, height: earned || isNext ? 14 : 9,
                background: earned ? '#67D7E8' : isNext ? '#F6C453' : 'rgba(255,255,255,0.25)',
                border: '2px solid rgba(255,255,255,0.55)',
                boxShadow: earned ? '0 0 12px rgba(103,215,232,0.7)' : 'none',
              }} />
          );
        })}
      </div>
      <div className="flex justify-between gap-1 text-[10px] font-bold text-[#A79BCB]" aria-hidden="true">
        <span>Launch</span><span>1 wk</span><span>1 mo</span><span>3 mo</span><span>1 yr</span><span>5 yr</span>
      </div>
    </div>
  );
}

export default function Dashboard({ userData, onNavigate, onUpdateUser, onOpenSettings }) {
  const [elapsed, setElapsed] = useState(getElapsed(userData.sobrietyDate));
  const [todayMood, setTodayMood] = useState(null);
  const [moodSaved, setMoodSaved] = useState(false);
  const [moodDate, setMoodDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [energy, setEnergy] = useState(5);
  const [sleep, setSleep] = useState(5);
  const [journalOpen, setJournalOpen] = useState(false);
  const [journalPromptIndex, setJournalPromptIndex] = useState(getDailyJournalPromptIndex);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [game, setGame] = useState(null);
  const lvl = levelForXP(userData.zenoXP || 0);
  const checkedInToday = (userData.zenoCheckIns || []).some(c => new Date(c.date).toDateString() === new Date().toDateString());

  const affirmation = AFFIRMATIONS[new Date().getDate() % AFFIRMATIONS.length];
  const { text: greeting, Icon: GreetingIcon } = getGreeting();
  const moneySaved = (elapsed.days * parseFloat(userData.dailyCost || 0)).toFixed(2);
  const nextMilestone = getNextMilestone(elapsed.days);
  const prevMilestone = getPrevMilestone(elapsed.days);
  const milestoneProgress = nextMilestone.days === prevMilestone.days ? 100
    : Math.round(((elapsed.days - prevMilestone.days) / (nextMilestone.days - prevMilestone.days)) * 100);
  const habitRate = weeklyHabitRate(userData.habits, userData.habitLog);
  const avg = avgMood(userData.moodLog);

  useEffect(() => {
    const id = setInterval(() => setElapsed(getElapsed(userData.sobrietyDate)), 1000);
    return () => clearInterval(id);
  }, [userData.sobrietyDate]);

  useEffect(() => {
    const selected = new Date(moodDate + 'T12:00:00').toDateString();
    const entry = userData.moodLog?.find(m => new Date(m.date).toDateString() === selected);
    if (entry) { setTodayMood(entry.mood); setMoodSaved(true); if (entry.energy) setEnergy(entry.energy); if (entry.sleep) setSleep(entry.sleep); }
    else { setTodayMood(null); setMoodSaved(false); }
  }, [userData.moodLog, moodDate]);

  const saveMood = (mood) => {
    setTodayMood(mood); setMoodSaved(true);
    const selected = new Date(moodDate + 'T12:00:00').toDateString();
    const moodLog = (userData.moodLog || []).filter(m => new Date(m.date).toDateString() !== selected);
    moodLog.push({ date: new Date(moodDate + 'T12:00:00').toISOString(), mood, energy, sleep });
    moodLog.sort((a, b) => new Date(a.date) - new Date(b.date));
    onUpdateUser({ moodLog });
  };
  const moodHistory = [...(userData.moodLog || [])].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 7);
  const hasTodayJournalEntry = (userData.journalEntries || []).some(e => new Date(e.date).toDateString() === new Date().toDateString());

  return (
    <div className="alive-stagger px-4 pt-6 pb-4 space-y-4 fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-40">
          <div className="flex items-center gap-1.5 text-[#C9C2E0] text-sm">
            <GreetingIcon className="w-4 h-4" />
            <span>{greeting}</span>
          </div>
          <h1 className="break-words text-xl font-black text-white min-[360px]:text-2xl">{userData.name}</h1>
          <p className="break-words text-[#A79BCB] text-xs font-bold">Mission control · day {elapsed.days} in orbit</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <span className="alive-count-pop flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-center text-xs font-extrabold text-white" style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(246,196,83,.5)' }} aria-label={`${userData.zenoXP || 0} XP, level ${lvl.level}`}>
            <Star className="w-3.5 h-3.5" style={{ color: '#F6C453' }} fill="#F6C453" /> <CountUp value={userData.zenoXP || 0} /> XP · Lv {lvl.level}
          </span>
          <button onClick={() => setShowSupport(true)} aria-label="Open support station"
            className="alive-press alive-lift flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg,#F5C542,#F2B33D)', color: '#3A2A0E', boxShadow: '0 4px 18px rgba(245,197,66,.4)' }}>
            <LifeBuoy className="w-4 h-4" /> Support
          </button>
          <button onClick={onOpenSettings} aria-label="Open headquarters settings"
            className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 hover:bg-white/20 transition-all">
            <Settings className="w-5 h-5 text-[#C9C2E0]" />
          </button>
        </div>
      </div>

      {/* 15-second check-in banner */}
      <button onClick={() => setShowCheckIn(true)}
        className="alive-press alive-lift zeno-shimmer w-full text-left rounded-3xl px-5 py-4 transition-all active:scale-[0.98]"
        style={{ background: 'linear-gradient(120deg,#F7C8C8,#F2A9B8,#F7C8C8)', color: '#3B1530', boxShadow: '0 10px 32px rgba(238,147,168,.35)' }}>
        <span className="flex flex-wrap items-center gap-2 break-words font-extrabold text-base"><Sparkles className="h-5 w-5 shrink-0" /> {checkedInToday ? 'Check in again, traveler' : "Today's check-in"}</span>
        <span className="block text-sm font-semibold opacity-80 mt-0.5">{checkedInToday ? 'Notice the pull, name it, steer on.' : 'Fifteen seconds. How strong is the pull right now?'}</span>
      </button>

      {/* Journey scene: dotted path, planet, chest, daily action */}
      <JourneyPath userData={userData} days={elapsed.days} onOpenCheckIn={() => setShowCheckIn(true)}
        onOpenGame={(g) => setGame(g)} onNavigate={onNavigate} onUpdateUser={onUpdateUser} />

      {/* Main sobriety card */}
      <section aria-label="Time sober" className="alive-sparkles alive-lift zeno-card-in relative overflow-hidden bg-white/[0.08] backdrop-blur rounded-[32px] p-5 border border-white/15 glow-green">
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '10%', '--y': '12%', '--d': '0s' }} />
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '88%', '--y': '64%', '--d': '0.9s' }} />
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '62%', '--y': '8%', '--d': '1.6s' }} />
        <div aria-hidden="true" className="alive-planet-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" style={{ background: 'linear-gradient(105deg, transparent, rgba(255,255,255,0.14), transparent)' }} />
        <div className="pointer-events-none absolute -right-4 -top-4 opacity-90" aria-hidden="true">
          <Planet size={104} color="#67D7E8" className="zeno-float h-auto w-[84px] max-w-full min-[390px]:w-[104px]" />
        </div>
        <p className="relative text-[#F7C8C8] text-xs font-black uppercase tracking-[0.18em] mb-1">Time in orbit · sober</p>
        <div className="relative flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="alive-count-pop break-words text-5xl font-black text-white min-[390px]:text-6xl" aria-label={`${elapsed.days} days sober`}><CountUp value={elapsed.days} /></span>
          <span className="text-xl text-[#F2A9B8] font-extrabold">days</span>
        </div>
        <div className="flex gap-3 mt-1 flex-wrap items-center">
          <span className="text-[#E3DEF5] text-sm">{elapsed.hours}h {elapsed.minutes}m</span>
          <span className="text-[#A79BCB] text-sm">•</span>
          <div className="flex flex-wrap gap-1.5">
            {parseSubstances(userData.substance).map((sub) => (
              <span key={sub} className="alive-count-pop max-w-full break-words rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-xs text-[#E3DEF5]">
                {sub}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-1 flex justify-between gap-3 text-xs text-[#C9C2E0]">
            <span className="min-w-0 break-words">{prevMilestone.label}</span>
            <span className="min-w-0 break-words text-right font-medium text-[#F2A9B8]">{nextMilestone.label} in {nextMilestone.days - elapsed.days}d</span>
          </div>
          <div className="h-2.5 bg-white/10 rounded-full overflow-hidden" role="progressbar" aria-valuenow={milestoneProgress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${nextMilestone.label}`}>
            <div className="alive-progress-fill h-full rounded-full transition-all duration-1000" style={{ width: `${milestoneProgress}%`, background: 'linear-gradient(90deg,#67D7E8,#F2A9B8,#F6C453)' }} />
          </div>
          <p className="text-right text-xs text-[#A79BCB] mt-1">{milestoneProgress}% of the way to {nextMilestone.label}</p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/15 pt-4 min-[360px]:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[#F7C8C8] text-xs font-medium mb-1">Fuel saved · money kept</p>
            <p className="break-words text-xl font-bold text-[#F2A9B8] [overflow-wrap:anywhere] min-[390px]:text-2xl"><CountUp value={parseFloat(moneySaved)} format={(v) => `$${Math.round(v).toLocaleString()}`} /></p>
            <p className="text-[#C9C2E0] text-xs mt-0.5">at ${userData.dailyCost}/day</p>
          </div>
          <div className="min-w-0">
            <p className="text-[#F7C8C8] text-xs font-medium mb-1">Next planet</p>
            <p className="break-words text-xl font-bold text-[#67D7E8] min-[390px]:text-2xl"><CountUp value={nextMilestone.days - elapsed.days} /></p>
            <p className="text-[#C9C2E0] text-xs mt-0.5">days to {nextMilestone.label} milestone</p>
          </div>
        </div>
        <MilestoneOrbit days={elapsed.days} />
      </section>

      {/* Daily affirmation */}
      <section aria-label="Today's affirmation" className="alive-sparkles alive-lift zeno-card-in relative overflow-hidden rounded-[28px] p-5 border border-white/15"
        style={{ background: 'linear-gradient(135deg, rgba(242,169,184,0.22), rgba(103,215,232,0.14))' }}>
        <div className="flex items-start gap-3">
          <StarMascot size={58} className="zeno-bob h-auto w-[48px] shrink-0 min-[390px]:w-[58px]" />
          <div className="min-w-0 flex-1">
            <p className="text-[#F7C8C8] text-xs font-black uppercase tracking-[0.18em] mb-1.5">Signal for today</p>
            <p key={affirmation} className="relative break-words text-white text-base font-bold leading-relaxed">
              <SparkleBurst count={5} />
              &quot;{affirmation.split(' ').map((w, i, arr) => (
                <React.Fragment key={i}><span className="alive-word" style={{ '--d': `${i * 0.07}s` }}>{w}</span>{i < arr.length - 1 ? ' ' : ''}</React.Fragment>
              ))}&quot;
            </p>
          </div>
        </div>
      </section>

      {/* Journal — visible prompt with inline editor */}
      <section aria-label="Captain's Log journal" className="alive-lift zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#B8A9E8]" />
          <p className="text-white text-sm font-extrabold">Captain's Log</p>
          {journalOpen && (
            <button
              onClick={() => setJournalOpen(false)}
              aria-expanded={journalOpen}
              className="alive-press ml-auto flex min-h-[44px] shrink-0 items-center gap-1 rounded-2xl bg-white/10 px-2.5 py-1.5 text-xs font-medium text-[#E3DEF5] transition-all hover:bg-white/20"
            >
              Close <ChevronDown className="w-3.5 h-3.5 rotate-180" />
            </button>
          )}
        </div>
        {!journalOpen && (
          <>
            <p className="text-[#C9C2E0] text-xs leading-relaxed">Today's transmission prompt — just a suggestion. Or log anything on your mind.</p>
            <p className="break-words text-[#D6CBF7] text-sm font-semibold italic">{JOURNAL_PROMPTS[journalPromptIndex]}</p>
            <button
              onClick={() => setJournalOpen(true)}
              aria-expanded={journalOpen}
              className="alive-press alive-lift w-full min-h-[48px] hover:brightness-110 py-2.5 rounded-[24px] font-extrabold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98]" style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
            >
              <BookOpen className="w-4 h-4" /> {hasTodayJournalEntry ? "Open today's log entry" : "Write today's log entry"}
            </button>
          </>
        )}
        <div className={journalOpen ? '' : 'hidden'}>
          <JournalSection
            userData={userData}
            onUpdateUser={onUpdateUser}
            promptIndex={journalPromptIndex}
            onPromptIndexChange={setJournalPromptIndex}
          />
        </div>
      </section>

      {/* Mood check-in */}
      <div className="alive-lift bg-white/[0.08] backdrop-blur rounded-[24px] p-4 border border-white/10">
        <p className="text-white text-sm font-extrabold mb-1">Crew check · how are you feeling today?</p>
        <p className="text-[#A79BCB] text-xs font-semibold mb-3">No wrong answer. Honest telemetry steers the ship.</p>
        <input
          type="date"
          value={moodDate}
          max={new Date().toISOString().slice(0, 10)}
          onChange={e => setMoodDate(e.target.value)}
          aria-label="Check-in date"
          className="mb-3 min-h-[48px] w-full min-w-0 rounded-[24px] border border-white/15 bg-white/10 px-3 py-2 text-base text-white focus:border-[#67D7E8] focus:outline-none"
        />
        <div className="grid grid-cols-5 gap-1 min-[390px]:gap-2">
          {MOODS.map(m => (
            <button
              key={m.id}
              onClick={() => saveMood(m.id)}
              aria-label={`Log mood: ${m.label}`}
              aria-pressed={todayMood === m.id}
              className={`alive-press flex min-h-[64px] min-w-0 flex-col items-center justify-center gap-1 rounded-[24px] p-1 transition-all min-[390px]:p-2 ${
                todayMood === m.id ? 'alive-face-bounce scale-110' : 'hover:bg-white/15 active:scale-95'
              }`}
              style={todayMood === m.id ? { backgroundColor: m.color + '22', boxShadow: `0 0 0 2px ${m.color}66, 0 0 18px ${m.color}55` } : {}}
            >
              <span className={`text-xl min-[390px]:text-2xl ${todayMood === m.id ? 'alive-face-bounce' : ''}`}>{m.emoji}</span>
              <span className="max-w-full break-words text-center text-[10px] leading-tight text-[#C9C2E0] min-[390px]:text-xs">{m.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          <label className="flex flex-col gap-1 text-xs text-[#C9C2E0] min-[390px]:flex-row min-[390px]:items-center min-[390px]:gap-3">
            <span className="shrink-0 min-[390px]:w-24">Energy: {energy}/10</span>
            <input type="range" min="1" max="10" value={energy} onChange={e => setEnergy(Number(e.target.value))} aria-label="Energy level" className="min-h-[44px] w-full min-w-0 flex-1 accent-[#F2A9B8]" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#C9C2E0] min-[390px]:flex-row min-[390px]:items-center min-[390px]:gap-3">
            <span className="shrink-0 min-[390px]:w-24">Sleep quality: {sleep}/10</span>
            <input type="range" min="1" max="10" value={sleep} onChange={e => setSleep(Number(e.target.value))} aria-label="Sleep quality" className="min-h-[44px] w-full min-w-0 flex-1 accent-[#F2A9B8]" />
          </label>
          {moodSaved && (
            <button onClick={() => saveMood(todayMood)} className="alive-press min-h-[44px] w-full rounded-[24px] bg-white/10 py-2 text-xs font-medium text-[#E3DEF5] transition-all hover:bg-white/20">
              Save energy &amp; sleep for this check-in
            </button>
          )}
        </div>
        {moodSaved && <p className="alive-count-pop text-[#8FE3B0] text-xs font-bold text-center mt-2" role="status">Telemetry logged — tap another mood to change it</p>}
        {moodHistory.length > 0 && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
            <p className="text-[#A79BCB] text-xs font-bold">Recent signals</p>
            {moodHistory.map((entry, i) => {
              const mood = MOODS.find(m => m.id === entry.mood);
              return (
                <div key={i} className="flex items-center justify-between gap-3 text-xs">
                  <span className="min-w-0 break-words text-[#C9C2E0]">{new Date(entry.date).toLocaleDateString()}</span>
                  <span className="min-w-0 break-words text-right text-[#E3DEF5]">{mood ? `${mood.emoji} ${mood.label}` : entry.mood}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Analytics */}
      <div className="alive-lift bg-white/[0.08] backdrop-blur rounded-[24px] p-4 border border-white/10 space-y-3">
        <p className="text-white text-sm font-extrabold">7-day signal trend</p>
        {(userData.moodLog || []).length === 0 ? (
          <div className="flex items-center gap-3 py-1">
            <Astronaut size={64} className="zeno-float h-auto w-[52px] shrink-0 min-[390px]:w-[64px]" />
            <p className="min-w-0 break-words text-[#C9C2E0] text-sm font-semibold leading-relaxed">No signals yet, traveler. Log a mood above and your first constellation appears here.</p>
          </div>
        ) : <MoodChart moodLog={userData.moodLog} />}
        <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-1">
          <div className="min-w-0">
            <p className="text-[#A79BCB] text-xs">Avg signal this week</p>
            <p className="text-white font-bold text-lg">{avg ? `${avg}/5` : '—'}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[#A79BCB] text-xs">Habit completion</p>
            <p className="text-white font-bold text-lg"><CountUp value={habitRate} format={(v) => `${Math.round(v)}%`} /></p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="alive-stagger space-y-2">
        <p className="text-[#C9C2E0] text-xs font-black uppercase tracking-[0.18em] px-1">Mission shortcuts</p>
        {[
          { tab: 'tools', section: 'craving', bg: 'bg-white/[0.08] backdrop-blur', border: 'border-white/15', hoverBg: 'hover:bg-white/15', iconBg: 'bg-[#F6C453]/20', iconColor: 'text-[#F6C453]', Icon: Zap, title: "I'm Having a Craving", sub: 'Ride the wave — support station, now' },
          { tab: 'resources', section: 'meetings', bg: 'bg-white/[0.08] backdrop-blur', border: 'border-white/15', hoverBg: 'hover:bg-white/15', iconBg: 'bg-[#67D7E8]/20', iconColor: 'text-[#67D7E8]', Icon: MapPin, title: 'Find a Support Station', sub: 'Meetings, counselors, facilities near you' },
          { tab: 'tracker', bg: 'bg-white/[0.08] backdrop-blur', border: 'border-white/15', hoverBg: 'hover:bg-white/15', iconBg: 'bg-[#F2A9B8]/20', iconColor: 'text-[#F2A9B8]', Icon: TrendingUp, title: 'View My Orbit Log', sub: 'Milestones, quests, Captain\'s Log' },
        ].map(({ tab, section, bg, border, hoverBg, iconBg, iconColor, Icon, title, sub }) => (
          <button
            key={tab}
            onClick={() => onNavigate(tab, section)}
            className={`alive-press alive-lift flex min-h-[64px] w-full items-center justify-between gap-3 text-left ${bg} border ${border} rounded-[24px] px-4 py-3.5 ${hoverBg} transition-all active:scale-[0.98]`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
              <div className="min-w-0 text-left">
                <p className="break-words text-white text-sm font-semibold">{title}</p>
                <p className="break-words text-[#C9C2E0] text-xs">{sub}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#A79BCB]" />
          </button>
        ))}
      </div>

      {showCheckIn && <CheckIn userData={userData} onUpdateUser={onUpdateUser} onClose={() => setShowCheckIn(false)}
        onNavigate={onNavigate} onOpenGame={(g) => { setShowCheckIn(false); setGame(g); }} />}
      {showSupport && <SupportMenu userData={userData} onUpdateUser={onUpdateUser} onClose={() => setShowSupport(false)} onNavigate={onNavigate}
        onOpenCheckIn={() => { setShowSupport(false); setShowCheckIn(true); }} />}
      {game && <Games initialGame={game} onClose={() => setGame(null)} onNavigate={onNavigate}
        onOpenChat={() => { setGame(null); onNavigate('community'); }} />}
    </div>
  );
}
