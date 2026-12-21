import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Clock, X } from 'lucide-react';

export const CRAVING_JOURNAL_PROMPTS = {
  stress: 'What was piling up on me, and what is one small thing I can set down tonight?',
  bored: 'What did I do with the empty time, and what could fill it next time?',
  social: 'What was hard about being around other people today, and what helped me hold my line?',
  sad: 'What was I grieving or missing today, and what comfort actually helped?',
  angry: 'What was underneath the anger, and what do I actually need?',
  lonely: 'Who could I reach for next time the quiet gets loud?',
  celebrate: 'What good thing happened, and how did I honor it without using?',
  pain: 'How did I care for my body today, and what relief is safe for me?',
  insomnia: 'What was my mind chewing on in the dark, and what can wait until morning?',
  habit: 'What cue fired today, and what new routine do I want in its place?',
};

export default function CravingFollowUp({ userData, onUpdateUser, onNavigate }) {
  const followUp = userData?.cravingFollowUp;
  const [now, setNow] = useState(Date.now());
  const [intensity, setIntensity] = useState(5);
  const notifiedFor = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const due = followUp?.dueAt && new Date(followUp.dueAt).getTime() <= now;

  useEffect(() => {
    if (!due || notifiedFor.current === followUp.dueAt) return;
    notifiedFor.current = followUp.dueAt;
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('RecoverWell check-in', {
          body: 'How is that craving now? A quick check-in can help.',
        });
      }
    } catch {
      // In-app prompt below is the fallback; never block on notifications.
    }
  }, [due, followUp?.dueAt]);

  if (!due) return null;

  const prompt = CRAVING_JOURNAL_PROMPTS[followUp.trigger]
    || 'What helped me through that craving, and what do I want to remember next time?';

  const saveUpdate = () => {
    const entry = {
      date: new Date().toISOString(),
      trigger: followUp.trigger,
      intensity,
      startIntensity: followUp.startIntensity ?? null,
      endIntensity: intensity,
      action: 'Aftercare follow-up',
      outcome: 'follow-up',
    };
    onUpdateUser({
      cravingLog: [...(userData.cravingLog || []), entry],
      cravingFollowUp: null,
    });
  };

  const snooze = () => {
    onUpdateUser({
      cravingFollowUp: {
        ...followUp,
        dueAt: new Date(Date.now() + 15 * 60000).toISOString(),
      },
    });
    setNow(Date.now());
  };

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md bg-gray-900 border border-purple-700/50 rounded-2xl p-4 space-y-3 shadow-2xl fade-in" role="dialog" aria-label="Craving follow-up check-in">
      <div className="flex items-start gap-2">
        <Clock className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-semibold">How is that craving now?</p>
          <p className="text-gray-400 text-xs mt-0.5">No judgment either way — checking in is the win.</p>
        </div>
        <button
          onClick={() => onUpdateUser({ cravingFollowUp: null })}
          aria-label="Dismiss follow-up"
          className="text-gray-500 hover:text-gray-300 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <label className="flex items-center gap-3 text-xs text-gray-400">
        <span className="w-28 flex-shrink-0">Intensity now: {intensity}/10</span>
        <input
          type="range" min="1" max="10" value={intensity}
          onChange={e => setIntensity(Number(e.target.value))}
          aria-label="Craving intensity now"
          className="flex-1 accent-purple-500"
        />
      </label>

      <div className="bg-purple-900/20 border border-purple-700/30 rounded-xl p-3">
        <p className="text-purple-300 text-xs italic leading-relaxed">Journal prompt: {prompt}</p>
        <button
          onClick={() => onNavigate && onNavigate('tools', 'journal')}
          className="mt-2 flex items-center gap-1.5 text-purple-300 hover:text-purple-200 text-xs font-semibold"
        >
          <BookOpen className="w-3.5 h-3.5" /> Open Journal
        </button>
      </div>

      <div className="flex gap-2">
        <button onClick={snooze} className="px-3 py-2.5 bg-gray-800 text-gray-300 rounded-xl text-xs font-medium">
          Snooze 15 min
        </button>
        <button
          onClick={saveUpdate}
          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" /> Save check-in
        </button>
      </div>
    </div>
  );
}
