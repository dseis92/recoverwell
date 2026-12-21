import React, { useState, useEffect } from 'react';
import { Clock, DollarSign, Activity, Check, Plus, X, Star, Lock } from 'lucide-react';
import { Planet, Chest, Rocket, StarMascot } from '../components/zeno/Art';
import JournalSection from '../components/JournalSection';
import { SparkleBurst } from '../components/zeno/Alive';

const MILESTONES = [
  { days: 1,    label: '24 Hours', emoji: '🌱', desc: 'First full orbit. Launch day counts.' },
  { days: 3,    label: '3 Days',   emoji: '💪', desc: 'Three orbits in. Rough weather can pass through — support helps.' },
  { days: 7,    label: '1 Week',   emoji: '⭐', desc: 'One full week in orbit.' },
  { days: 14,   label: '2 Weeks',  emoji: '✦', desc: 'Two weeks of steering your own ship.' },
  { days: 30,   label: '1 Month',  emoji: '🏆', desc: '30 days — a true milestone.' },
  { days: 60,   label: '2 Months', emoji: '💎', desc: 'New habits are forming.' },
  { days: 90,   label: '3 Months', emoji: '🌟', desc: 'A whole season of showing up.' },
  { days: 180,  label: '6 Months', emoji: '🦋', desc: 'Half a year around your new sun.' },
  { days: 365,  label: '1 Year',   emoji: '👑', desc: 'A full year — extraordinary.' },
  { days: 730,  label: '2 Years',  emoji: '🚀', desc: 'You are an inspiration.' },
  { days: 1825, label: '5 Years',  emoji: '🌈', desc: 'A life completely transformed.' },
];

const WITHDRAWAL_STAGES = [
  { phase: 'Hours 0–24',  title: 'Initial Stage',     color: 'yellow', symptoms: ['Anxiety and restlessness','Sweating and tremors','Nausea','Insomnia','Strong cravings'],              note: 'Symptoms begin as the substance leaves your system. Seek medical supervision if severe.' },
  { phase: 'Days 1–3',    title: 'Acute Phase',        color: 'red',    symptoms: ['Peak withdrawal intensity','Muscle aches','Mood swings','Headaches','Difficulty sleeping'],          note: 'The hardest days. Symptoms peak and begin to subside. Medical support is recommended.' },
  { phase: 'Days 4–7',    title: 'Stabilization',      color: 'orange', symptoms: ['Gradually improving','Fatigue','Irritability','Anxiety','Appetite changes'],                         note: 'The acute phase is ending. Physical symptoms are improving significantly.' },
  { phase: 'Weeks 2–4',   title: 'Post-Acute Phase',   color: 'blue',   symptoms: ['Mood instability','Sleep disruption','Cravings (intermittent)','Brain fog','Low energy'],           note: 'PAWS (Post-Acute Withdrawal Syndrome) can appear. This is normal.' },
  { phase: 'Months 1–6',  title: 'Recovery Phase',     color: 'emerald',symptoms: ['Improving mental clarity','Better sleep','Stable mood','Reduced cravings','Increased energy'],     note: 'Your brain is healing. Cravings become less frequent and intense.' },
  { phase: 'Month 6+',    title: 'Long-Term Recovery', color: 'purple', symptoms: ['Neurological healing','Emotional regulation','Cravings rare','Restored relationships','New purpose'], note: 'The rewards of sobriety compound. Life continues to improve.' },
];

const COLOR_MAP = {
  yellow: { bg:'bg-white/10', border:'border-white/15', text:'text-[#F6C453]', dot:'bg-[#F6C453]' },
  red:    { bg:'bg-white/10',    border:'border-white/15',    text:'text-[#FF9E9E]',    dot:'bg-[#FF9E9E]'    },
  orange: { bg:'bg-white/10', border:'border-white/15', text:'text-[#F5B26B]', dot:'bg-[#F5B26B]' },
  blue:   { bg:'bg-white/10',   border:'border-white/15',   text:'text-[#67D7E8]',   dot:'bg-[#67D7E8]'   },
  emerald:{ bg:'bg-white/10',border:'border-white/15',text:'text-[#F2A9B8]',dot:'bg-[#8FE3B0]'},
  purple: { bg:'bg-white/10', border:'border-white/15', text:'text-[#B8A9E8]', dot:'bg-[#B8A9E8]' },
};

function getElapsed(sobrietyDate) {
  const diff = Math.max(0, Date.now() - new Date(sobrietyDate).getTime());
  const s = Math.floor(diff / 1000);
  return { days: Math.floor(s/86400), hours: Math.floor((s%86400)/3600), minutes: Math.floor((s%3600)/60), seconds: s%60 };
}
function pad(n) { return String(n).padStart(2, '0'); }

function getStreak(habitId, habitLog) {
  const today = new Date();
  const todayKey = today.toDateString();
  const todayDone = (habitLog?.[todayKey] || []).includes(habitId);
  let streak = 0;
  let startOffset = todayDone ? 0 : 1;
  if (todayDone) streak = 1;
  for (let i = startOffset + (todayDone ? 1 : 0); i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toDateString();
    if ((habitLog?.[key] || []).includes(habitId)) streak++;
    else break;
  }
  return streak;
}

export default function Tracker({ userData, onUpdateUser }) {
  const [elapsed, setElapsed] = useState(getElapsed(userData.sobrietyDate));
  const [activeSection, setActiveSection] = useState('timer');
  const [newHabit, setNewHabit] = useState('');
  const [addingHabit, setAddingHabit] = useState(false);
  const [habitError, setHabitError] = useState('');
  const [showRelapse, setShowRelapse] = useState(false);
  const [relapseDate, setRelapseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [relapseLearned, setRelapseLearned] = useState('');
  const [questBurst, setQuestBurst] = useState(null); // { id, key } for the just-completed quest

  useEffect(() => {
    const id = setInterval(() => setElapsed(getElapsed(userData.sobrietyDate)), 1000);
    return () => clearInterval(id);
  }, [userData.sobrietyDate]);

  const today = new Date().toDateString();
  const moneySaved = elapsed.days * parseFloat(userData.dailyCost || 0);

  const isHabitDoneToday = id => (userData.habitLog?.[today] || []).includes(id);

  const toggleHabit = (habitId) => {
    const log = { ...(userData.habitLog || {}) };
    const todayLog = [...(log[today] || [])];
    const idx = todayLog.indexOf(habitId);
    if (idx > -1) todayLog.splice(idx, 1); else todayLog.push(habitId);
    log[today] = todayLog;
    onUpdateUser({ habitLog: log });
    if (idx === -1) {
      const key = Date.now();
      setQuestBurst({ id: habitId, key });
      setTimeout(() => setQuestBurst((cur) => (cur?.key === key ? null : cur)), 1100);
    }
  };

  const addHabit = () => {
    if (!newHabit.trim()) { setHabitError('Give your quest a name first, Captain.'); return; }
    setHabitError('');
    const habits = [...(userData.habits || [])];
    habits.push({ id: Date.now(), name: newHabit.trim(), emoji: '✨' });
    onUpdateUser({ habits });
    setNewHabit('');
    setAddingHabit(false);
  };

  const removeHabit = id => onUpdateUser({ habits: (userData.habits || []).filter(h => h.id !== id) });

  const confirmRelapse = () => {
    const history = [...(userData.relapseHistory || []), {
      date: new Date(relapseDate + 'T12:00:00').toISOString(),
      previousSobrietyDate: userData.sobrietyDate,
      daysSober: elapsed.days,
      learned: relapseLearned.trim(),
    }];
    onUpdateUser({
      relapseHistory: history,
      sobrietyDate: new Date(relapseDate + 'T12:00:00').toISOString(),
      lastMilestoneDays: 0,
    });
    setShowRelapse(false);
    setRelapseLearned('');
  };

  const earnedMilestones = MILESTONES.filter(m => elapsed.days >= m.days);
  const nextMilestone = MILESTONES.find(m => m.days > elapsed.days);
  const habits = userData.habits || [];
  const doneToday = habits.filter(h => isHabitDoneToday(h.id)).length;

  const sections = ['timer', 'milestones', 'habits', 'journal', 'withdrawal'];
  const sectionLabels = ['Clock', 'Badges', 'Quests', 'Log', 'Healing'];

  return (
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Orbit log</h1>
          <p className="text-[#A79BCB] text-sm font-semibold">Mission telemetry · day {elapsed.days} in orbit</p>
        </div>
        <span className="alive-tilt shrink-0"><Rocket size={72} className="zeno-bob h-auto w-[56px] min-[390px]:w-[72px]" /></span>
      </div>

      {/* Section tabs */}
      <div className="grid grid-cols-5 bg-white/[0.08] backdrop-blur rounded-[24px] p-1 gap-0.5 border border-white/10" role="tablist" aria-label="Orbit log sections">
        {sections.map((s, i) => (
          <button key={s} onClick={() => setActiveSection(s)} role="tab" aria-selected={activeSection === s}
            className={`alive-press min-h-[44px] min-w-0 break-words rounded-2xl px-0.5 py-2 text-xs font-extrabold leading-tight transition-all ${activeSection === s ? 'text-[#12303A]' : 'text-[#C9C2E0]'}`}
            style={activeSection === s ? { background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)' } : undefined}>
            {sectionLabels[i]}
          </button>
        ))}
      </div>

      {/* ── Timer ──────────────────────────────────────────── */}
      {activeSection === 'timer' && (
        <div className="alive-stagger space-y-4">
          <div className="zeno-card-in relative overflow-hidden bg-white/[0.08] backdrop-blur rounded-[32px] border border-white/15 p-5 text-center min-[390px]:p-6">
            <div className="pointer-events-none absolute -left-5 -top-5 opacity-80" aria-hidden="true"><Planet size={92} color="#F2A9B8" className="zeno-float h-auto w-[76px] max-w-full min-[390px]:w-[92px]" /></div>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[#F2A9B8]" />
              <p className="text-[#F7C8C8] text-xs font-black uppercase tracking-[0.18em]">Live mission clock · sober</p>
            </div>
            <div className="relative mb-2 break-words text-6xl font-black text-white [overflow-wrap:anywhere] min-[390px]:text-7xl" aria-label={`${elapsed.days} days, ${elapsed.hours} hours sober`}>{elapsed.days}</div>
            <div className="text-[#F2A9B8] text-lg font-extrabold mb-4">days in orbit</div>
            <div className="flex flex-wrap justify-center gap-2 min-[390px]:gap-3">
              {[{ val: pad(elapsed.hours), label:'HRS' }, { val: pad(elapsed.minutes), label:'MIN' }, { val: pad(elapsed.seconds), label:'SEC' }].map(({ val, label }) => (
                <div key={label} className="min-w-[64px] max-w-[96px] flex-1 rounded-[24px] border border-white/10 bg-white/10 px-2 py-3 min-[390px]:px-4">
                  <div className="text-2xl font-bold text-white font-mono">{val}</div>
                  <div className="text-[#A79BCB] text-xs mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
            <div className="alive-lift min-w-0 rounded-[24px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur">
              <div className="mb-2 flex items-center gap-2"><DollarSign className="w-4 h-4 text-[#8FE3B0]" /><p className="text-[#C9C2E0] text-xs font-medium">Fuel saved</p></div>
              <p className="break-words text-xl font-bold text-[#8FE3B0] [overflow-wrap:anywhere] min-[390px]:text-2xl">${moneySaved.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="alive-lift min-w-0 rounded-[24px] border border-white/10 bg-white/[0.08] p-4 backdrop-blur">
              <div className="mb-2 flex items-center gap-2"><Activity className="w-4 h-4 text-[#67D7E8]" /><p className="text-[#C9C2E0] text-xs font-medium">Saved this week</p></div>
              <p className="break-words text-xl font-bold text-[#67D7E8] [overflow-wrap:anywhere] min-[390px]:text-2xl">${(Math.min(elapsed.days,7) * parseFloat(userData.dailyCost||0)).toFixed(2)}</p>
            </div>
          </div>

          {/* Compassionate relapse reset — history is kept, never erased */}
          <div className="bg-white/[0.08] backdrop-blur rounded-[24px] p-4 border border-white/10 space-y-3">
            <p className="text-white text-sm font-extrabold">Course correction</p>
            <p className="text-[#C9C2E0] text-xs leading-relaxed font-semibold">Had a slip? It doesn't erase your progress, your skills, or your history — every orbit so far still happened. Reset the clock when you're ready, keep your history, and note what you learned. Steering back is the mission.</p>
            {!showRelapse ? (
              <button onClick={() => setShowRelapse(true)} className="alive-press min-h-[48px] w-full break-words rounded-[24px] bg-white/10 px-3 py-2.5 text-sm font-medium text-[#E3DEF5] transition-all hover:bg-white/20">
                Reset my clock — keep my history
              </button>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-[#C9C2E0] text-xs font-medium mb-1.5 block">New launch date</label>
                  <input type="date" value={relapseDate} max={new Date().toISOString().slice(0, 10)} onChange={e => setRelapseDate(e.target.value)}
                    className="min-h-[48px] w-full min-w-0 rounded-[24px] border border-white/15 bg-white/10 px-3 py-2 text-base text-white focus:border-[#67D7E8] focus:outline-none" />
                </div>
                <div>
                  <label className="text-[#C9C2E0] text-xs font-medium mb-1.5 block">What did you learn? (optional)</label>
                  <textarea value={relapseLearned} onChange={e => setRelapseLearned(e.target.value)} rows={3}
                    placeholder="What pulled you off course? What support or plan helps next time?"
                    className="w-full min-w-0 resize-none rounded-[24px] border border-white/15 bg-white/10 px-3 py-2.5 text-base text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none" />
                </div>
                <div className="flex flex-col gap-2 min-[390px]:flex-row">
                  <button onClick={confirmRelapse} className="alive-press min-h-[48px] min-w-0 flex-1 break-words px-3 py-2.5 rounded-[24px] text-sm font-extrabold transition-all hover:brightness-110 active:scale-[0.98]" style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}>Steer back on course</button>
                  <button onClick={() => setShowRelapse(false)} className="alive-press min-h-[48px] shrink-0 rounded-[24px] bg-white/10 px-4 text-sm text-[#E3DEF5]">Cancel</button>
                </div>
              </div>
            )}
            {(userData.relapseHistory || []).length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-1">
                <p className="text-[#A79BCB] text-xs font-medium">Past course corrections (history kept, always)</p>
                {[...userData.relapseHistory].reverse().map((r, i) => (
                  <p key={i} className="break-words text-[#C9C2E0] text-xs [overflow-wrap:anywhere]">
                    {new Date(r.date).toLocaleDateString()} — after {r.daysSober} {r.daysSober === 1 ? 'day' : 'days'} in orbit{r.learned ? `: ${r.learned}` : ''}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/[0.08] backdrop-blur rounded-[24px] p-4 border border-white/10">
            <p className="text-[#C9C2E0] text-xs font-medium uppercase tracking-wide mb-1">Year of fuel saved</p>
            <p className="break-words text-2xl font-black text-[#F6C453] [overflow-wrap:anywhere] min-[390px]:text-3xl">${(parseFloat(userData.dailyCost||0)*365).toLocaleString()}/yr</p>
            <p className="text-[#A79BCB] text-xs mt-1">Based on ${userData.dailyCost}/day</p>
          </div>
        </div>
      )}

      {/* ── Milestones ─────────────────────────────────────── */}
      {activeSection === 'milestones' && (
        <div className="alive-stagger space-y-3">
          <div className="zeno-card-in flex items-center gap-3 rounded-[28px] border border-white/15 bg-white/[0.08] backdrop-blur p-4">
            <Chest size={74} locked={!nextMilestone} className="zeno-float h-auto w-[58px] shrink-0 min-[390px]:w-[74px]" />
            <div className="min-w-0 flex-1">
              <p className="text-white font-extrabold">{earnedMilestones.length} of {MILESTONES.length} planets reached</p>
              <p className="text-[#C9C2E0] text-xs font-semibold leading-relaxed">{nextMilestone ? `${nextMilestone.label} is ${nextMilestone.days - elapsed.days} ${nextMilestone.days - elapsed.days === 1 ? 'day' : 'days'} ahead. Keep steering, traveler.` : 'Every planet on this chart reached. Extraordinary flying.'}</p>
            </div>
          </div>
          {nextMilestone && (
            <div className="bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4 flex items-center gap-3">
              <StarMascot size={54} className="zeno-bob h-auto w-[46px] shrink-0 min-[390px]:w-[54px]" />
              <div className="min-w-0 flex-1">
                <p className="text-[#F6C453] text-xs font-black uppercase tracking-wide">Next planet</p>
                <p className="text-white font-semibold">{nextMilestone.label}</p>
                <p className="text-[#C9C2E0] text-xs">{nextMilestone.days - elapsed.days} days away</p>
              </div>
            </div>
          )}
          {MILESTONES.map(m => {
            const earned = elapsed.days >= m.days;
            return (
              <div key={m.days} className={`alive-lift flex items-center gap-3 rounded-[28px] border p-3 transition-all min-[390px]:gap-4 min-[390px]:p-4 ${earned ? 'bg-white/10 border-[#67D7E8]/40 milestone-pop' : 'bg-white/[0.06] border-white/10 opacity-60'}`}>
                <div className={`relative shrink-0 ${earned ? 'alive-face-bounce' : ''}`} aria-hidden="true">
                  <Planet size={52} className="h-auto w-[44px] min-[390px]:w-[52px]" color={earned ? ['#67D7E8','#F2A9B8','#F6C453','#8FE3B0','#B8A9E8'][MILESTONES.indexOf(m) % 5] : '#5E4E8C'} />
                  {!earned && <span className="absolute inset-0 flex items-center justify-center"><Lock className="w-4 h-4 text-white/80" /></span>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`break-words font-semibold ${earned ? 'text-white' : 'text-[#A79BCB]'}`}>{m.label}</p>
                  <p className="break-words text-[#C9C2E0] text-xs">{m.desc}</p>
                </div>
                {earned
                  ? <span className="alive-msg-pop flex shrink-0 items-center gap-1 rounded-full border border-[#67D7E8]/40 bg-[#67D7E8]/15 px-2.5 py-1 text-center text-[11px] font-extrabold text-[#67D7E8]"><Check className="alive-check-draw w-3.5 h-3.5" /> Reached</span>
                  : <span className="shrink-0 text-right text-[11px] font-extrabold text-[#A79BCB]">{m.days - elapsed.days}d out</span>}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Habits ─────────────────────────────────────────── */}
      {activeSection === 'habits' && (
        <div className="alive-stagger space-y-3">
          <div className="bg-white/[0.08] backdrop-blur rounded-[24px] p-3 border border-white/10">
            <p className="text-[#C9C2E0] text-xs font-black uppercase tracking-wide mb-1">Today's quests</p>
            <p className="break-words text-white font-extrabold text-sm">{habits.length === 0 ? 'No quests yet — add your first below' : doneToday === habits.length ? `All ${habits.length} quests complete. Stellar flying ✦` : `${doneToday} / ${habits.length} quests complete`}</p>
            <div className="mt-2 h-2.5 bg-white/10 rounded-full overflow-hidden" role="progressbar" aria-valuenow={habits.length ? Math.round((doneToday / habits.length) * 100) : 0} aria-valuemin={0} aria-valuemax={100} aria-label="Daily quest progress">
              <div className="alive-progress-fill h-full rounded-full transition-all duration-700" style={{ width: `${habits.length ? (doneToday / habits.length) * 100 : 0}%`, background: 'linear-gradient(90deg,#67D7E8,#F2A9B8,#F6C453)' }} />
            </div>
          </div>

          {habits.map(habit => {
            const done = isHabitDoneToday(habit.id);
            const streak = getStreak(habit.id, userData.habitLog);
            return (
              <div key={habit.id} className={`alive-lift relative flex items-center gap-2 rounded-[24px] border p-3 transition-all min-[390px]:gap-3 min-[390px]:p-4 ${done ? 'bg-white/[0.08] backdrop-blur border-white/15' : 'bg-white/[0.08] backdrop-blur border-white/10'}`}>
                {questBurst?.id === habit.id && (
                  <>
                    <SparkleBurst key={questBurst.key} />
                    <span aria-hidden="true" className="alive-xp-fly pointer-events-none absolute left-7 top-1 text-[#F6C453]"><Star className="h-5 w-5" fill="#F6C453" /></span>
                  </>
                )}
                <button
                  onClick={() => toggleHabit(habit.id)}
                  aria-label={`${done ? 'Mark quest not done' : 'Complete quest'}: ${habit.name}`}
                  aria-pressed={done}
                  className={`alive-press w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all active:scale-90 ${done ? 'border-[#67D7E8] zeno-pop' : 'border-white/25 hover:border-[#67D7E8]'}`} style={done ? { background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)' } : undefined}
                >
                  {done && <Check className="alive-check-draw w-5 h-5 text-[#12303A]" strokeWidth={3.5} />}
                </button>
                <span className="shrink-0 text-xl">{habit.emoji}</span>
                <div className="min-w-0 flex-1">
                  <span className={`break-words font-bold text-sm [overflow-wrap:anywhere] ${done ? 'text-[#A8E6F2]' : 'text-white'}`}>{habit.name}</span>
                  {streak > 0 && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <span key={streak} className="alive-face-bounce inline-flex"><Star className="w-3.5 h-3.5 text-[#F6C453]" fill="#F6C453" /></span>
                      <span className="text-[#F6C453] text-xs font-extrabold">{streak}-day star streak</span>
                    </div>
                  )}
                </div>
                <button onClick={() => removeHabit(habit.id)} aria-label={`Remove quest: ${habit.name}`} className="alive-press flex h-11 w-11 items-center justify-center rounded-full text-[#A79BCB] hover:bg-white/10 hover:text-white flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}

          {addingHabit ? (
            <div className="bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/15 p-4 space-y-3">
              <input
                type="text" value={newHabit} onChange={e => { setNewHabit(e.target.value); setHabitError(''); }}
                placeholder="Quest name… e.g. Morning walk" aria-label="New quest name" autoFocus onKeyDown={e => e.key === 'Enter' && addHabit()}
                className="min-h-[48px] w-full min-w-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-base text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none"
              />
              {habitError && <p className="text-[#FF9E9E] text-xs" role="alert">{habitError}</p>}
              <div className="flex flex-col gap-2 min-[390px]:flex-row">
                <button onClick={addHabit} className="alive-press min-h-[48px] min-w-0 flex-1 break-words px-3 py-2 rounded-2xl text-sm font-extrabold transition-all hover:brightness-110 active:scale-[0.98]" style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}>Add quest</button>
                <button onClick={() => setAddingHabit(false)} className="alive-press min-h-[48px] shrink-0 rounded-2xl bg-white/10 px-4 text-sm text-[#E3DEF5]">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setAddingHabit(true)} className="alive-press w-full min-h-[52px] flex items-center justify-center gap-2 py-3 rounded-[24px] border border-dashed border-white/25 text-[#C9C2E0] font-bold hover:border-[#67D7E8] hover:text-[#67D7E8] transition-all">
              <Plus className="w-4 h-4" /> Add a daily quest
            </button>
          )}
        </div>
      )}

      {/* ── Journal ────────────────────────────────────────── */}
      {activeSection === 'journal' && (
        <JournalSection userData={userData} onUpdateUser={onUpdateUser} />
      )}

      {/* ── Withdrawal Timeline ─────────────────────────────── */}
      {activeSection === 'withdrawal' && (
        <div className="alive-stagger space-y-3">
          <div className="bg-[#F6C453]/10 border border-[#F6C453]/40 rounded-[24px] p-4">
            <p className="text-[#F6C453] text-sm font-extrabold">What heals over time — sector by sector</p>
            <p className="text-[#E3DEF5] text-xs font-semibold leading-relaxed mt-1">General wellness guidance only — every body and substance differs, and this is not medical advice. Withdrawal can be dangerous; always talk to a medical professional, especially early on.</p>
          </div>
          {WITHDRAWAL_STAGES.map((stage, i) => {
            const c = COLOR_MAP[stage.color];
            const bounds = [0, 1, 4, 14, 30, 180];
            const isCurrent = elapsed.days >= bounds[i] && (i === bounds.length - 1 || elapsed.days < bounds[i + 1]);
            return (
              <div key={stage.phase} className={`zeno-card-in rounded-[28px] border p-4 ${c.bg} ${isCurrent ? 'border-[#67D7E8]/60' : c.border}`} style={{ animationDelay: `${i * 70}ms` }}>
                {isCurrent && <p className="mb-2 inline-block max-w-full break-words rounded-full bg-[#67D7E8]/15 border border-[#67D7E8]/50 px-2.5 py-1 text-[11px] font-extrabold text-[#67D7E8]">You are in this sector · day {elapsed.days}</p>}
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${c.dot}`} />
                  <span className={`text-xs font-semibold uppercase tracking-wide ${c.text}`}>{stage.phase}</span>
                </div>
                <p className="text-white font-semibold mb-2">{stage.title}</p>
                <ul className="space-y-1 mb-3">
                  {stage.symptoms.map(s => (
                    <li key={s} className="flex items-start gap-1.5 break-words text-[#E3DEF5] text-xs">
                      <span className="mt-1 w-1 h-1 rounded-full bg-[#9A92B8] flex-shrink-0" />{s}
                    </li>
                  ))}
                </ul>
                <p className="text-[#C9C2E0] text-xs italic">{stage.note}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
