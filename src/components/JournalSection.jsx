import React, { useState, useEffect } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';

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
    const entries = (userData.journalEntries || []).filter(e => new Date(e.date).toDateString() !== today);
    entries.unshift({ date: new Date().toISOString(), text: journalText.trim(), prompt: journalPrompt });
    onUpdateUser({ journalEntries: entries });
  };

  const deleteJournalEntry = (dateStr) => {
    const entries = (userData.journalEntries || []).filter(e => e.date !== dateStr);
    onUpdateUser({ journalEntries: entries });
  };

  return (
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
  );
}
