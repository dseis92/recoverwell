import React, { useState, useEffect } from 'react';
import { Clock, DollarSign, Activity, Check, Plus, X, BookOpen, Flame, RefreshCw } from 'lucide-react';

const MILESTONES = [
  { days: 1,    label: '24 Hours', emoji: '🌱', desc: 'Your first day is the hardest.' },
  { days: 3,    label: '3 Days',   emoji: '💪', desc: 'Acute withdrawal often peaks here.' },
  { days: 7,    label: '1 Week',   emoji: '⭐', desc: 'One full week of freedom.' },
  { days: 14,   label: '2 Weeks',  emoji: '🔥', desc: 'Your brain is healing rapidly.' },
  { days: 30,   label: '1 Month',  emoji: '🏆', desc: '30 days — a true milestone.' },
  { days: 60,   label: '2 Months', emoji: '💎', desc: 'New habits are forming.' },
  { days: 90,   label: '3 Months', emoji: '🌟', desc: 'Significant cognitive improvement.' },
  { days: 180,  label: '6 Months', emoji: '🦋', desc: 'Transformation is well underway.' },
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
  yellow: { bg:'bg-yellow-500/10', border:'border-yellow-500/30', text:'text-yellow-400', dot:'bg-yellow-400' },
  red:    { bg:'bg-red-500/10',    border:'border-red-500/30',    text:'text-red-400',    dot:'bg-red-400'    },
  orange: { bg:'bg-orange-500/10', border:'border-orange-500/30', text:'text-orange-400', dot:'bg-orange-400' },
  blue:   { bg:'bg-blue-500/10',   border:'border-blue-500/30',   text:'text-blue-400',   dot:'bg-blue-400'   },
  emerald:{ bg:'bg-emerald-500/10',border:'border-emerald-500/30',text:'text-emerald-400',dot:'bg-emerald-400'},
  purple: { bg:'bg-purple-500/10', border:'border-purple-500/30', text:'text-purple-400', dot:'bg-purple-400' },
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

function formatJournalDate(isoStr) {
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

const JOURNAL_PROMPTS = [
  'What are you grateful for today?',
  'What was the hardest moment today, and how did you get through it?',
  'What is one thing your sober self can do that your using self could not?',
  'Who supported you recently? Have you thanked them?',
  'What trigger showed up today, and what did you do instead?',
  'What are you proud of this week, however small?',
  'What does tomorrow need from you to stay on track?',
  'Write a short note to yourself for a hard day.',
  'What has recovery given back to you so far?',
  'What feeling are you avoiding, and what is it trying to tell you?',
  'What healthy habit is starting to stick?',
  'Describe a moment today when you felt present.',
  'What boundary do you need to set or keep?',
  'What would you say to someone on day one?',
  'One word for today is ___ because...',
  'What is one small win from today, even if nobody else noticed?',
  'What craving or urge did you ride out recently? What helped?',
  'Who is one person you can reach out to before things get hard?',
  'What part of your routine is helping you most right now?',
  'What is something you are looking forward to, big or small?',
  'Write about a place where you feel calm or safe.',
  'What would you tell yourself on your hardest day so far?',
  'What is one thing you can forgive yourself for today?',
  'What does a good day look like for you now?',
  'What is one way you took care of your body today?',
  'What old habit are you replacing, and what are you doing instead?',
  'Who has seen a change in you? What did they notice?',
  'What is one honest thing you need to admit to yourself today?',
  'Describe a sound, smell, or sight you enjoyed today.',
  'What is one step, however tiny, you can take tomorrow?',
  'What are you learning about yourself in recovery?',
  'Write a thank-you note to someone who helped you, sent or not.',
  'What situation used to pull you toward using? How do you handle it now?',
  'One word for how you want tomorrow to feel is ___ because...',
  'What is something you can let go of today?',
  'What made you smile or laugh recently?',
  'What is one boundary that protects your recovery?',
  'What would your future self thank you for doing today?',
  'What feeling showed up strongest today? Where did you feel it?',
  'What is one thing you did today that you are not giving yourself credit for?',
  'Write about a person, pet, or moment that gives you a reason to keep going.',
  'What does support look like to you? What kind helps most?',
  'What is one thing you want to do more of this week?',
  'What is one thing you want to do less of this week?',
  'Describe your morning in a few lines. How did it set up your day?',
  'What is a song, quote, or saying that helps you? Why?',
  'What challenge are you facing right now, and what is one way through it?',
  'What is something kind you can do for someone else today?',
  'One word for your recovery right now is ___ because...',
  'What has surprised you about staying in recovery?',
  'What is one memory you want to make in the next month?',
  'What do you need most today: rest, connection, quiet, movement, or something else? Why?',
  'Write about a time you asked for help. How did it feel?',
  'What is one thing you can say no to today to protect your peace?',
  'What part of today do you want to remember?',
  'What would a kind friend say to you right now?',
  'What is one way your home or space can support your recovery?',
  'What hope are you holding onto, even on hard days?',
  'What is one question you are sitting with today?',
  'Finish this sentence: "Today I showed up by..."',
];

export default function Tracker({ userData, onUpdateUser }) {
  const [elapsed, setElapsed] = useState(getElapsed(userData.sobrietyDate));
  const [activeSection, setActiveSection] = useState('timer');
  const [newHabit, setNewHabit] = useState('');
  const [addingHabit, setAddingHabit] = useState(false);
  const [habitError, setHabitError] = useState('');
  const [journalText, setJournalText] = useState('');
  const [promptIndex, setPromptIndex] = useState(
    () => Math.floor(Date.now() / 86400000) % JOURNAL_PROMPTS.length
  );
  const [expandedEntry, setExpandedEntry] = useState(null);
  const [showRelapse, setShowRelapse] = useState(false);
  const [relapseDate, setRelapseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [relapseLearned, setRelapseLearned] = useState('');

  useEffect(() => {
    const id = setInterval(() => setElapsed(getElapsed(userData.sobrietyDate)), 1000);
    return () => clearInterval(id);
  }, [userData.sobrietyDate]);

  // Pre-fill today's journal entry if it exists
  useEffect(() => {
    const today = new Date().toDateString();
    const entry = (userData.journalEntries || []).find(e => new Date(e.date).toDateString() === today);
    if (entry) setJournalText(entry.text);
  }, []);

  const today = new Date().toDateString();
  const journalPrompt = JOURNAL_PROMPTS[promptIndex];

  const shufflePrompt = () => {
    // Offset by 1..length-1 so the new prompt is never the one already shown.
    const offset = 1 + Math.floor(Math.random() * (JOURNAL_PROMPTS.length - 1));
    setPromptIndex(i => (i + offset) % JOURNAL_PROMPTS.length);
  };
  const moneySaved = elapsed.days * parseFloat(userData.dailyCost || 0);

  const isHabitDoneToday = id => (userData.habitLog?.[today] || []).includes(id);

  const toggleHabit = (habitId) => {
    const log = { ...(userData.habitLog || {}) };
    const todayLog = [...(log[today] || [])];
    const idx = todayLog.indexOf(habitId);
    if (idx > -1) todayLog.splice(idx, 1); else todayLog.push(habitId);
    log[today] = todayLog;
    onUpdateUser({ habitLog: log });
  };

  const addHabit = () => {
    if (!newHabit.trim()) { setHabitError('Give your habit a name first.'); return; }
    setHabitError('');
    const habits = [...(userData.habits || [])];
    habits.push({ id: Date.now(), name: newHabit.trim(), emoji: '✨' });
    onUpdateUser({ habits });
    setNewHabit('');
    setAddingHabit(false);
  };

  const removeHabit = id => onUpdateUser({ habits: (userData.habits || []).filter(h => h.id !== id) });

  const saveJournal = () => {
    if (!journalText.trim()) return;
    const entries = (userData.journalEntries || []).filter(e => new Date(e.date).toDateString() !== today);
    entries.unshift({ date: new Date().toISOString(), text: journalText.trim(), prompt: journalPrompt });
    onUpdateUser({ journalEntries: entries });
  };

  const deleteJournalEntry = (dateStr) => {
    const entries = (userData.journalEntries || []).filter(e => e.date !== dateStr);
    onUpdateUser({ journalEntries: entries });
  };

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
  const sectionLabels = ['Timer', 'Badges', 'Habits', 'Journal', 'Timeline'];

  return (
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      <h1 className="text-2xl font-bold text-white">My Progress</h1>

      {/* Section tabs */}
      <div className="grid grid-cols-5 bg-gray-900 rounded-xl p-1 gap-0.5">
        {sections.map((s, i) => (
          <button key={s} onClick={() => setActiveSection(s)}
            className={`py-2 rounded-lg text-xs font-semibold transition-all ${activeSection === s ? 'bg-emerald-500 text-white' : 'text-gray-400'}`}>
            {sectionLabels[i]}
          </button>
        ))}
      </div>

      {/* ── Timer ──────────────────────────────────────────── */}
      {activeSection === 'timer' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 border border-gray-700 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-emerald-400" />
              <p className="text-emerald-400 text-sm font-medium">Live Sobriety Counter</p>
            </div>
            <div className="text-7xl font-black text-white mb-2">{elapsed.days}</div>
            <div className="text-emerald-400 text-lg font-semibold mb-4">days</div>
            <div className="flex justify-center gap-3">
              {[{ val: pad(elapsed.hours), label:'HRS' }, { val: pad(elapsed.minutes), label:'MIN' }, { val: pad(elapsed.seconds), label:'SEC' }].map(({ val, label }) => (
                <div key={label} className="bg-gray-800 rounded-xl px-4 py-3 min-w-[60px]">
                  <div className="text-2xl font-bold text-white font-mono">{val}</div>
                  <div className="text-gray-500 text-xs mt-0.5">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="flex items-center gap-2 mb-2"><DollarSign className="w-4 h-4 text-green-400" /><p className="text-gray-400 text-xs font-medium">Total Saved</p></div>
              <p className="text-2xl font-bold text-green-400">${moneySaved.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="flex items-center gap-2 mb-2"><Activity className="w-4 h-4 text-blue-400" /><p className="text-gray-400 text-xs font-medium">This Week</p></div>
              <p className="text-2xl font-bold text-blue-400">${(Math.min(elapsed.days,7) * parseFloat(userData.dailyCost||0)).toFixed(2)}</p>
            </div>
          </div>

          {/* Compassionate relapse reset — history is kept, never erased */}
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 space-y-3">
            <p className="text-white text-sm font-semibold">Had a slip?</p>
            <p className="text-gray-400 text-xs leading-relaxed">A relapse doesn't erase your progress. Reset your date, keep your history, and note what you learned. One day at a time — starting again counts.</p>
            {!showRelapse ? (
              <button onClick={() => setShowRelapse(true)} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl text-sm font-medium transition-all">
                I relapsed — reset my date
              </button>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-gray-400 text-xs font-medium mb-1.5 block">New sobriety start date</label>
                  <input type="date" value={relapseDate} max={new Date().toISOString().slice(0, 10)} onChange={e => setRelapseDate(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="text-gray-400 text-xs font-medium mb-1.5 block">What did you learn? (optional)</label>
                  <textarea value={relapseLearned} onChange={e => setRelapseLearned(e.target.value)} rows={3}
                    placeholder="What triggered it? What will you do differently?"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 text-sm resize-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={confirmRelapse} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold">Start again</button>
                  <button onClick={() => setShowRelapse(false)} className="px-4 bg-gray-800 text-gray-300 rounded-xl text-sm">Cancel</button>
                </div>
              </div>
            )}
            {(userData.relapseHistory || []).length > 0 && (
              <div className="pt-3 border-t border-gray-800 space-y-1">
                <p className="text-gray-500 text-xs font-medium">Past resets (your history is kept)</p>
                {[...userData.relapseHistory].reverse().map((r, i) => (
                  <p key={i} className="text-gray-400 text-xs">
                    {new Date(r.date).toLocaleDateString()} — after {r.daysSober} {r.daysSober === 1 ? 'day' : 'days'} sober{r.learned ? `: ${r.learned}` : ''}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-1">Annual Savings Projection</p>
            <p className="text-3xl font-bold text-emerald-400">${(parseFloat(userData.dailyCost||0)*365).toLocaleString()}/yr</p>
            <p className="text-gray-500 text-xs mt-1">Based on ${userData.dailyCost}/day</p>
          </div>
        </div>
      )}

      {/* ── Milestones ─────────────────────────────────────── */}
      {activeSection === 'milestones' && (
        <div className="space-y-3">
          {nextMilestone && (
            <div className="bg-emerald-900/30 border border-emerald-700/40 rounded-xl p-4 flex items-center gap-3">
              <span className="text-3xl">{nextMilestone.emoji}</span>
              <div>
                <p className="text-emerald-400 text-xs font-medium">Next milestone</p>
                <p className="text-white font-semibold">{nextMilestone.label}</p>
                <p className="text-gray-400 text-xs">{nextMilestone.days - elapsed.days} days away</p>
              </div>
            </div>
          )}
          {MILESTONES.map(m => {
            const earned = elapsed.days >= m.days;
            return (
              <div key={m.days} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${earned ? 'bg-gray-800 border-emerald-700/50 milestone-pop' : 'bg-gray-900/50 border-gray-800 opacity-50'}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${earned ? 'bg-gray-700' : 'bg-gray-800'}`}>
                  {earned ? m.emoji : '🔒'}
                </div>
                <div className="flex-1">
                  <p className={`font-semibold ${earned ? 'text-white' : 'text-gray-500'}`}>{m.label}</p>
                  <p className="text-gray-400 text-xs">{m.desc}</p>
                </div>
                {earned && <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center"><Check className="w-3.5 h-3.5 text-white" /></div>}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Habits ─────────────────────────────────────────── */}
      {activeSection === 'habits' && (
        <div className="space-y-3">
          <div className="bg-gray-900 rounded-xl p-3 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Today's Progress</p>
            <p className="text-white font-semibold text-sm">{doneToday} / {habits.length} completed</p>
            <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${habits.length ? (doneToday / habits.length) * 100 : 0}%` }} />
            </div>
          </div>

          {habits.map(habit => {
            const done = isHabitDoneToday(habit.id);
            const streak = getStreak(habit.id, userData.habitLog);
            return (
              <div key={habit.id} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${done ? 'bg-emerald-900/30 border-emerald-700/40' : 'bg-gray-900 border-gray-800'}`}>
                <button
                  onClick={() => toggleHabit(habit.id)}
                  aria-label={`${done ? 'Mark not done' : 'Mark done'}: ${habit.name}`}
                  aria-pressed={done}
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${done ? 'bg-emerald-500 border-emerald-500' : 'border-gray-600 hover:border-emerald-500'}`}
                >
                  {done && <Check className="w-4 h-4 text-white" />}
                </button>
                <span className="text-xl">{habit.emoji}</span>
                <div className="flex-1">
                  <span className={`font-medium text-sm ${done ? 'text-emerald-300 line-through decoration-emerald-700' : 'text-white'}`}>{habit.name}</span>
                  {streak > 0 && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span className="text-orange-400 text-xs font-semibold">{streak} day streak</span>
                    </div>
                  )}
                </div>
                <button onClick={() => removeHabit(habit.id)} aria-label={`Delete habit: ${habit.name}`} className="text-gray-400 hover:text-gray-400 flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}

          {addingHabit ? (
            <div className="bg-gray-900 rounded-xl border border-gray-700 p-4 space-y-3">
              <input
                type="text" value={newHabit} onChange={e => { setNewHabit(e.target.value); setHabitError(''); }}
                placeholder="Habit name..." autoFocus onKeyDown={e => e.key === 'Enter' && addHabit()}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
              {habitError && <p className="text-red-400 text-xs" role="alert">{habitError}</p>}
              <div className="flex gap-2">
                <button onClick={addHabit} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold">Add</button>
                <button onClick={() => setAddingHabit(false)} className="px-4 bg-gray-800 text-gray-300 rounded-lg text-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setAddingHabit(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-gray-700 text-gray-400 hover:border-emerald-500 hover:text-emerald-400 transition-all">
              <Plus className="w-4 h-4" /> Add Custom Habit
            </button>
          )}
        </div>
      )}

      {/* ── Journal ────────────────────────────────────────── */}
      {activeSection === 'journal' && (
        <div className="space-y-4">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <p className="text-white text-sm font-semibold">Today's Entry</p>
              <span className="text-gray-500 text-xs ml-auto">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-gray-400 text-xs leading-relaxed">Today's prompt — just a suggestion. Or write about anything on your mind.</p>
              <button
                onClick={shufflePrompt}
                aria-label="Show a different journal prompt"
                className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all flex-shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Another prompt
              </button>
            </div>
            <p className="text-purple-300 text-sm italic">{journalPrompt}</p>
            <textarea
              value={journalText}
              onChange={e => setJournalText(e.target.value)}
              placeholder="Write whatever's on your mind — the prompt is just a starting point..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-purple-500 resize-none"
              rows={5}
            />
            <button
              onClick={saveJournal}
              disabled={!journalText.trim()}
              className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${journalText.trim() ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'bg-gray-800 text-gray-400 cursor-not-allowed'}`}
            >
              Save Entry
            </button>
          </div>

          {/* Past entries */}
          {(userData.journalEntries || []).filter(e => new Date(e.date).toDateString() !== today).length > 0 && (
            <div className="space-y-2">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">Past Entries</p>
              {(userData.journalEntries || [])
                .filter(e => new Date(e.date).toDateString() !== today)
                .map(entry => (
                  <div key={entry.date} className="bg-gray-900 rounded-xl border border-gray-800">
                    <button
                      onClick={() => setExpandedEntry(expandedEntry === entry.date ? null : entry.date)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-gray-500" />
                        <span className="text-gray-300 text-sm">{formatJournalDate(entry.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-xs">{entry.text.length > 40 ? entry.text.slice(0, 40) + '…' : ''}</span>
                        <span className="text-gray-500 text-xs">{expandedEntry === entry.date ? '▲' : '▼'}</span>
                      </div>
                    </button>
                    {expandedEntry === entry.date && (
                      <div className="px-4 pb-4 space-y-3 border-t border-gray-800 pt-3">
                        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">{entry.text}</p>
                        <button
                          onClick={() => deleteJournalEntry(entry.date)}
                          className="text-red-500 text-xs hover:text-red-400 transition-colors"
                        >
                          Delete entry
                        </button>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {!(userData.journalEntries?.length) && (
            <p className="text-gray-400 text-sm text-center py-4">No past entries yet. Start writing!</p>
          )}
        </div>
      )}

      {/* ── Withdrawal Timeline ─────────────────────────────── */}
      {activeSection === 'withdrawal' && (
        <div className="space-y-3">
          <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl p-3">
            <p className="text-blue-300 text-xs">General guidance only — varies by substance and individual. Always consult a medical professional.</p>
          </div>
          {WITHDRAWAL_STAGES.map(stage => {
            const c = COLOR_MAP[stage.color];
            return (
              <div key={stage.phase} className={`rounded-xl border p-4 ${c.bg} ${c.border}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full ${c.dot}`} />
                  <span className={`text-xs font-semibold uppercase tracking-wide ${c.text}`}>{stage.phase}</span>
                </div>
                <p className="text-white font-semibold mb-2">{stage.title}</p>
                <ul className="space-y-1 mb-3">
                  {stage.symptoms.map(s => (
                    <li key={s} className="text-gray-300 text-xs flex items-start gap-1.5">
                      <span className="mt-1 w-1 h-1 rounded-full bg-gray-500 flex-shrink-0" />{s}
                    </li>
                  ))}
                </ul>
                <p className="text-gray-400 text-xs italic">{stage.note}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
