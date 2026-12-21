import React, { useState, useEffect } from 'react';
import { Heart, Zap, MapPin, TrendingUp, Star, ChevronRight, ChevronDown, Sun, Moon, Settings, BookOpen, LifeBuoy, Sparkles } from 'lucide-react';
import JourneyPath from '../components/zeno/JourneyPath';
import CheckIn from '../components/zeno/CheckIn';
import SupportMenu from '../components/zeno/SupportMenu';
import Games from '../components/zeno/Games';
import { levelForXP } from '../lib/zeno';
import JournalSection, { JOURNAL_PROMPTS, getDailyJournalPromptIndex } from '../components/JournalSection';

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
  { id: 1, emoji: '😰', label: 'Struggling', color: '#ef4444' },
  { id: 2, emoji: '😔', label: 'Low',       color: '#f97316' },
  { id: 3, emoji: '😐', label: 'Okay',      color: '#eab308' },
  { id: 4, emoji: '🙂', label: 'Good',      color: '#22c55e' },
  { id: 5, emoji: '😊', label: 'Great',     color: '#10b981' },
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
  const MOOD_COLORS = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];

  return (
    <svg width="100%" viewBox="0 0 245 68" preserveAspectRatio="xMidYMid meet">
      {days.map((day, i) => {
        const entry = moodLog?.find(m => new Date(m.date).toDateString() === day.toDateString());
        const mood = entry?.mood || 0;
        const barH = mood ? Math.max(8, (mood / 5) * 44) : 4;
        const color = mood ? MOOD_COLORS[mood] : '#1f2937';
        return (
          <g key={i}>
            <rect x={i * 35 + 2} y={52 - barH} width={28} height={barH} rx={4} fill={color} opacity={mood ? 1 : 0.4} />
            <text x={i * 35 + 16} y={66} textAnchor="middle" fill="#6b7280" fontSize={9}>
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

// Habit completion this week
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
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-gray-400 text-sm">
            <GreetingIcon className="w-4 h-4" />
            <span>{greeting}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{userData.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold text-white" style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(246,196,83,.5)' }} aria-label={`${userData.zenoXP || 0} XP, level ${lvl.level}`}>
            <Star className="w-3.5 h-3.5" style={{ color: '#F6C453' }} fill="#F6C453" /> {userData.zenoXP || 0} XP · Lv {lvl.level}
          </span>
          <button onClick={() => setShowSupport(true)} aria-label="Open support station"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg,#F5C542,#F2B33D)', color: '#3A2A0E', boxShadow: '0 4px 18px rgba(245,197,66,.4)' }}>
            <LifeBuoy className="w-4 h-4" /> Support
          </button>
          <button onClick={onOpenSettings} aria-label="Open headquarters settings"
            className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center hover:bg-gray-700 transition-all">
            <Settings className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* 15-second check-in banner */}
      <button onClick={() => setShowCheckIn(true)}
        className="zeno-shimmer w-full text-left rounded-3xl px-5 py-4 transition-all active:scale-[0.98]"
        style={{ background: 'linear-gradient(120deg,#F7C8C8,#F2A9B8,#F7C8C8)', color: '#3B1530', boxShadow: '0 10px 32px rgba(238,147,168,.35)' }}>
        <span className="flex items-center gap-2 font-extrabold text-base"><Sparkles className="w-5 h-5" /> {checkedInToday ? 'Check in again, traveler' : "Today's check-in"}</span>
        <span className="block text-sm font-semibold opacity-80 mt-0.5">{checkedInToday ? 'Notice the pull, name it, steer on.' : 'Fifteen seconds. How strong is the pull right now?'}</span>
      </button>

      {/* Journey scene: dotted path, planet, chest, daily action */}
      <JourneyPath userData={userData} days={elapsed.days} onOpenCheckIn={() => setShowCheckIn(true)}
        onOpenGame={(g) => setGame(g)} onNavigate={onNavigate} onUpdateUser={onUpdateUser} />

      {/* Main sobriety card */}
      <div className="bg-gradient-to-br from-emerald-900/60 to-emerald-800/30 rounded-2xl p-5 border border-emerald-700/40 glow-green">
        <p className="text-emerald-300 text-sm font-medium mb-1">Time Sober</p>
        <div className="flex items-baseline gap-3">
          <span className="text-6xl font-black text-white">{elapsed.days}</span>
          <span className="text-xl text-emerald-400 font-semibold">days</span>
        </div>
        <div className="flex gap-3 mt-1 flex-wrap items-center">
          <span className="text-gray-300 text-sm">{elapsed.hours}h {elapsed.minutes}m</span>
          <span className="text-gray-500 text-sm">•</span>
          <div className="flex flex-wrap gap-1.5">
            {(userData.substance || '').split(', ').filter(Boolean).map((sub, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700">
                {sub}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>{prevMilestone.label}</span>
            <span className="text-emerald-400 font-medium">{nextMilestone.label} in {nextMilestone.days - elapsed.days}d</span>
          </div>
          <div className="h-2 bg-gray-800/60 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${milestoneProgress}%` }} />
          </div>
          <p className="text-right text-xs text-gray-500 mt-1">{milestoneProgress}% to next milestone</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-emerald-700/40">
          <div>
            <p className="text-emerald-300/80 text-xs font-medium mb-1">Money Saved</p>
            <p className="text-2xl font-bold text-emerald-400">${parseFloat(moneySaved).toLocaleString()}</p>
            <p className="text-gray-400 text-xs mt-0.5">at ${userData.dailyCost}/day</p>
          </div>
          <div>
            <p className="text-emerald-300/80 text-xs font-medium mb-1">Next Milestone</p>
            <p className="text-2xl font-bold text-blue-400">{nextMilestone.days - elapsed.days}</p>
            <p className="text-gray-400 text-xs mt-0.5">days to {nextMilestone.label}</p>
          </div>
        </div>
      </div>

      {/* Daily affirmation */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <div className="flex items-center gap-2 mb-2">
          <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
          <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">Today's Affirmation</p>
        </div>
        <p className="text-white text-sm leading-relaxed italic">"{affirmation}"</p>
      </div>

      {/* Journal — visible prompt with inline editor */}
      <div className="bg-purple-900/30 border border-purple-700/40 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-purple-400" />
          <p className="text-white text-sm font-semibold">Journal</p>
          {journalOpen && (
            <button
              onClick={() => setJournalOpen(false)}
              aria-expanded={journalOpen}
              className="ml-auto flex items-center gap-1 bg-gray-800 hover:bg-gray-700 text-gray-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
            >
              Close <ChevronDown className="w-3.5 h-3.5 rotate-180" />
            </button>
          )}
        </div>
        {!journalOpen && (
          <>
            <p className="text-gray-400 text-xs leading-relaxed">Today's prompt — just a suggestion. Or write about anything on your mind.</p>
            <p className="text-purple-300 text-sm italic">{JOURNAL_PROMPTS[journalPromptIndex]}</p>
            <button
              onClick={() => setJournalOpen(true)}
              aria-expanded={journalOpen}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4" /> {hasTodayJournalEntry ? "Open today's entry" : "Write today's entry"}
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
      </div>

      {/* Mood check-in */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <p className="text-white text-sm font-semibold mb-3">How are you feeling today?</p>
        <input
          type="date"
          value={moodDate}
          max={new Date().toISOString().slice(0, 10)}
          onChange={e => setMoodDate(e.target.value)}
          aria-label="Check-in date"
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 mb-3"
        />
        <div className="flex justify-between">
          {MOODS.map(m => (
            <button
              key={m.id}
              onClick={() => saveMood(m.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                todayMood === m.id ? 'scale-110' : 'hover:bg-gray-800 active:scale-95'
              }`}
              style={todayMood === m.id ? { backgroundColor: m.color + '22' } : {}}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-gray-400 text-xs">{m.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-3 text-xs text-gray-400">
            <span className="w-24 flex-shrink-0">Energy: {energy}/10</span>
            <input type="range" min="1" max="10" value={energy} onChange={e => setEnergy(Number(e.target.value))} aria-label="Energy level" className="flex-1 accent-emerald-500" />
          </label>
          <label className="flex items-center gap-3 text-xs text-gray-400">
            <span className="w-24 flex-shrink-0">Sleep quality: {sleep}/10</span>
            <input type="range" min="1" max="10" value={sleep} onChange={e => setSleep(Number(e.target.value))} aria-label="Sleep quality" className="flex-1 accent-emerald-500" />
          </label>
          {moodSaved && (
            <button onClick={() => saveMood(todayMood)} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium py-2 rounded-xl transition-all">
              Save energy &amp; sleep for this check-in
            </button>
          )}
        </div>
        {moodSaved && <p className="text-emerald-400 text-xs text-center mt-2">Mood logged — tap another mood to change it</p>}
        {moodHistory.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-800 space-y-1">
            <p className="text-gray-500 text-xs font-medium">Recent check-ins</p>
            {moodHistory.map((entry, i) => {
              const mood = MOODS.find(m => m.id === entry.mood);
              return (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">{new Date(entry.date).toLocaleDateString()}</span>
                  <span className="text-gray-300">{mood ? `${mood.emoji} ${mood.label}` : entry.mood}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Analytics */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 space-y-3">
        <p className="text-white text-sm font-semibold">7-Day Mood Trend</p>
        <MoodChart moodLog={userData.moodLog} />
        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-gray-800">
          <div>
            <p className="text-gray-500 text-xs">Avg mood this week</p>
            <p className="text-white font-bold text-lg">{avg ? `${avg}/5` : '—'}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">Habit completion</p>
            <p className="text-white font-bold text-lg">{habitRate}%</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="space-y-2">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wide px-1">Quick Actions</p>
        {[
          { tab: 'tools', section: 'craving', bg: 'bg-red-900/30', border: 'border-red-700/40', hoverBg: 'hover:bg-red-900/50', iconBg: 'bg-red-500/20', iconColor: 'text-red-400', Icon: Zap, title: "I'm Having a Craving", sub: 'Get immediate support' },
          { tab: 'resources', section: 'meetings', bg: 'bg-blue-900/30', border: 'border-blue-700/40', hoverBg: 'hover:bg-blue-900/50', iconBg: 'bg-blue-500/20', iconColor: 'text-blue-400', Icon: MapPin, title: 'Find Support Near Me', sub: 'Meetings, counselors, facilities' },
          { tab: 'tracker', bg: 'bg-purple-900/30', border: 'border-purple-700/40', hoverBg: 'hover:bg-purple-900/50', iconBg: 'bg-purple-500/20', iconColor: 'text-purple-400', Icon: TrendingUp, title: 'View My Progress', sub: 'Milestones, habits, journal' },
        ].map(({ tab, section, bg, border, hoverBg, iconBg, iconColor, Icon, title, sub }) => (
          <button
            key={tab}
            onClick={() => onNavigate(tab, section)}
            className={`w-full flex items-center justify-between ${bg} border ${border} rounded-xl px-4 py-3.5 ${hoverBg} transition-all active:scale-[0.98]`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full ${iconBg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
              <div className="text-left">
                <p className="text-white text-sm font-semibold">{title}</p>
                <p className="text-gray-400 text-xs">{sub}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-500" />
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
