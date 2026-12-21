import React, { useState, useEffect } from 'react';
import { BookOpen, RefreshCw, Star, ChevronDown } from 'lucide-react';
import { StarMascot } from './zeno/Art';
import { awardXP } from '../lib/zeno';
import { SparkleBurst } from './zeno/Alive';

// Original mission lines tying the log to the daily affirmation.
const LOG_SIGNALS = [
  'Signal for today: small honest entries steer big journeys.',
  'Signal for today: you showed up. That is the mission working.',
  'Signal for today: progress, not perfection — log it as it is.',
  'Signal for today: future you is reading this with gratitude.',
  'Signal for today: one orbit at a time, Captain.',
];

function logStreak(entries) {
  const days = new Set((entries || []).map(e => new Date(e.date).toDateString()));
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { streak += 1; d.setDate(d.getDate() - 1); }
  return streak;
}

function formatJournalDate(isoStr) {
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export const JOURNAL_PROMPTS = [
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

export function getDailyJournalPromptIndex() {
  return Math.floor(Date.now() / 86400000) % JOURNAL_PROMPTS.length;
}

export default function JournalSection({ userData, onUpdateUser, promptIndex: controlledPromptIndex, onPromptIndexChange }) {
  const [journalText, setJournalText] = useState('');
  const [internalPromptIndex, setInternalPromptIndex] = useState(getDailyJournalPromptIndex);
  const [expandedEntry, setExpandedEntry] = useState(null);
  const [justSaved, setJustSaved] = useState(false);
  const [saveBurst, setSaveBurst] = useState(0);
  const promptIndex = controlledPromptIndex ?? internalPromptIndex;
  const setPromptIndex = (updater) => {
    const next = typeof updater === 'function' ? updater(promptIndex) : updater;
    if (onPromptIndexChange) onPromptIndexChange(next);
    else setInternalPromptIndex(next);
  };

  const today = new Date().toDateString();
  const journalPrompt = JOURNAL_PROMPTS[promptIndex];

  // Pre-fill today's journal entry if it exists
  useEffect(() => {
    const entry = (userData.journalEntries || []).find(e => new Date(e.date).toDateString() === today);
    if (entry) setJournalText(entry.text);
  }, []);

  const shufflePrompt = () => {
    // Offset by 1..length-1 so the new prompt is never the one already shown.
    const offset = 1 + Math.floor(Math.random() * (JOURNAL_PROMPTS.length - 1));
    setPromptIndex(i => (i + offset) % JOURNAL_PROMPTS.length);
  };

  const saveJournal = () => {
    if (!journalText.trim()) return;
    const isFirstToday = !(userData.journalEntries || []).some(e => new Date(e.date).toDateString() === today);
    const entries = (userData.journalEntries || []).filter(e => new Date(e.date).toDateString() !== today);
    entries.unshift({ date: new Date().toISOString(), text: journalText.trim(), prompt: journalPrompt });
    onUpdateUser({ journalEntries: entries });
    // XP hook: existing zeno-xp event (App listens + persists zenoXP).
    // First entry of the day only, so editing never farms XP.
    if (isFirstToday) awardXP(10, "Captain's Log entry");
    setJustSaved(true);
    setSaveBurst((n) => n + 1);
    setTimeout(() => setJustSaved(false), 2600);
  };

  const streak = logStreak(userData.journalEntries);
  const signal = LOG_SIGNALS[new Date().getDate() % LOG_SIGNALS.length];

  const deleteJournalEntry = (dateStr) => {
    const entries = (userData.journalEntries || []).filter(e => e.date !== dateStr);
    onUpdateUser({ journalEntries: entries });
  };

  return (
    <div className="space-y-4">
      <div className="zeno-card-in bg-white/[0.08] backdrop-blur rounded-[28px] border border-white/15 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-[#B8A9E8]" />
          <p className="min-w-0 break-words text-white text-sm font-extrabold">Captain's Log · today's entry</p>
          {streak > 0 && (
            <span className="ml-auto flex max-w-full items-center gap-1 rounded-full border border-[#F6C453]/40 bg-[#F6C453]/15 px-2.5 py-1 text-center text-[11px] font-extrabold text-[#F6C453]"
              aria-label={`${streak} day logging streak`}>
              <span key={streak} className="alive-face-bounce inline-flex"><Star className="w-3 h-3" fill="#F6C453" /></span> {streak}-day streak
            </span>
          )}
          <span className={`${streak > 0 ? '' : 'ml-auto '}text-[#A79BCB] text-xs font-bold`}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        </div>
        <p className="break-words text-[#F7C8C8] text-xs font-bold">{signal}</p>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="min-w-[150px] flex-1 break-words text-[#C9C2E0] text-xs leading-relaxed">Today's transmission prompt — just a suggestion. Or write about anything on your mind.</p>
          <button
            onClick={shufflePrompt}
            aria-label="Show a different journal prompt"
            className="alive-press flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-white/10 px-2.5 py-1.5 text-xs font-medium text-[#E3DEF5] transition-all hover:bg-white/20"
          >
            <span key={promptIndex} className="alive-wiggle inline-flex"><RefreshCw className="w-3.5 h-3.5" /></span> Another prompt
          </button>
        </div>
        <p key={promptIndex} className="alive-msg-pop break-words text-[#D6CBF7] text-sm font-semibold italic">{journalPrompt}</p>
        <textarea
          value={journalText}
          onChange={e => setJournalText(e.target.value)}
          placeholder="Log whatever's on your mind, Captain — the prompt is just a starting point..." aria-label="Journal entry text"
          className="w-full min-w-0 resize-none rounded-[24px] border border-white/15 bg-white/10 px-3 py-3 text-base text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none"
          rows={5}
        />
        <div className="relative">
          {justSaved && (
            <>
              <SparkleBurst key={saveBurst} />
              {[['8%', '-16px', '0ms'], ['28%', '-30px', '90ms'], ['50%', '-38px', '180ms'], ['72%', '-30px', '270ms'], ['92%', '-16px', '360ms']].map(([x, y, d]) => (
                <span key={d} aria-hidden="true" className="alive-sparkle pointer-events-none" style={{ '--x': x, '--y': y, '--d': d }} />
              ))}
            </>
          )}
          <button
            onClick={saveJournal}
            disabled={!journalText.trim()}
            className={`alive-press w-full min-h-[48px] py-2.5 rounded-[24px] font-extrabold text-sm transition-all active:scale-[0.98] ${journalText.trim() ? 'hover:brightness-110' : 'bg-white/10 text-[#C9C2E0] cursor-not-allowed'}`}
            style={journalText.trim() ? { background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' } : undefined}
          >
            <span key={justSaved ? 'saved' : 'save'} className="alive-msg-pop inline-block">{justSaved ? 'Logged to the ship ✦' : "Save to Captain's Log"}</span>
          </button>
        </div>
        {justSaved && <p className="alive-msg-pop text-[#8FE3B0] text-xs font-bold text-center" role="status">Entry saved. Future you says thanks.</p>}
      </div>

      {/* Past entries */}
      {(userData.journalEntries || []).filter(e => new Date(e.date).toDateString() !== today).length > 0 && (
        <div className="alive-stagger space-y-2">
          <p className="text-[#C9C2E0] text-xs font-black uppercase tracking-[0.18em]">Past transmissions</p>
          {(userData.journalEntries || [])
            .filter(e => new Date(e.date).toDateString() !== today)
            .map(entry => (
              <div key={entry.date} className="alive-lift bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/10">
                <button
                  onClick={() => setExpandedEntry(expandedEntry === entry.date ? null : entry.date)}
                  aria-expanded={expandedEntry === entry.date}
                  aria-label={`Journal entry from ${formatJournalDate(entry.date)}`}
                  className="alive-press flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="flex shrink-0 items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#A79BCB]" />
                    <span className="text-[#E3DEF5] text-sm">{formatJournalDate(entry.date)}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                    <span className="min-w-0 truncate text-right text-[#C9C2E0] text-xs">{entry.text.length > 40 ? entry.text.slice(0, 40) + '…' : ''}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#A79BCB] transition-transform ${expandedEntry === entry.date ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {expandedEntry === entry.date && (
                  <div className="alive-msg-pop px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
                    {entry.prompt && <p className="break-words text-[#B8A9E8] text-xs font-semibold italic [overflow-wrap:anywhere]">Prompt: {entry.prompt}</p>}
                    <p className="whitespace-pre-wrap break-words text-[#EDE9FB] text-sm leading-relaxed [overflow-wrap:anywhere]">{entry.text}</p>
                    <button
                      onClick={() => deleteJournalEntry(entry.date)}
                      className="alive-press min-h-[44px] px-2 text-[#FF9E9E] text-xs font-bold hover:text-[#FFC4C4] transition-colors" aria-label={`Delete journal entry from ${formatJournalDate(entry.date)}`}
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
        <div className="flex flex-col items-center gap-1 py-3 text-center">
          <div className="alive-face-bounce"><StarMascot size={76} className="zeno-bob h-auto max-w-full" /></div>
          <p className="max-w-full break-words text-[#C9C2E0] text-sm font-semibold">No transmissions yet, Captain. Your first log entry starts the constellation.</p>
        </div>
      )}
    </div>
  );
}
