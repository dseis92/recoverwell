import React, { useMemo, useState } from 'react';
import { TrendingUp, Activity, Moon, Zap, Heart, AlertCircle, Sparkles, Star, Copy, Check, Share2 } from 'lucide-react';
import { Planet, RobotCompanion, StarMascot } from '../components/zeno/Art';

const MOOD_VALUES = {
  'Great': 5,
  'Good': 4,
  'Okay': 3,
  'Struggling': 2,
  'Crisis': 1,
};

const MOOD_COLORS = {
  'Great': '#67D7E8',
  'Good': '#8FE3B0',
  'Okay': '#F6C453',
  'Struggling': '#F5B26B',
  'Crisis': '#EE93A8',
};
const CHART = { mood: '#67D7E8', energy: '#F6C453', sleep: '#B8A9E8', craving: '#F2A9B8' };

// Mood check-ins are stored as numbers 1-5 (see Dashboard); older entries may be labels.
const MOOD_LABELS = { 1: 'Crisis', 2: 'Struggling', 3: 'Okay', 4: 'Good', 5: 'Great' };
const moodValue = (mood) => typeof mood === 'number' ? mood : (MOOD_VALUES[mood] || 3);
const moodLabel = (mood) => typeof mood === 'number' ? (MOOD_LABELS[mood] || 'Okay') : (mood || 'Okay');

function MiniLineChart({ data, height = 60, color = CHART.mood, label = 'Trend chart' }) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const width = 100;
  const padding = 4;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1 || 1)) * (width - padding * 2) + padding;
    const y = height - padding - ((val - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  const area = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;
  return (
    <svg width="100%" height={height} className="block max-w-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <polygon points={area} fill={color} opacity="0.16" />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {data.map((val, i) => {
        const x = (i / (data.length - 1 || 1)) * (width - padding * 2) + padding;
        const y = height - padding - ((val - min) / range) * (height - padding * 2);
        return <circle key={i} cx={x} cy={y} r="2.4" fill="#241447" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

function StatCard({ icon: Icon, label, value, sublabel, trend, color = '#10b981' }) {
  return (
    <div className="zeno-card-in min-w-0 rounded-[28px] border border-white/15 bg-white/[0.08] p-3 backdrop-blur min-[390px]:p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className={`w-9 h-9 rounded-[24px] flex items-center justify-center`} style={{ backgroundColor: color + '22' }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        {trend && (
          <div className={`flex shrink-0 items-center gap-1 text-xs font-medium ${trend > 0 ? 'text-[#8FE3B0]' : trend < 0 ? 'text-[#F5B26B]' : 'text-[#C9C2E0]'}`}>
            <TrendingUp className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="break-words text-xl font-black leading-tight text-white [overflow-wrap:anywhere] min-[390px]:text-2xl">{value}</p>
      <p className="mt-1 break-words text-[#C9C2E0] text-xs">{label}</p>
      {sublabel && <p className="mt-0.5 break-words text-[#A79BCB] text-xs">{sublabel}</p>}
    </div>
  );
}

const HEALING_SECTORS = [
  { from: 0, range: 'Days 0–3', title: 'Launch turbulence', body: 'The first orbits can feel rough as your body adjusts. Rest, fluids, food, and people you trust are the whole mission right now. Withdrawal can be medically risky — professional support matters most here.' },
  { from: 4, range: 'Days 4–14', title: 'Finding orbit', body: 'Many people notice appetite and sleep starting to steady, even if energy swings. Short walks and regular meals help the ship settle.' },
  { from: 15, range: 'Weeks 3–4', title: 'Signals clearing', body: 'Focus and mood often feel a little clearer in stretches. Cravings may still visit — each one you ride out is proof of skill, not failure.' },
  { from: 30, range: 'Months 2–3', title: 'New routines lock in', body: 'Habits you repeat now start to feel like autopilot in a good way. Many people report steadier sleep and more predictable energy.' },
  { from: 90, range: 'Months 4–6', title: 'Deeper space, steadier ship', body: 'Emotional regulation and concentration commonly keep improving. This is a great sector for rebuilding trust and bigger goals.' },
  { from: 180, range: 'Month 6+', title: 'Long-range cruising', body: 'Recovery becomes part of who you are, not just what you avoid. Keep the systems that got you here — crew, routine, and honest check-ins.' },
];

function daysSober(userData) {
  if (!userData?.sobrietyDate) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(userData.sobrietyDate).getTime()) / 86400000));
}

function HealingTimeline({ days }) {
  const current = HEALING_SECTORS.reduce((acc, sec, i) => (days >= sec.from ? i : acc), 0);
  return (
    <section aria-label="What heals over time" className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] p-4 mb-4">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-[#F6C453]" />
        <h3 className="min-w-0 break-words text-white font-extrabold text-sm">What heals over time</h3>
        <span className="ml-auto shrink-0 rounded-full bg-[#67D7E8]/15 border border-[#67D7E8]/40 px-2.5 py-1 text-[11px] font-extrabold text-[#67D7E8]">Day {days}</span>
      </div>
      <p className="text-[#A79BCB] text-xs font-semibold leading-relaxed mb-4">General wellness framing, not medical advice — every journey differs. Talk to a clinician about your own body and symptoms.</p>
      <ol className="relative space-y-4 border-l-2 border-dashed border-white/15 ml-2 pl-5">
        {HEALING_SECTORS.map((sec, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'ahead';
          return (
            <li key={sec.range} className={`relative min-w-0 ${state === 'ahead' ? 'opacity-55' : ''}`}>
              <span aria-hidden="true" className={`absolute -left-[27px] top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white/60 ${state === 'current' ? 'zeno-node-pulse' : ''}`}
                style={{ background: state === 'done' ? '#67D7E8' : state === 'current' ? '#F6C453' : 'rgba(255,255,255,0.25)' }} />
              <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: state === 'current' ? '#F6C453' : '#A79BCB' }}>
                {sec.range}{state === 'current' ? ' · you are here' : state === 'done' ? ' · flown through' : ''}
              </p>
              <p className="break-words text-white text-sm font-extrabold">{sec.title}</p>
              <p className="break-words text-[#C9C2E0] text-xs font-semibold leading-relaxed">{sec.body}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function WeeklySectorReport({ userData }) {
  const week = useMemo(() => {
    const since = Date.now() - 7 * 86400000;
    const moods = (userData.moodLog || []).filter(e => new Date(e.date).getTime() >= since);
    const cravings = (userData.cravingLog || []).filter(c => new Date(c.date).getTime() >= since);
    const journal = (userData.journalEntries || []).filter(e => new Date(e.date).getTime() >= since);
    let quests = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      quests += (userData.habitLog?.[d.toDateString()] || []).length;
    }
    return {
      checkIns: moods.length,
      avgMood: moods.length ? (moods.reduce((a, e) => a + moodValue(e.mood), 0) / moods.length).toFixed(1) : null,
      cravings: cravings.length,
      rodeOut: cravings.filter(c => c.outcome === 'rode-it-out').length,
      journal: journal.length,
      quests,
    };
  }, [userData]);
  const rows = [
    ['Check-in signals', week.checkIns],
    ['Average signal', week.avgMood ? `${week.avgMood}/5` : '—'],
    ['Cravings ridden out', `${week.rodeOut} of ${week.cravings}`],
    ["Captain's Log entries", week.journal],
    ['Quests completed', week.quests],
  ];
  return (
    <section aria-label="Weekly sector report" className="zeno-card-in rounded-[28px] border border-white/15 p-4 mb-4"
      style={{ background: 'linear-gradient(135deg, rgba(103,215,232,0.16), rgba(242,169,184,0.14))' }}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Star className="h-4 w-4 shrink-0 text-[#F6C453]" fill="#F6C453" />
        <h3 className="min-w-0 break-words text-white font-extrabold text-sm">Weekly sector report</h3>
        <span className="ml-auto shrink-0 text-[11px] font-extrabold text-[#A79BCB]">LAST 7 DAYS</span>
      </div>
      <dl className="space-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="min-w-0 break-words text-[#E3DEF5] text-sm font-semibold">{label}</dt>
            <dd className="shrink-0 break-words text-right text-white text-sm font-black">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[#C9C2E0] text-xs font-semibold leading-relaxed">
        {week.checkIns === 0
          ? 'A quiet sector is still a sector flown. One check-in today starts next week\'s report.'
          : 'Every signal logged makes the map clearer. Keep flying, traveler.'}
      </p>
    </section>
  );
}

const SHARE_MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730, 1825];
function ShareCard({ userData }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const days = daysSober(userData);
  const money = Math.round(days * parseFloat(userData.dailyCost || 0));
  const next = SHARE_MILESTONES.find(d => d > days);
  // Privacy-safe by design: no name, no substance — only what the card shows.
  const text = `✦ ${days} ${days === 1 ? 'day' : 'days'} in orbit and counting.${money > 0 ? ` $${money.toLocaleString()} kept for better things.` : ''}${next ? ` Next milestone: day ${next}.` : ''} One orbit at a time.`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true); setFailed(false);
      setTimeout(() => setCopied(false), 2400);
    } catch { setFailed(true); }
  };
  return (
    <section aria-label="Shareable progress card" className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Share2 className="w-4 h-4 text-[#F2A9B8]" />
        <h3 className="text-white font-extrabold text-sm">Share your orbit</h3>
      </div>
      <div className="relative overflow-hidden rounded-[24px] border border-white/15 p-4 min-[390px]:p-5"
        style={{ background: 'linear-gradient(140deg,#241447 0%,#3B2566 55%,#5B3A8E 100%)' }}>
        <div className="pointer-events-none absolute -right-3 -top-3" aria-hidden="true"><Planet size={96} color="#F6C453" className="zeno-float h-auto w-[76px] max-w-full min-[390px]:w-[96px]" /></div>
        <p className="relative break-words text-[11px] font-black uppercase tracking-[0.14em] text-[#F7C8C8] min-[390px]:tracking-[0.22em]">RecoverWell · mission progress</p>
        <p className="relative mt-2 break-words text-4xl font-black text-white [overflow-wrap:anywhere] min-[390px]:text-5xl">{days}<span className="block text-lg font-extrabold text-[#F2A9B8] min-[390px]:ml-2 min-[390px]:inline">{days === 1 ? 'day' : 'days'} in orbit</span></p>
        <p className="relative mt-2 break-words text-sm font-bold text-[#E3DEF5] [overflow-wrap:anywhere]">
          {money > 0 ? `$${money.toLocaleString()} kept for better things` : 'Every day counts'}
          {next ? ` · next milestone day ${next}` : ' · every milestone reached'}
        </p>
        <p className="relative mt-1 text-xs font-semibold text-[#C9C2E0]">One orbit at a time. ✦</p>
      </div>
      <button onClick={copy} aria-label="Copy shareable progress text"
        className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[24px] py-2.5 text-sm font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}>
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? 'Copied — share it anywhere' : 'Copy share text'}
      </button>
      <p className="mt-2 text-center text-[11px] font-semibold text-[#A79BCB]" role={failed ? 'alert' : undefined}>
        {failed ? 'Copy was blocked here — long-press the card text to copy it manually.' : 'Opt-in only. The text has no name and no substance — just your progress.'}
      </p>
    </section>
  );
}

export default function Analytics({ userData, onNavigate }) {
  const moodLog = userData.moodLog || [];

  const cravingStats = useMemo(() => {
    const log = (userData.cravingLog || []).filter(c => Date.now() - new Date(c.date).getTime() < 30 * 86400000);
    const withDrop = log.filter(c => typeof c.startIntensity === 'number' && typeof c.endIntensity === 'number');
    const avgDrop = withDrop.length
      ? withDrop.reduce((sum, c) => sum + (c.startIntensity - c.endIntensity), 0) / withDrop.length
      : null;
    const byTrigger = {};
    log.forEach(c => {
      if (!c.trigger) return;
      if (!byTrigger[c.trigger]) byTrigger[c.trigger] = { trigger: c.trigger, count: 0, drops: [] };
      byTrigger[c.trigger].count += 1;
      if (typeof c.startIntensity === 'number' && typeof c.endIntensity === 'number') {
        byTrigger[c.trigger].drops.push(c.startIntensity - c.endIntensity);
      }
    });
    const patterns = Object.values(byTrigger)
      .map(t => ({
        trigger: t.trigger,
        count: t.count,
        avgDrop: t.drops.length ? t.drops.reduce((a, b) => a + b, 0) / t.drops.length : null,
      }))
      .sort((a, b) => b.count - a.count);
    return {
      count: log.length,
      rodeOut: log.filter(c => c.outcome === 'rode-it-out').length,
      avgDrop,
      dropCount: withDrop.length,
      patterns,
    };
  }, [userData.cravingLog]);

  const cravingCard = (
    <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4 mb-4">
      <div className="mb-3 flex items-center gap-2">
        <Zap className="h-4 w-4 shrink-0 text-[#F6C453]" />
        <h3 className="min-w-0 break-words text-white font-extrabold text-sm">Craving weather patterns (30d)</h3>
      </div>
      {cravingStats.count === 0 ? (
        <div className="flex items-center gap-3">
          <StarMascot size={58} className="zeno-bob h-auto w-[48px] shrink-0 min-[390px]:w-[58px]" />
          <div className="min-w-0 flex-1">
            <p className="text-[#C9C2E0] text-sm font-semibold leading-relaxed">Calm skies — no cravings logged in 30 days. When weather rolls in, the Craving Manager walks you through it and logs the pattern here.</p>
            <button onClick={() => onNavigate('tools', 'craving')} className="mt-2 min-h-[44px] max-w-full break-words rounded-full bg-[#F6C453] px-4 py-2 text-xs font-extrabold text-[#3A2A0E] transition-all hover:brightness-110 active:scale-95">Open Craving Manager</button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[#E3DEF5] text-sm">
            {cravingStats.count} logged · {cravingStats.rodeOut} rode out
            {cravingStats.avgDrop != null
              ? ` · intensity changed ${cravingStats.avgDrop >= 0 ? 'down' : 'up'} ${Math.abs(cravingStats.avgDrop).toFixed(1)} points on average (${cravingStats.dropCount} with before/after)`
              : ' · log start and end intensity in the Craving Manager to see your average drop'}
          </p>
          {cravingStats.patterns.map(t => (
            <div key={t.trigger}>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 break-words text-[#E3DEF5] text-sm font-semibold capitalize [overflow-wrap:anywhere]">{t.trigger}</span>
                <span className="shrink-0 text-right text-[#C9C2E0] text-xs font-bold">
                  {t.count}x{t.avgDrop != null ? ` · avg drop ${t.avgDrop.toFixed(1)}` : ''}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(t.count / cravingStats.patterns[0].count) * 100}%`, background: 'linear-gradient(90deg,#F6C453,#F2A9B8)' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const analytics = useMemo(() => {
    if (moodLog.length === 0) {
      return {
        avgMood: 0,
        avgEnergy: null,
        avgSleep: null,
        moodTrend: [],
        energyTrend: [],
        sleepTrend: [],
        topTriggers: [],
        totalEntries: 0,
        streakDays: 0,
        moodDistribution: {},
      };
    }

    const last30Days = moodLog.slice(-30);
    const last7Days = moodLog.slice(-7);

    // Calculate averages
    const avgMood = last30Days.reduce((sum, e) => sum + moodValue(e.mood), 0) / last30Days.length;
    const energyEntries = last30Days.filter(e => e.energy);
    const sleepEntries = last30Days.filter(e => e.sleep);
    const avgEnergy = energyEntries.length ? energyEntries.reduce((sum, e) => sum + e.energy, 0) / energyEntries.length : null;
    const avgSleep = sleepEntries.length ? sleepEntries.reduce((sum, e) => sum + e.sleep, 0) / sleepEntries.length : null;

    // Previous period for trends
    const prev30Days = moodLog.slice(-60, -30);
    const prevAvgMood = prev30Days.length > 0
      ? prev30Days.reduce((sum, e) => sum + moodValue(e.mood), 0) / prev30Days.length
      : avgMood;

    const moodTrend = ((avgMood - prevAvgMood) / (prevAvgMood || 1)) * 100;

    // Trends for charts (last 14 days)
    const last14 = moodLog.slice(-14);
    const moodTrendData = last14.map(e => moodValue(e.mood));
    const energyTrendData = last14.map(e => e.energy || 0);
    const sleepTrendData = last14.map(e => e.sleep || 0);

    // Top triggers
    const triggerCount = {};
    last30Days.forEach(e => {
      (e.triggers || []).forEach(t => {
        triggerCount[t] = (triggerCount[t] || 0) + 1;
      });
    });
    const cravingLog = (userData.cravingLog || []).filter(c => Date.now() - new Date(c.date).getTime() < 30 * 86400000);
    cravingLog.forEach(c => {
      if (c.trigger) triggerCount[c.trigger] = (triggerCount[c.trigger] || 0) + 1;
    });
    const cravingsRodeOut = cravingLog.filter(c => c.outcome === 'rode-it-out').length;
    const topTriggers = Object.entries(triggerCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([trigger, count]) => ({ trigger, count }));

    // Mood distribution
    const moodDistribution = {};
    last30Days.forEach(e => {
      const mood = moodLabel(e.mood);
      moodDistribution[mood] = (moodDistribution[mood] || 0) + 1;
    });

    // Calculate current streak
    let streakDays = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const hasEntry = moodLog.some(e => {
        const entryDate = new Date(e.date);
        return entryDate.toDateString() === checkDate.toDateString();
      });
      if (hasEntry) {
        streakDays++;
      } else if (i > 0) {
        break;
      }
    }

    return {
      avgMood,
      avgEnergy,
      avgSleep,
      moodTrend,
      moodTrendData,
      energyTrendData,
      sleepTrendData,
      topTriggers,
      totalEntries: moodLog.length,
      streakDays,
      moodDistribution,
      last7Days,
      cravingCount: cravingLog.length,
      cravingsRodeOut,
    };
  }, [moodLog, userData.cravingLog]);

  const getMoodLabel = (value) => {
    if (value >= 4.5) return 'Excellent';
    if (value >= 3.5) return 'Good';
    if (value >= 2.5) return 'Fair';
    if (value >= 1.5) return 'Difficult';
    return 'Very Difficult';
  };

  if (moodLog.length === 0) {
    return (
      <div className="px-4 pt-6 pb-24 fade-in">
        <h1 className="break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Mission telemetry</h1>
        <p className="mb-5 mt-1 break-words text-[#A79BCB] text-sm font-semibold">Your signals, mapped as constellations</p>
        <div className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[32px] p-6 text-center mb-4">
          <RobotCompanion size={120} className="zeno-bob mx-auto h-auto w-[104px] max-w-full min-[390px]:w-[120px]" />
          <h3 className="text-white font-extrabold text-lg mt-2 mb-1">No signals yet, traveler</h3>
          <p className="text-[#C9C2E0] text-sm font-semibold mb-4 leading-relaxed">
            Log your first mood check-in and your telemetry starts charting itself here.
          </p>
          <button
            onClick={() => onNavigate('home')}
            className="min-h-[48px] max-w-full break-words rounded-[24px] px-6 py-2.5 text-sm font-extrabold transition-all hover:brightness-110 active:scale-95"
            style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
          >
            Send first signal
          </button>
        </div>
        <WeeklySectorReport userData={userData} />
        <HealingTimeline days={daysSober(userData)} />
        <ShareCard userData={userData} />
        {cravingCard}
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-24 fade-in">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Mission telemetry</h1>
          <p className="text-[#A79BCB] text-sm font-semibold mt-1">Day {daysSober(userData)} in orbit · signals from your journey</p>
        </div>
        <Planet size={72} color="#B8A9E8" className="zeno-float h-auto w-[56px] shrink-0 min-[390px]:w-[72px]" />
      </div>

      {/* Key Stats */}
      <div className="mb-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
        <StatCard
          icon={Activity}
          label="Average signal"
          value={getMoodLabel(analytics.avgMood)}
          sublabel="Last 30 days"
          trend={Math.round(analytics.moodTrend)}
          color="#67D7E8"
        />
        <StatCard
          icon={Zap}
          label="Signal streak"
          value={`${analytics.streakDays}d`}
          sublabel={`${analytics.totalEntries} total ${analytics.totalEntries === 1 ? 'entry' : 'entries'}`}
          color="#F6C453"
        />
        <StatCard
          icon={Zap}
          label="Avg Energy"
          value={analytics.avgEnergy == null ? '—' : `${analytics.avgEnergy.toFixed(1)}/10`}
          sublabel="Last 30 days"
          color="#F5B26B"
        />
        <StatCard
          icon={Moon}
          label="Avg Sleep Quality"
          value={analytics.avgSleep == null ? '—' : `${analytics.avgSleep.toFixed(1)}/10`}
          sublabel="Last 30 days"
          color="#B8A9E8"
        />
      </div>

      {/* Mood Trend Chart */}
      <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4 mb-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-white font-extrabold text-sm">Signal trend</h3>
            <p className="text-[#C9C2E0] text-xs mt-0.5">Last 14 days</p>
          </div>
          <TrendingUp className="w-4 h-4 text-[#67D7E8]" />
        </div>
        <div className="h-32">
          <MiniLineChart data={analytics.moodTrendData} height={128} color="#67D7E8" />
        </div>
        <div className="mt-2 flex justify-between gap-3 text-xs text-[#A79BCB]">
          <span>14d ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Energy & Sleep Charts */}
      <div className="mb-4 grid grid-cols-1 gap-3 min-[430px]:grid-cols-2">
        <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[24px] p-3">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-3.5 h-3.5 text-[#F6C453]" />
            <h3 className="text-white font-medium text-xs">Energy</h3>
          </div>
          <MiniLineChart data={analytics.energyTrendData} height={48} color="#F5B26B" />
        </div>
        <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[24px] p-3">
          <div className="flex items-center gap-2 mb-3">
            <Moon className="w-3.5 h-3.5 text-[#B8A9E8]" />
            <h3 className="text-white font-medium text-xs">Sleep</h3>
          </div>
          <MiniLineChart data={analytics.sleepTrendData} height={48} color="#B8A9E8" />
        </div>
      </div>

      {/* Mood Distribution */}
      {Object.keys(analytics.moodDistribution).length > 0 && (
        <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4 mb-4">
          <h3 className="text-white font-extrabold text-sm mb-3">Signal mix (30d)</h3>
          <div className="space-y-2">
            {Object.entries(analytics.moodDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([mood, count]) => {
                const percentage = (count / Math.max(...Object.values(analytics.moodDistribution)) * 100);
                return (
                  <div key={mood}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                      <span className="min-w-0 break-words text-[#C9C2E0]">{mood}</span>
                      <span className="shrink-0 font-medium text-[#E3DEF5]">{count} {count === 1 ? 'day' : 'days'}</span>
                    </div>
                    <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: MOOD_COLORS[mood] || '#9A92B8'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Top Triggers */}
      {analytics.topTriggers.length > 0 && (
        <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-[#F6C453]" />
            <h3 className="text-white font-extrabold text-sm">Gravity wells · common triggers</h3>
          </div>
          <div className="space-y-2">
            {analytics.topTriggers.map(({ trigger, count }) => (
              <div key={trigger} className="flex items-center justify-between gap-3">
                <span className="min-w-0 break-words text-[#E3DEF5] text-sm capitalize [overflow-wrap:anywhere]">{trigger}</span>
                <span className="shrink-0 rounded-full bg-[#F6C453]/15 border border-[#F6C453]/40 px-2 py-0.5 text-[#F6C453] text-xs font-extrabold">{count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {cravingCard}

      {/* Recent Gratitude */}
      {analytics.last7Days.some(e => e.grateful) && (
        <div className="bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-4 h-4 text-[#F2A9B8]" />
            <h3 className="text-white font-extrabold text-sm">Gratitude transmissions</h3>
          </div>
          <div className="space-y-3">
            {analytics.last7Days
              .filter(e => e.grateful)
              .reverse()
              .slice(0, 3)
              .map((entry, i) => (
                <div key={i} className="border-l-2 border-white/15 pl-3">
                  <p className="break-words text-[#E3DEF5] text-sm [overflow-wrap:anywhere]">{entry.grateful}</p>
                  <p className="text-[#A79BCB] text-xs mt-1">
                    {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      <WeeklySectorReport userData={userData} />
      <HealingTimeline days={daysSober(userData)} />
      <ShareCard userData={userData} />

      {/* Insights */}
      <div className="zeno-card-in rounded-[28px] border border-white/15 p-4" style={{ background: 'linear-gradient(135deg, rgba(242,169,184,0.18), rgba(103,215,232,0.12))' }}>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-[#F6C453]" />
          <h3 className="text-[#F7C8C8] font-extrabold text-sm">Navigator's note</h3>
        </div>
        <p className="break-words text-[#E3DEF5] text-sm">
          {analytics.moodTrend > 10
            ? `Your signals are lifting! You're ${Math.round(analytics.moodTrend)}% brighter than last month. Keep steering like this.`
            : analytics.moodTrend < -10
            ? `This sector has been heavy lately — that is weather, not failure. Your crew and your tools are right there when you want them.`
            : analytics.streakDays >= 7
            ? `${analytics.streakDays}-day signal streak. Steady transmissions keep the ship on course.`
            : analytics.cravingCount > 0
            ? `You've logged ${analytics.cravingCount} craving${analytics.cravingCount === 1 ? '' : 's'} and rode out ${analytics.cravingsRodeOut} of them. Every one you get through is proof you can.`
            : `You've logged ${analytics.totalEntries} mood check-in${analytics.totalEntries === 1 ? '' : 's'}. Keep sending signals and the constellation fills in.`}
        </p>
      </div>
    </div>
  );
}
