import React, { useState, useEffect } from 'react';
import { Zap, Brain, BarChart2, Wind, Shield, ArrowLeft, ChevronRight, Check, RefreshCw, Heart, Phone, MessageSquare, MapPin, Timer, Play, Pause, X, Plus, Trash2, BookOpen, Clock, Search, Sparkles } from 'lucide-react';
import Affirmations from '../components/Affirmations';
import PhotoDiary from '../components/PhotoDiary';
import JournalSection from '../components/JournalSection';
import { CRAVING_JOURNAL_PROMPTS } from '../components/CravingFollowUp';
import Games from '../components/zeno/Games';
import { gameById } from '../lib/zeno';
import { Planet, Astronaut } from '../components/zeno/Art';
import { SparkleBurst } from '../components/zeno/Alive';

const SPARKLE_SPOTS = [[6, 10, 0], [88, 6, 0.3], [12, 82, 0.6], [92, 78, 0.15], [50, 2, 0.45]];
function AliveSparkles() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SPARKLE_SPOTS.map(([x, y, d], i) => (
        <span key={i} className="alive-sparkle" style={{ '--x': `${x}%`, '--y': `${y}%`, '--d': `${d}s` }} />
      ))}
    </span>
  );
}

// ─── Craving Manager ───────────────────────────────────────────────────────────
const CRAVING_TRIGGERS = [
  { id: 'stress', sector: 'Pressure Sector', label: 'I\'m stressed or overwhelmed', emoji: '😤', feelsLike: 'Racing thoughts, tight chest, everything feels urgent' },
  { id: 'bored', sector: 'Flat-Drift Sector', label: 'I\'m bored', emoji: '😑', feelsLike: 'Restless and flat, scrolling with nothing landing' },
  { id: 'social', sector: 'Crowd-Gravity Sector', label: 'Social pressure or situation', emoji: '👥', feelsLike: 'Everyone else is using, and saying no feels awkward' },
  { id: 'sad', sector: 'Heavy-Weather Sector', label: 'I\'m sad or depressed', emoji: '😢', feelsLike: 'Heavy, empty, or numb — wanting the feeling to stop' },
  { id: 'angry', sector: 'Solar-Flare Sector', label: 'I\'m angry or frustrated', emoji: '😠', feelsLike: 'Hot, tense, replaying what happened on a loop' },
  { id: 'lonely', sector: 'Quiet-Orbit Sector', label: 'I\'m feeling lonely', emoji: '🥺', feelsLike: 'Alone with your thoughts, wanting connection or escape' },
  { id: 'celebrate', sector: 'Bright-Event Sector', label: 'Something good happened', emoji: '🎉', feelsLike: 'Good news or a win, and using feels like the reward' },
  { id: 'pain', sector: 'Body-Signal Sector', label: 'I\'m in physical pain', emoji: '🤕', feelsLike: 'Body hurts and you just want relief right now' },
  { id: 'insomnia', sector: 'Night-Watch Sector', label: 'I can\'t sleep', emoji: '😴', feelsLike: 'Wide awake, mind won\'t shut off, clock-watching' },
  { id: 'habit', sector: 'Old-Route Sector', label: 'It\'s a habitual time/place', emoji: '🔄', feelsLike: 'Same time, same place — your brain expects the old routine' },
];

const CRAVING_TOOLS = {
  stress: {
    title: 'Stress Relief Toolkit',
    definition: "Stress cravings hit when life feels like too much at once and your brain wants a fast off-switch. The urge is usually less about wanting to use and more about wanting the pressure to stop for a minute.",
    examples: [
      "Your jaw or shoulders are clenched and you didn't notice until now",
      "Thoughts like 'I can't handle this' or 'I just need a break from my own head'",
      "A bill, a shift at work, a hard conversation — then the craving shows up right after",
      "Snapping at people over small things because you're already maxed out",
    ],
    steps: [
      'Stop. Take 5 slow, deep breaths — in for 4 counts, hold for 4, out for 6.',
      'Name 3 things in the room you can see. This anchors you to the present.',
      'Ask yourself: "Will using actually solve this stress, or just delay it?"',
      'Write down the stressor in one sentence. Problems feel smaller on paper.',
      'Call someone you trust and share what\'s going on.',
      'Remind yourself: this feeling is temporary. It will pass in 15-30 minutes.',
    ],
  },
  bored: {
    title: 'Beat the Boredom',
    definition: "Boredom cravings come from an understimulated brain looking for a spark. Nothing is wrong exactly — everything just feels flat, and using used to be the fastest way to feel something.",
    examples: [
      "Scrolling your phone for an hour without actually seeing anything",
      "Pacing, opening the fridge, checking the same apps over and over",
      "Thoughts like 'there's nothing to do' even when there are options",
      "A quiet evening with no plans, and the silence itself feels itchy",
    ],
    steps: [
      'Boredom is a signal — your brain is ready for something new.',
      'Stand up and move. Walk around the block, do 10 push-ups, stretch.',
      'Text a friend you\'ve been meaning to reach out to.',
      'Pick up something creative: draw, write, play music.',
      'Watch a documentary or read something genuinely interesting.',
      'Plan something to look forward to — even something small tomorrow.',
    ],
  },
  social: {
    title: 'Navigate Social Pressure',
    definition: "Social cravings show up around other people who are using, or places where you used to use. It's part wanting to fit in, part your brain remembering the old routine in that setting.",
    examples: [
      "Friends passing something around and all eyes landing on you",
      "Feeling like the odd one out holding a soda while everyone else is lit",
      "Thoughts like 'one time won't hurt' or 'they'll think I'm judging them'",
      "Being back at a bar, party, or someone's place where you always used",
    ],
    steps: [
      'You have the right to say no. You don\'t owe anyone an explanation.',
      'Prepare a simple phrase: "No thanks, I\'m good." Practice it now.',
      'If pressure continues, create distance — step away, use the bathroom, leave.',
      'Remember: real friends respect your sobriety.',
      'Have your sponsor or support person\'s number ready to call.',
      'Ask yourself: is this environment safe for my recovery right now?',
    ],
  },
  sad: {
    title: 'Working Through Sadness',
    definition: "Sadness cravings are about escape — the feeling is heavy and using promises a quick lift or numbness. Sadness itself is normal in recovery; if low mood sticks around or gets worse, talking to a doctor, therapist, or hotline is a strength, not a failure.",
    examples: [
      "A heavy chest, low energy, wanting to stay in bed or cancel everything",
      "Thoughts like 'what's the point' or 'I just don't want to feel this'",
      "Crying, or feeling too numb to cry",
      "A loss, bad news, or a memory hitting out of nowhere",
    ],
    steps: [
      'Sadness is valid. Allow yourself to feel it without acting on it.',
      'Using won\'t erase sadness — it will come back stronger after.',
      'Write about what\'s making you sad. Getting it out helps.',
      'Reach out to someone — a friend, your sponsor, or a hotline.',
      'Watch or listen to something that genuinely comforts you.',
      'Remind yourself: you\'ve survived every hard day so far.',
    ],
  },
  angry: {
    title: 'Managing Anger',
    definition: "Anger cravings flare when you feel wronged, disrespected, or trapped — and using feels like a way to cool down or get back control. The urge often peaks fast and fades faster than it feels like it will.",
    examples: [
      "Heat in your face, tight fists, heart pounding",
      "Replaying the argument word for word, thinking of what you should have said",
      "Thoughts like 'screw it' or 'why should I even try'",
      "An urge to text, confront, or do something you'll regret in an hour",
    ],
    steps: [
      'STOP. Do not make any decisions right now.',
      'Leave the triggering environment if you can.',
      'Do something physical: sprint, punch a pillow, do push-ups.',
      'Write out everything you\'re angry about — uncensored.',
      'After cooling down, identify the real need behind the anger.',
      'Talk to someone safe about what happened.',
    ],
  },
  lonely: {
    title: 'Coping with Loneliness',
    definition: "Loneliness cravings grow in isolation — no one's around, no one's checking in, and using used to fill that space or was the company itself. It's one of the most common relapse triggers there is.",
    examples: [
      "A quiet house and nobody to call, or feeling like a burden if you do",
      "Seeing other people together online and feeling left out of life",
      "Thoughts like 'nobody would notice' or 'what's the difference'",
      "Weekends, holidays, or late nights when the day has no structure",
    ],
    steps: [
      'Loneliness is one of the biggest relapse triggers. Take it seriously.',
      'Reach out to one person right now — text, call, or go see them.',
      'Go somewhere with people: a coffee shop, library, or meeting.',
      'Find an online recovery community or forum.',
      'Volunteer or attend a group activity in your area.',
      'Remember: connection is available. You just have to reach for it.',
    ],
  },
  celebrate: {
    title: 'Celebrate Without Using',
    definition: "Celebration cravings are sneaky — something good happens and your brain links reward with using, because that's how celebrations used to work. Feeling this doesn't mean you're doing recovery wrong.",
    examples: [
      "A paycheck, promotion, clean test, or good news — and the first thought is to party",
      "Thoughts like 'I earned this' or 'I can handle just one now'",
      "Friends saying 'come on, we're celebrating you'",
      "A milestone day where pride and the urge show up at the same time",
    ],
    steps: [
      'Positive events can trigger cravings too — that\'s completely normal.',
      'Plan a sober reward in advance for good moments.',
      'Share your good news with your sober support network.',
      'Reframe: "I can feel this joy fully because I\'m sober."',
      'Treat yourself to something meaningful: a meal, experience, or purchase.',
      'Let this moment remind you why sobriety is worth it.',
    ],
  },
  pain: {
    title: 'Managing Physical Pain',
    definition: "Pain cravings are your body asking for relief, and old habits offering the fastest version of it. Pain deserves real treatment — telling your doctor or care team you're in recovery helps them find options that are safe for you.",
    examples: [
      "A back, tooth, or injury that won't let you focus on anything else",
      "Thoughts like 'I can't take another night of this'",
      "Being offered painkillers, or knowing where you could get something",
      "Pain spiking after work, exercise, or a long day on your feet",
    ],
    steps: [
      'Contact your doctor about non-addictive pain management options.',
      'Try ice/heat, stretching, or over-the-counter pain relief.',
      'Practice guided meditation focused on pain tolerance.',
      'Distract with absorbing activities: TV, games, conversations.',
      'Tell your care team you are in recovery — they can help.',
      'Use a non-opioid pain management plan if you don\'t have one.',
    ],
  },
  insomnia: {
    title: 'Sleep Without Substances',
    definition: "Insomnia cravings hit when you're exhausted but wired, and using feels like the only off-switch for your brain. Sleep trouble is very common in early recovery and usually improves; if it drags on, a doctor can help with safe options.",
    examples: [
      "Lying awake replaying the day, or dreading tomorrow",
      "Watching the clock: 1 a.m., 2 a.m., 3 a.m.",
      "Thoughts like 'if I just had something, I'd finally sleep'",
      "Being tired all day, then wide awake the second your head hits the pillow",
    ],
    steps: [
      'Put your phone away 30 minutes before bed.',
      'Do the 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s.',
      'Keep your sleep environment cool and dark.',
      'Try progressive muscle relaxation — tense and release each muscle group.',
      'Don\'t lie in bed awake for more than 20 minutes — get up and read.',
      'Sleep struggles are common in early recovery and do improve.',
    ],
  },
  habit: {
    title: 'Breaking the Habit Loop',
    definition: "Habit cravings aren't about feelings — they're about cues. A time, place, person, or routine your brain wired to using, firing automatically before you've even decided anything.",
    examples: [
      "Driving past an old spot and your hands almost turn the wheel themselves",
      "Finishing work, eating a meal, or getting in the car — the old 'now' moment",
      "Thoughts that feel automatic, like 'this is just what I do at this time'",
      "Payday, Friday night, or the same chair, porch, or parking lot as before",
    ],
    steps: [
      'You\'ve identified a trigger. That\'s already a huge step.',
      'Change your environment — move to a different room or location.',
      'Replace the ritual: same time, different (healthy) activity.',
      'Set a 15-minute timer. Cravings peak and then subside.',
      'Call your sponsor or support person.',
      'Remind yourself: the craving is just your brain\'s old programming. It can be rewired.',
    ],
  },
};

// ─── Craving Manager helpers ───────────────────────────────────────────────────
const HALT_ITEMS = [
  { id: 'hungry', label: 'Hungry', emoji: '🍽️', suggestion: 'Eat something real and drink water. Low fuel makes cravings louder.' },
  { id: 'angry', label: 'Angry', emoji: '😠', suggestion: 'Cool down first: step away, move your body, breathe slow before deciding anything.' },
  { id: 'lonely', label: 'Lonely', emoji: '🥺', suggestion: 'Reach out to one person right now — sponsor, friend, or a meeting. Connection beats isolation.' },
  { id: 'tired', label: 'Tired', emoji: '😴', suggestion: 'Rest if you can, even 20 minutes lying down. Exhaustion makes every urge feel bigger.' },
];

const DISTRACT_ACTIVITIES = [
  { id: 'walk', label: 'Walk around the block', emoji: '🚶', minutes: 10 },
  { id: 'cold', label: 'Cold water on face / ice in hands', emoji: '🧊', minutes: 2 },
  { id: 'music', label: 'One song, full volume, move', emoji: '🎵', minutes: 4 },
  { id: 'pushups', label: 'Push-ups or squats, any amount', emoji: '💪', minutes: 3 },
  { id: 'shower', label: 'Shower and change clothes', emoji: '🚿', minutes: 10 },
  { id: 'text', label: 'Text someone safe', emoji: '💬', minutes: 5 },
  { id: 'tidy', label: 'Tidy one small spot', emoji: '🧹', minutes: 5 },
  { id: 'tea', label: 'Make tea or a snack slowly', emoji: '🍵', minutes: 7 },
];

function dialNumber(phone) {
  const trimmed = (phone || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

function formatCountdown(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function CountdownTimer({ durationOptions, defaultMinutes, breathing = false, onFinish, finishLabel }) {
  const [total, setTotal] = useState(defaultMinutes * 60);
  const [remaining, setRemaining] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && remaining === 0) {
      setRunning(false);
      setFinished(true);
      if (onFinish) onFinish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, remaining]);

  const elapsed = total - remaining;
  const breathPhase = elapsed % 14;
  const breathCue = breathPhase < 4 ? 'Breathe in… 2… 3… 4' : breathPhase < 8 ? 'Hold… 2… 3… 4' : 'Breathe out slow… 2… 3… 4… 5… 6';
  const started = remaining < total || running || finished;

  const reset = (minutes) => {
    const secs = (minutes || total / 60) * 60;
    setTotal(secs);
    setRemaining(secs);
    setRunning(false);
    setFinished(false);
  };

  return (
    <div className="space-y-3">
      {durationOptions && !started && (
        <div className="flex flex-wrap gap-2">
          {durationOptions.map(min => (
            <button
              key={min}
              onClick={() => reset(min)}
              aria-pressed={total === min * 60}
              className={`alive-press min-h-[44px] px-4 py-2 rounded-full border text-xs font-extrabold transition-all active:scale-95 ${total === min * 60 ? 'alive-count-pop bg-cyan-400 border-cyan-300 text-[#102A43]' : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-cyan-400/60'}`}
            >
              {min} min
            </button>
          ))}
        </div>
      )}
      <p className="break-words text-center text-3xl font-black tabular-nums text-white min-[390px]:text-4xl" aria-live="off">{formatCountdown(remaining)}</p>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className="alive-progress-fill h-full bg-gradient-to-r from-cyan-400 to-pink-300 rounded-full transition-all" style={{ width: `${total ? (elapsed / total) * 100 : 0}%` }} />
      </div>
      {breathing && running && <p key={breathCue} className="alive-msg-pop text-pink-200 text-sm font-bold text-center" aria-live="polite">{breathCue}</p>}
      {finished && (
        <p className="alive-msg-pop relative text-emerald-400 text-sm text-center font-medium" role="status">
          {finishLabel || 'Time is up. Notice how the craving feels now — it usually peaks, then fades.'}
        </p>
      )}
      <div className="flex gap-2">
        {!finished && (
          <button
            onClick={() => setRunning(r => !r)}
            className="alive-press alive-lift flex min-h-[44px] min-w-[130px] flex-1 items-center justify-center gap-2 rounded-3xl bg-emerald-500 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-600"
          >
            {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> {started ? 'Resume' : 'Start'}</>}
          </button>
        )}
        {started && (
          <button onClick={() => reset()} className="alive-press flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-3xl bg-gray-800 px-4 py-2.5 text-sm text-gray-300">
            <X className="w-4 h-4" /> {finished ? 'Reset' : 'Cancel'}
          </button>
        )}
      </div>
    </div>
  );
}

function UrgeWave() {
  return (
    <div className="space-y-3">
      <div className="relative h-32 rounded-3xl bg-cyan-900/20 border border-cyan-700/30 overflow-hidden" aria-hidden="true">
        <svg className="urge-wave absolute bottom-0 left-0 w-[112%] h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path d="M0,95 C50,55 90,125 140,85 C190,45 230,120 280,80 C330,40 370,110 400,85 L400,140 L0,140 Z" fill="rgba(103,215,232,0.45)" />
          <path d="M0,110 C60,75 110,135 170,100 C230,65 280,130 340,95 C370,78 390,100 400,95 L400,140 L0,140 Z" fill="rgba(242,169,184,0.40)" />
        </svg>
        <p className="absolute top-2 left-0 right-0 text-center text-cyan-100 text-xs font-extrabold">Rise · Peak · Fall</p>
      </div>
      <p className="text-gray-300 text-sm leading-relaxed">
        Breathe with the wave: <span className="text-white font-medium">in for 4, hold for 4, out for 6</span>.
        Cravings rise, peak, and fall like waves — you don't have to fight the water, just ride it out.
        Notice where you feel it in your body, and watch it change.
      </p>
    </div>
  );
}

function CravingManager({ onBack, userData, onUpdateUser, onNavigate }) {
  const [trigger, setTrigger] = useState(null);
  const [step, setStep] = useState(0);
  const [intensity, setIntensity] = useState(5);
  const [startIntensity, setStartIntensity] = useState(null);
  const [logged, setLogged] = useState(false);
  const [halt, setHalt] = useState([]);
  const [panel, setPanel] = useState(null);
  const [pendingOutcome, setPendingOutcome] = useState(null);
  const [scheduleAftercare, setScheduleAftercare] = useState(true);
  const [reasonInput, setReasonInput] = useState('');
  const [planDraft, setPlanDraft] = useState('');
  const [planSaved, setPlanSaved] = useState(false);
  const [distractId, setDistractId] = useState(null);
  const [distractDone, setDistractDone] = useState([]);
  const [timerDone, setTimerDone] = useState(false);

  const reasons = userData?.cravingReasons || [];
  const myPlan = trigger ? (userData?.cravingPlans || {})[trigger] || '' : '';

  useEffect(() => { setPlanDraft(myPlan); setPlanSaved(false); }, [trigger]); // eslint-disable-line react-hooks/exhaustive-deps

  const contacts = [
    { role: 'Sponsor', name: userData?.sponsorName, phone: userData?.sponsorPhone },
    { role: 'Emergency Contact', name: userData?.emergencyName, phone: userData?.emergencyPhone },
    ...(userData?.quickDialContacts || []).filter(Boolean).map(c => ({ role: 'Contact', name: c.name, phone: c.phone })),
  ].filter(c => c.phone && /\d/.test(c.phone));
  const primaryContact = contacts[0] || null;

  const chooseTrigger = (id) => {
    setTrigger(id);
    setStep(0);
    setLogged(false);
    setPendingOutcome(null);
    setPanel(null);
    setTimerDone(false);
    setStartIntensity(intensity);
  };

  const resetFlow = () => {
    setTrigger(null);
    setStep(0);
    setLogged(false);
    setPendingOutcome(null);
    setPanel(null);
    setStartIntensity(null);
  };

  const logCraving = () => {
    if (!onUpdateUser || logged || !pendingOutcome) return;
    const entry = {
      date: new Date().toISOString(),
      trigger,
      intensity,
      startIntensity: startIntensity ?? intensity,
      endIntensity: intensity,
      halt,
      action: CRAVING_TOOLS[trigger]?.title || 'Craving Manager',
      outcome: pendingOutcome,
    };
    const update = { cravingLog: [...(userData?.cravingLog || []), entry] };
    if (scheduleAftercare) {
      update.cravingFollowUp = {
        dueAt: new Date(Date.now() + 60 * 60000).toISOString(),
        trigger,
        outcome: pendingOutcome,
        startIntensity: entry.startIntensity,
      };
    }
    onUpdateUser(update);
    setLogged(true);
  };

  const addReason = () => {
    const text = reasonInput.trim();
    if (!text || !onUpdateUser) return;
    onUpdateUser({ cravingReasons: [...reasons, text] });
    setReasonInput('');
  };

  const removeReason = (idx) => {
    if (!onUpdateUser) return;
    onUpdateUser({ cravingReasons: reasons.filter((_, i) => i !== idx) });
  };

  const savePlan = () => {
    if (!onUpdateUser || !trigger) return;
    onUpdateUser({ cravingPlans: { ...(userData?.cravingPlans || {}), [trigger]: planDraft.trim() } });
    setPlanSaved(true);
    setTimeout(() => setPlanSaved(false), 2000);
  };

  const toggleHalt = (id) => setHalt(h => h.includes(id) ? h.filter(x => x !== id) : [...h, id]);
  const tool = trigger ? CRAVING_TOOLS[trigger] : null;
  const journalPrompt = trigger ? CRAVING_JOURNAL_PROMPTS[trigger] : null;

  const supportRow = (
    <div className="grid grid-cols-1 gap-2 min-[390px]:grid-cols-2">
      {primaryContact ? (
        <div className="min-w-0 rounded-3xl border border-blue-700/40 bg-blue-900/20 p-3">
          <p className="truncate text-white text-xs font-semibold">{primaryContact.name || primaryContact.role}</p>
          <p className="mb-2 break-words text-gray-400 text-[11px]">{primaryContact.role}</p>
          <div className="flex gap-1.5">
            <a href={`tel:${dialNumber(primaryContact.phone)}`} className="alive-press flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500 px-2 py-2 text-xs font-extrabold text-white hover:bg-emerald-600">
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
            <a href={`sms:${dialNumber(primaryContact.phone)}`} className="alive-press flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1 rounded-lg bg-gray-800 px-2 py-2 text-xs font-semibold text-gray-200 hover:bg-gray-700">
              <MessageSquare className="w-3.5 h-3.5" /> Text
            </a>
          </div>
        </div>
      ) : (
        <button
          onClick={() => window.dispatchEvent(new Event('recoverwell:open-quick-dial'))}
          className="alive-press alive-lift min-h-[44px] min-w-0 rounded-3xl border border-blue-700/40 bg-blue-900/20 p-3 text-left"
        >
          <p className="text-blue-300 text-xs font-semibold flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Add a sponsor</p>
          <p className="text-gray-400 text-[11px] mt-1 leading-snug">Save a sponsor or contact for one-tap calling here.</p>
        </button>
      )}
      <button
        onClick={() => onNavigate && onNavigate('resources', 'meetings')}
        className="alive-press alive-lift min-h-[44px] min-w-0 rounded-3xl border border-emerald-700/40 bg-emerald-900/20 p-3 text-left"
      >
        <p className="text-emerald-300 text-xs font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Dock at a meeting</p>
        <p className="text-gray-400 text-[11px] mt-1 leading-snug">Find a meeting station near you, right now.</p>
      </button>
    </div>
  );

  // ── Trigger selection (+ HALT + start intensity) ──
  if (!trigger) {
    return (
      <div className="space-y-3">
        <div className="bg-red-900/20 border border-red-700/30 rounded-3xl p-4 space-y-3">
          <div>
            <p className="text-pink-200 text-base font-extrabold">🛰️ Craving on the radar — you've got this.</p>
            <p className="text-gray-400 text-sm mt-1">Which sector is pulling at you right now? Name the force, then deploy a countermeasure.</p>
          </div>
          <label className="flex flex-col gap-1 text-xs text-gray-400 min-[430px]:flex-row min-[430px]:items-center min-[430px]:gap-3">
            <span className="shrink-0 min-[430px]:w-32">Gravitational pull: {intensity}/10</span>
            <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(Number(e.target.value))} aria-label="Gravitational pull of the craving at start, 1 to 10" className="min-h-[44px] w-full min-w-0 flex-1" />
          </label>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 break-words text-white text-sm font-semibold">Systems check (HALT) <span className="text-gray-400 font-normal">(optional)</span></p>
            {halt.length > 0 && (
              <button onClick={() => setHalt([])} className="min-h-[44px] shrink-0 px-2 text-xs text-gray-400 hover:text-gray-300">Skip / clear</button>
            )}
          </div>
          <p className="text-gray-400 text-xs leading-relaxed">Sometimes a craving is one of these in disguise. Tap any that fit — low fuel makes the pull louder. Or skip straight to a sector below.</p>
          <div className="grid grid-cols-4 gap-2">
            {HALT_ITEMS.map(item => {
              const active = halt.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleHalt(item.id)}
                  aria-pressed={active}
                  className={`alive-press relative min-h-[44px] min-w-0 break-words rounded-3xl border px-1 py-2.5 text-xs font-semibold leading-tight transition-all ${active ? 'bg-amber-500/20 border-amber-500/60 text-amber-200' : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'}`}
                >
                  <span className={`block text-lg mb-0.5 ${active ? 'alive-face-bounce' : ''}`}>{item.emoji}</span>
                  {item.label}
                </button>
              );
            })}
          </div>
          {HALT_ITEMS.filter(item => halt.includes(item.id)).map(item => (
            <p key={item.id} className="alive-msg-pop text-amber-200/90 text-xs leading-relaxed bg-amber-900/20 border border-amber-700/30 rounded-lg px-3 py-2">
              <span className="font-semibold">{item.label}:</span> {item.suggestion}
            </p>
          ))}
        </div>

        <div className="alive-stagger space-y-3">
        {CRAVING_TRIGGERS.map(t => (
          <button
            key={t.id}
            onClick={() => chooseTrigger(t.id)}
            className="alive-press alive-lift flex min-h-[44px] w-full items-center gap-3 rounded-3xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:border-cyan-400/60 active:scale-[0.98]"
          >
            <span className="alive-face-bounce shrink-0 text-2xl">{t.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block break-words text-[11px] font-extrabold uppercase tracking-wider text-cyan-400">{t.sector}</span>
              <span className="block break-words text-sm font-bold text-white">{t.label}</span>
              <span className="mt-0.5 block break-words text-xs text-gray-400">{t.feelsLike}</span>
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400 ml-auto flex-shrink-0" />
          </button>
        ))}
        </div>
      </div>
    );
  }

  // ── Completion: end intensity + aftercare offer + log ──
  if (pendingOutcome && !logged) {
    const rodeOut = pendingOutcome === 'rode-it-out';
    return (
      <div className="space-y-4">
        <div className={`alive-msg-pop relative rounded-3xl border p-5 text-center ${rodeOut ? 'bg-emerald-900/30 border-emerald-700/40' : 'bg-gray-900 border-gray-700'}`}>
          {rodeOut && <SparkleBurst />}
          <div className="alive-face-bounce text-4xl mb-2">{rodeOut ? '🎉' : '💙'}</div>
          <p className={`font-bold text-lg ${rodeOut ? 'text-emerald-400' : 'text-white'}`}>
            {rodeOut ? 'You held your orbit.' : 'You logged it honestly. That matters.'}
          </p>
          <p className="text-gray-400 text-sm mt-1 leading-relaxed">
            {rodeOut
              ? 'Every craving you ride out is proof you can do the next one.'
              : 'No judgment. One moment does not erase your progress — reach out, and let the next hour be a fresh start.'}
          </p>
        </div>

        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <label className="flex flex-col gap-1 text-xs text-gray-400 min-[430px]:flex-row min-[430px]:items-center min-[430px]:gap-3">
            <span className="shrink-0 min-[430px]:w-32">Pull now: {intensity}/10</span>
            <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(Number(e.target.value))} aria-label="Gravitational pull of the craving now, 1 to 10" className="min-h-[44px] w-full min-w-0 flex-1" />
          </label>
          {startIntensity != null && (
            <p className="text-gray-400 text-xs">
              Pull started at {startIntensity}/10{intensity < startIntensity ? ` — down ${startIntensity - intensity} point${startIntensity - intensity === 1 ? '' : 's'}. The wave is passing.` : '.'}
            </p>
          )}
          <button
            onClick={() => setScheduleAftercare(s => !s)}
            aria-pressed={scheduleAftercare}
            className={`alive-press w-full flex items-center gap-3 p-3 rounded-3xl border text-left transition-all ${scheduleAftercare ? 'bg-purple-900/30 border-purple-600/60' : 'bg-gray-800 border-gray-700'}`}
          >
            <Clock className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block break-words text-xs font-semibold text-white">Check in with me in about an hour</span>
              <span className="block text-gray-400 text-[11px] mt-0.5">A gentle in-app prompt asking how the craving is then.</span>
            </span>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${scheduleAftercare ? 'bg-purple-600 text-white' : 'bg-gray-700 text-transparent'}`}>
              <Check className="w-3 h-3" />
            </span>
          </button>
        </div>

        {supportRow}

        {journalPrompt && (
          <div className="alive-msg-pop bg-purple-900/20 border border-purple-700/30 rounded-3xl p-4">
            <p className="break-words text-xs italic leading-relaxed text-purple-300 [overflow-wrap:anywhere]">Journal prompt: {journalPrompt}</p>
            <button
              onClick={() => { logCraving(); onNavigate && onNavigate('tools', 'journal'); }}
              className="alive-press mt-2 flex min-h-[44px] items-center gap-1.5 px-1 text-xs font-semibold text-purple-300 hover:text-purple-200"
            >
              <BookOpen className="w-3.5 h-3.5" /> Open Journal
            </button>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={() => setPendingOutcome(null)} className="alive-press min-h-[48px] shrink-0 rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-bold text-gray-200 min-[390px]:px-5">Back</button>
          <button
            onClick={logCraving}
            className="alive-press alive-lift flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 break-words rounded-full bg-emerald-500 px-3 py-3 text-center text-sm font-extrabold text-white hover:bg-emerald-600"
          >
            <Check className="w-4 h-4" /> Log it{scheduleAftercare ? ' + set check-in' : ''}
          </button>
        </div>
      </div>
    );
  }

  if (logged) {
    return (
      <div className="space-y-4">
        <div className="alive-msg-pop relative bg-emerald-900/30 border border-emerald-700/40 rounded-3xl p-5 text-center">
          <SparkleBurst />
          <div className="alive-face-bounce text-4xl mb-2">✅</div>
          <p className="text-emerald-400 font-bold">Logged.</p>
          <p className="text-gray-400 text-sm mt-1">
            {scheduleAftercare ? 'We\'ll check in with you in about an hour.' : 'Take care of yourself — you showed up.'}
          </p>
        </div>
        {supportRow}
        <button onClick={resetFlow} className="alive-press alive-lift w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-full font-extrabold text-sm min-h-[48px]">
          Back to Craving Manager sectors
        </button>
      </div>
    );
  }

  // ── Category flow ──
  const panels = [
    { id: 'timer', label: 'Ride the wave · 15–20 min', emoji: '⏱️' },
    { id: 'wave', label: 'Urge surfing', emoji: '🌊' },
    { id: 'distract', label: 'Delay & distract', emoji: '🎯' },
    { id: 'reasons', label: 'Play the tape forward', emoji: '🎞️' },
    { id: 'plan', label: 'My flight plan', emoji: '📋' },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-red-900/20 border border-red-700/30 rounded-3xl p-4">
        <p className="text-cyan-400 text-[11px] font-extrabold uppercase tracking-wider">{CRAVING_TRIGGERS.find(t => t.id === trigger)?.sector} · Countermeasures</p>
        <p className="text-white text-base font-extrabold mt-0.5">{tool.title}</p>
        <p className="text-gray-400 text-xs mt-0.5">Countermeasure {step + 1} of {tool.steps.length}</p>
        <label className="mt-3 flex flex-col gap-1 text-xs text-gray-400 min-[430px]:flex-row min-[430px]:items-center min-[430px]:gap-3">
          <span className="shrink-0 min-[430px]:w-28">Pull now: {intensity}/10</span>
          <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(Number(e.target.value))} aria-label="Gravitational pull of the craving, 1 to 10" className="min-h-[44px] w-full min-w-0 flex-1" />
        </label>
        {timerDone && (
          <p className="alive-msg-pop text-emerald-400 text-xs mt-2" role="status">Timer done — re-rate the pull above. Notice any drop?</p>
        )}
      </div>

      {supportRow}

      {step === 0 && (
      <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-2">What this force can feel like</p>
        <p className="break-words text-sm leading-relaxed text-gray-300">{tool.definition}</p>
        <ul className="alive-stagger mt-3 space-y-1.5">
          {tool.examples.map((ex, i) => (
            <li key={i} className="flex gap-2 break-words text-sm leading-relaxed text-gray-400">
              <span className="text-yellow-400 flex-shrink-0" aria-hidden="true">✦</span>
              <span>{ex}</span>
            </li>
          ))}
        </ul>
      </div>
      )}

      <div key={step} className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-700 p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="alive-count-pop flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-sm font-bold text-cyan-400">{step + 1}</div>
        </div>
        <p className="break-words text-base leading-relaxed text-white">{tool.steps[step]}</p>
      </div>

      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className="alive-progress-fill h-full bg-gradient-to-r from-cyan-400 to-pink-300 rounded-full transition-all" style={{ width: `${((step + 1) / tool.steps.length) * 100}%` }} />
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => step === 0 ? resetFlow() : setStep(s => s - 1)}
          className="alive-press min-h-[48px] shrink-0 rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-bold text-gray-200 min-[390px]:px-5"
        >
          Back
        </button>
        {step < tool.steps.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            className="alive-press alive-lift min-h-[48px] min-w-0 flex-1 break-words rounded-full bg-emerald-500 px-3 py-3 text-sm font-extrabold text-white hover:bg-emerald-600"
          >
            Next countermeasure
          </button>
        ) : (
          <button
            onClick={() => setPendingOutcome('rode-it-out')}
            className="alive-press alive-lift flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 break-words rounded-full bg-emerald-500 px-3 py-3 text-center text-sm font-extrabold text-white hover:bg-emerald-600"
          >
            <Check className="w-4 h-4" /> I Made It Through
          </button>
        )}
      </div>
      {step === tool.steps.length - 1 && (
        <button
          onClick={() => setPendingOutcome('used')}
          className="alive-press min-h-[44px] w-full break-words px-2 text-xs text-gray-400 transition-colors hover:text-gray-300"
        >
          I used — log it honestly (no judgment)
        </button>
      )}

      {/* Extra countermeasures — all optional, never blocking the steps above */}
      <p className="text-gray-400 text-xs font-extrabold uppercase tracking-wider pt-1">More countermeasures</p>
      <div className="flex flex-wrap gap-2">
        {panels.map(p => (
          <button
            key={p.id}
            onClick={() => setPanel(cur => cur === p.id ? null : p.id)}
            aria-expanded={panel === p.id}
            className={`alive-press min-h-[44px] max-w-full break-words rounded-3xl border px-3 py-2 text-left text-xs font-semibold transition-all ${panel === p.id ? 'alive-count-pop bg-cyan-400 border-cyan-300 text-[#102A43] font-extrabold' : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-cyan-400/60'}`}
          >
            {p.emoji} {p.label}
          </button>
        ))}
      </div>

      {panel === 'timer' && (
        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white text-sm font-semibold flex items-center gap-2"><Timer className="w-4 h-4 text-cyan-400" /> Ride the wave</p>
          <p className="text-gray-400 text-xs leading-relaxed">Most cravings peak and fade within 15–20 minutes. Breathe with the cue and let the clock do the work. Pause or cancel anytime.</p>
          <CountdownTimer
            durationOptions={[15, 20]}
            defaultMinutes={15}
            breathing
            onFinish={() => setTimerDone(true)}
            finishLabel="You rode the whole wave. Re-rate the gravitational pull above — how does it feel now?"
          />
        </div>
      )}

      {panel === 'wave' && (
        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white text-sm font-semibold">🌊 Urge surfing</p>
          <UrgeWave />
        </div>
      )}

      {panel === 'distract' && (
        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white text-sm font-semibold">🎯 Delay &amp; distract</p>
          <p className="text-gray-400 text-xs">Pick one small thing and give it a few minutes. Delay is a win by itself.</p>
          <div className="alive-stagger space-y-2">
            {DISTRACT_ACTIVITIES.map(a => {
              const done = distractDone.includes(a.id);
              const active = distractId === a.id;
              return (
                <div key={a.id} className={`alive-lift rounded-3xl border p-3 ${active ? 'border-cyan-400/60 bg-cyan-900/20' : 'border-gray-800 bg-gray-800/40'}`}>
                  <button
                    onClick={() => setDistractId(active ? null : a.id)}
                    aria-expanded={active}
                    className="alive-press flex min-h-[44px] w-full items-center gap-3 text-left"
                  >
                    <span className="text-xl">{a.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block break-words text-sm font-medium text-white">{a.label}</span>
                      <span className="block text-gray-400 text-xs">{a.minutes} min</span>
                    </span>
                    {done && <span className="alive-count-pop flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-400"><Check className="w-3.5 h-3.5" /> Done</span>}
                  </button>
                  {active && (
                    <div className="mt-3">
                      <CountdownTimer
                        key={a.id}
                        defaultMinutes={a.minutes}
                        onFinish={() => setDistractDone(d => d.includes(a.id) ? d : [...d, a.id])}
                        finishLabel={`Done: ${a.label}. Notice the craving now.`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {panel === 'reasons' && (
        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white text-sm font-semibold">🎞️ Play the tape forward</p>
          <p className="text-gray-400 text-xs leading-relaxed">Your reasons, in your words — read them before the craving writes the story for you.</p>
          {reasons.length === 0 ? (
            <p className="text-gray-400 text-sm">Nothing saved yet. Add one reason you're doing this — future you will thank you mid-craving.</p>
          ) : (
            <ul className="alive-stagger space-y-2">
              {reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2 bg-gray-800/60 border border-gray-800 rounded-lg px-3 py-2">
                  <span className="text-emerald-400 flex-shrink-0 mt-0.5">•</span>
                  <span className="min-w-0 flex-1 break-words text-sm leading-relaxed text-gray-200 [overflow-wrap:anywhere]">{r}</span>
                  <button onClick={() => removeReason(i)} aria-label="Remove reason" className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-gray-400 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input
              value={reasonInput}
              onChange={e => setReasonInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addReason()}
              placeholder="e.g. I want to be present for my kid"
              aria-label="Add a reason"
              className="min-h-[48px] min-w-0 flex-1 rounded-3xl border border-gray-700 bg-gray-800 px-3 py-2.5 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
            />
            <button onClick={addReason} className="alive-press flex min-h-[48px] shrink-0 items-center gap-1 rounded-3xl bg-emerald-500 px-3 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-600">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      )}

      {panel === 'plan' && (
        <div className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white text-sm font-semibold">📋 My flight plan for this sector</p>
          {myPlan && planDraft === myPlan && (
            <p className="whitespace-pre-wrap break-words rounded-lg border border-gray-800 bg-gray-800/60 px-3 py-2 text-sm leading-relaxed text-gray-200 [overflow-wrap:anywhere]">{myPlan}</p>
          )}
          <textarea
            value={planDraft}
            onChange={e => setPlanDraft(e.target.value)}
            placeholder={'What works for you with this trigger?\ne.g. Leave the room, call my sponsor, walk to the store for gum, wait 15 minutes.'}
            aria-label="My flight plan for this sector"
            className="w-full min-w-0 resize-none rounded-3xl border border-gray-700 bg-gray-800 px-3 py-2.5 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
            rows={4}
          />
          <button onClick={savePlan} className="alive-press alive-lift flex min-h-[48px] w-full items-center justify-center gap-2 break-words rounded-3xl bg-emerald-500 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-600">
            <Check className="w-4 h-4" /> {planSaved ? '✓ Saved to mission log' : 'Save my flight plan'}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── CBT Exercises ──────────────────────────────────────────────────────────────
const CBT_EXERCISES = [
  {
    id: 'thought_challenge',
    title: 'Thought Record',
    desc: 'Thought Record · challenge automatic negative thoughts · ~6 min',
    emoji: '💭',
    steps: [
      { prompt: 'What situation triggered this thought?', placeholder: 'e.g. My friend invited me to a party...' },
      { prompt: 'What automatic thought came up?', placeholder: 'e.g. I can\'t go, I\'ll definitely relapse...' },
      { prompt: 'What emotion did you feel? (Rate intensity 1-10)', placeholder: 'e.g. Anxiety — 8/10' },
      { prompt: 'What evidence SUPPORTS this thought?', placeholder: 'e.g. I\'ve had trouble at parties before...' },
      { prompt: 'What evidence CHALLENGES this thought?', placeholder: 'e.g. I\'ve also attended sober events successfully...' },
      { prompt: 'What is a more balanced thought?', placeholder: 'e.g. I can go for an hour and leave if I feel uncomfortable...' },
    ],
  },
  {
    id: 'behavioral',
    title: 'Behavioral Activation',
    desc: 'Schedule a positive activity · ~4 min',
    emoji: '🎯',
    steps: [
      { prompt: 'What activity makes you feel good when you do it?', placeholder: 'e.g. Going for a walk, cooking, calling a friend...' },
      { prompt: 'When will you do it? (Be specific — day and time)', placeholder: 'e.g. Tomorrow at 10am' },
      { prompt: 'What might get in the way?', placeholder: 'e.g. I might feel too tired...' },
      { prompt: 'How will you overcome that obstacle?', placeholder: 'e.g. I\'ll set an alarm and commit to just 10 minutes...' },
    ],
  },
  {
    id: 'urge_surf',
    title: 'Urge Surfing',
    desc: 'Ride out a craving like a wave · ~15 min',
    emoji: '🌊',
    steps: [
      { prompt: 'Notice the urge. Where do you feel it in your body?', placeholder: 'e.g. Tightness in my chest, restlessness in my legs...' },
      { prompt: 'Rate the intensity of the urge right now (1-10)', placeholder: 'e.g. 7/10' },
      { prompt: 'Observe without acting. What does the urge "want" to tell you?', placeholder: 'e.g. It wants relief, escape, comfort...' },
      { prompt: 'Wait 15 minutes. Now rate the intensity again.', placeholder: 'e.g. It\'s gone down to 4/10...' },
    ],
  },
];

function CBTExercises({ onBack }) {
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');

  if (!selected) {
    return (
      <div className="space-y-3">
        <p className="alive-msg-pop text-gray-400 text-sm">Signal Lab — CBT (Cognitive Behavioral Therapy) exercises that help you spot distorted signals and re-tune unhelpful thought patterns.</p>
        <div className="alive-stagger space-y-3">
        {CBT_EXERCISES.map(ex => (
          <button
            key={ex.id}
            onClick={() => { setSelected(ex); setStep(0); setAnswers({}); setError(''); }}
            className="alive-press alive-lift flex min-h-[44px] w-full items-center gap-3 rounded-3xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:border-cyan-400/60 min-[390px]:gap-4"
          >
            <span className="alive-face-bounce shrink-0 text-2xl min-[390px]:text-3xl">{ex.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold text-white">{ex.title}</p>
              <p className="mt-0.5 break-words text-xs text-gray-400">{ex.desc}</p>
            </div>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-gray-400" />
          </button>
        ))}
        </div>
      </div>
    );
  }

  const currentStep = selected.steps[step];
  const allDone = step >= selected.steps.length;

  if (allDone) {
    return (
      <div className="space-y-4">
        <div className="alive-msg-pop relative bg-emerald-900/30 border border-emerald-700/40 rounded-3xl p-5 text-center">
          <SparkleBurst />
          <div className="alive-face-bounce text-4xl mb-2">🎉</div>
          <p className="text-emerald-400 font-bold text-lg">Signal re-tuned!</p>
          <p className="text-gray-400 text-sm mt-1">Great work. You've practiced {selected.title}.</p>
        </div>
        <div className="alive-stagger bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-3">
          <p className="text-white font-semibold text-sm">Your responses:</p>
          {selected.steps.map((s, i) => (
            <div key={i} className="border-b border-gray-800 pb-3 last:border-0 last:pb-0">
              <p className="text-gray-400 text-xs mb-1">{s.prompt}</p>
              <p className="whitespace-pre-wrap break-words text-sm text-white [overflow-wrap:anywhere]">{answers[i] || '—'}</p>
            </div>
          ))}
        </div>
        <button onClick={() => setSelected(null)} className="alive-press alive-lift w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-full font-extrabold text-sm min-h-[48px]">
          Back to Signal Lab
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-cyan-900/20 border border-cyan-700/30 rounded-3xl p-4">
        <p className="text-cyan-400 font-extrabold">{selected.emoji} {selected.title}</p>
        <p className="text-gray-400 text-xs mt-0.5">Step {step + 1} of {selected.steps.length}</p>
      </div>

      <div key={step} className="alive-msg-pop bg-gray-900 rounded-3xl border border-gray-700 p-4 space-y-3">
        <p className="text-white font-medium text-sm">{currentStep.prompt}</p>
        <textarea
          value={answers[step] || ''}
          onChange={e => { setAnswers(a => ({ ...a, [step]: e.target.value })); setError(''); }}
          placeholder={currentStep.placeholder}
          className="w-full min-w-0 resize-none rounded-3xl border border-gray-700 bg-gray-800 px-3 py-2.5 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
          rows={4}
        />
      </div>

      {error && <p className="alive-msg-pop text-red-400 text-xs" role="alert">{error}</p>}
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div className="alive-progress-fill h-full bg-gradient-to-r from-cyan-400 to-pink-300 rounded-full transition-all" style={{ width: `${((step + 1) / selected.steps.length) * 100}%` }} />
      </div>

      <div className="flex gap-3">
        <button onClick={() => step === 0 ? setSelected(null) : setStep(s => s - 1)} className="alive-press min-h-[48px] shrink-0 rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-bold text-gray-200 min-[390px]:px-5">
          Back
        </button>
        <button
          onClick={() => {
            if (!(answers[step] || '').trim()) { setError('Write a few words for this step before continuing.'); return; }
            setError('');
            setStep(s => s + 1);
          }}
          className="alive-press alive-lift min-h-[48px] min-w-0 flex-1 break-words rounded-full bg-emerald-500 px-3 py-3 text-sm font-extrabold text-white hover:bg-emerald-600"
        >
          {step === selected.steps.length - 1 ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
}

// ─── Cost-Benefit Analysis (SMART Recovery) ────────────────────────────────────
function CostBenefitAnalysis({ userData, onUpdateUser, onBack }) {
  const [cba, setCba] = useState(userData.cbaAnalysis || { pros_use: '', cons_use: '', pros_quit: '', cons_quit: '' });
  const [saved, setSaved] = useState(false);

  const save = () => {
    onUpdateUser({ cbaAnalysis: cba });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-gray-900 rounded-3xl border border-gray-800 p-4">
        <p className="text-white text-sm">Orbit Balance — the Cost-Benefit Analysis is a core SMART Recovery tool. Weigh the real costs and benefits of using vs. not using, honestly and without shame.</p>
      </div>

      <div className="alive-stagger grid grid-cols-1 gap-3 min-[430px]:grid-cols-2">
        <div className="min-w-0 bg-red-900/20 border border-red-700/30 rounded-3xl p-3">
          <p className="text-red-400 text-xs font-semibold uppercase mb-2">Using — Pros</p>
          <textarea
            value={cba.pros_use}
            onChange={e => setCba(c => ({ ...c, pros_use: e.target.value }))}
            placeholder="e.g. Feel relaxed, escape pain..."
            className="w-full min-w-0 resize-none rounded-lg bg-gray-800/50 px-2 py-2 text-base text-white placeholder-gray-400 focus:outline-none"
            rows={5}
          />
        </div>
        <div className="bg-red-900/20 border border-red-700/30 rounded-3xl p-3">
          <p className="text-red-400 text-xs font-semibold uppercase mb-2">Using — Cons</p>
          <textarea
            value={cba.cons_use}
            onChange={e => setCba(c => ({ ...c, cons_use: e.target.value }))}
            placeholder="e.g. Health damage, cost money..."
            className="w-full min-w-0 resize-none rounded-lg bg-gray-800/50 px-2 py-2 text-base text-white placeholder-gray-400 focus:outline-none"
            rows={5}
          />
        </div>
        <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-3xl p-3">
          <p className="text-emerald-400 text-xs font-semibold uppercase mb-2">Not Using — Pros</p>
          <textarea
            value={cba.pros_quit}
            onChange={e => setCba(c => ({ ...c, pros_quit: e.target.value }))}
            placeholder="e.g. Better health, save money..."
            className="w-full min-w-0 resize-none rounded-lg bg-gray-800/50 px-2 py-2 text-base text-white placeholder-gray-400 focus:outline-none"
            rows={5}
          />
        </div>
        <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-3xl p-3">
          <p className="text-emerald-400 text-xs font-semibold uppercase mb-2">Not Using — Cons</p>
          <textarea
            value={cba.cons_quit}
            onChange={e => setCba(c => ({ ...c, cons_quit: e.target.value }))}
            placeholder="e.g. Miss the ritual, withdrawal..."
            className="w-full min-w-0 resize-none rounded-lg bg-gray-800/50 px-2 py-2 text-base text-white placeholder-gray-400 focus:outline-none"
            rows={5}
          />
        </div>
      </div>

      <button onClick={save} className="alive-press alive-lift w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-full font-extrabold text-sm min-h-[48px] flex items-center justify-center gap-2">
        <Check className="w-4 h-4" /> {saved ? <span className="alive-count-pop inline-block">✓ Saved</span> : 'Save my Orbit Balance'}
      </button>
    </div>
  );
}

// ─── Grounding & PTSD Tools ─────────────────────────────────────────────────────
const GROUNDING_TOOLS = [
  {
    id: '54321',
    title: '5-4-3-2-1 Grounding',
    desc: 'Anchor yourself to the present moment',
    emoji: '🌍',
    steps: [
      '👁 Name 5 things you can SEE around you right now.',
      '✋ Touch 4 things and notice how they FEEL.',
      '👂 Listen for 3 things you can HEAR.',
      '👃 Identify 2 things you can SMELL (or like to smell).',
      '👅 Notice 1 thing you can TASTE.',
      '✅ You are grounded. Take a slow breath. You are safe.',
    ],
  },
  {
    id: 'box_breathing',
    title: 'Box Breathing',
    desc: 'Calm your nervous system in 2 minutes',
    emoji: '🌬️',
    steps: [
      'Sit comfortably. Exhale completely.',
      'Inhale slowly through your nose for 4 counts: 1... 2... 3... 4...',
      'Hold your breath for 4 counts: 1... 2... 3... 4...',
      'Exhale through your mouth for 4 counts: 1... 2... 3... 4...',
      'Hold empty for 4 counts: 1... 2... 3... 4...',
      'Repeat 4 times. Notice how calm you feel.',
    ],
  },
  {
    id: 'self_talk',
    title: 'Positive Self-Talk',
    desc: 'Reframe your inner voice',
    emoji: '💬',
    steps: [
      'Notice the negative thought you\'re having. Write it mentally.',
      'Ask: "Would I say this to a friend in recovery?" Probably not.',
      'Replace it: "I am doing the best I can today."',
      'Add: "I have survived every hard moment before this one."',
      'Affirm: "My sobriety matters. I am worth fighting for."',
      'Say these out loud if you can. Your brain listens.',
    ],
  },
  {
    id: 'anger',
    title: 'Anger Management',
    desc: 'Release anger without using',
    emoji: '⭐',
    steps: [
      'STOP. Don\'t speak or act right now.',
      'Leave the situation if at all possible.',
      'Do 10 jumping jacks, sprint in place, or do push-ups.',
      'Write out everything you\'re angry about — no filter.',
      'Take 5 slow box breaths.',
      'When calmer: identify what you actually NEED in this moment.',
    ],
  },
];

function GroundingTools({ onBack }) {
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState(0);

  if (!selected) {
    return (
      <div className="space-y-3">
        <div className="bg-purple-900/20 border border-purple-700/30 rounded-3xl p-3">
          <p className="text-purple-300 text-sm">Grounding Deck — anchor back to the present moment. These tools help with PTSD, anxiety, and dual-diagnosis challenges, and they work for everyone in recovery.</p>
        </div>
        <div className="alive-stagger space-y-3">
        {GROUNDING_TOOLS.map(t => (
          <button
            key={t.id}
            onClick={() => { setSelected(t); setStep(0); }}
            className="alive-press alive-lift flex min-h-[44px] w-full items-center gap-3 rounded-3xl border border-gray-800 bg-gray-900 p-4 text-left transition-all hover:border-cyan-400/60 min-[390px]:gap-4"
          >
            <span className="alive-face-bounce shrink-0 text-2xl min-[390px]:text-3xl">{t.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold text-white">{t.title}</p>
              <p className="mt-0.5 break-words text-xs text-gray-400">{t.desc}</p>
            </div>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-gray-400" />
          </button>
        ))}
        </div>
      </div>
    );
  }

  const done = step >= selected.steps.length;

  return (
    <div className="space-y-4">
      <div className="bg-purple-900/20 border border-purple-700/30 rounded-3xl p-4">
        <p className="text-purple-300 font-semibold">{selected.emoji} {selected.title}</p>
        {!done && <p className="text-gray-400 text-xs mt-0.5">Step {step + 1} of {selected.steps.length}</p>}
      </div>

      {done ? (
        <div className="alive-msg-pop relative bg-emerald-900/30 border border-emerald-700/40 rounded-3xl p-5 text-center">
          <SparkleBurst />
          <div className="alive-face-bounce text-4xl mb-2">✅</div>
          <p className="text-emerald-400 font-bold">Well done.</p>
          <p className="text-gray-400 text-sm mt-1">You completed {selected.title}.</p>
          <button onClick={() => setSelected(null)} className="alive-press alive-lift mt-4 min-h-[48px] w-full break-words rounded-3xl bg-emerald-500 px-3 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-600">
            Back to Grounding Deck
          </button>
        </div>
      ) : (
        <>
          <div key={step} className="alive-msg-pop flex min-h-[100px] items-center rounded-3xl border border-gray-700 bg-gray-900 p-4 min-[390px]:p-5">
            <p className="min-w-0 break-words text-base leading-relaxed text-white">{selected.steps[step]}</p>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div className="alive-progress-fill h-full bg-gradient-to-r from-cyan-400 to-pink-300 rounded-full transition-all" style={{ width: `${((step + 1) / selected.steps.length) * 100}%` }} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => step === 0 ? setSelected(null) : setStep(s => s - 1)} className="alive-press min-h-[48px] shrink-0 rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-bold text-gray-200 min-[390px]:px-5">Back</button>
            <button onClick={() => setStep(s => s + 1)} className="alive-press alive-lift min-h-[48px] min-w-0 flex-1 break-words rounded-full bg-emerald-500 px-3 py-3 text-sm font-extrabold text-white hover:bg-emerald-600">
              {step === selected.steps.length - 1 ? 'Done' : 'Next'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Relapse Prevention Plan ────────────────────────────────────────────────────
function RelapsePreventionPlan({ userData, onUpdateUser, onBack }) {
  const [plan, setPlan] = useState({
    warnings: (userData.relapseWarnings || []).join('\n'),
    actions: (userData.relapseActions || []).join('\n'),
    contacts: (userData.relapseContacts || []).join('\n'),
    safePlace: userData.relapseSafePlace || '',
  });
  const [saved, setSaved] = useState(false);

  const save = () => {
    onUpdateUser({
      relapseWarnings: plan.warnings.split('\n').filter(Boolean),
      relapseActions: plan.actions.split('\n').filter(Boolean),
      relapseContacts: plan.contacts.split('\n').filter(Boolean),
      relapseSafePlace: plan.safePlace,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-amber-900/20 border border-amber-700/30 rounded-3xl p-3">
        <p className="text-amber-300 text-sm">Your Emergency Protocol — written by calm-you, for hard-moment-you. Spot the warning signals early and know your next move before a crisis hits. Having a protocol is strength, not pessimism.</p>
      </div>

      <div className="alive-stagger space-y-4">
      {[
        { key: 'warnings', label: '⚠️ My warning signals', placeholder: 'e.g. Isolating from friends\nSkipping meetings\nIdealization of using\nIncreased stress or irritability', color: 'yellow' },
        { key: 'actions', label: '🛰️ My moves if the pull gets strong', placeholder: 'e.g. Call my sponsor immediately\nLeave the triggering situation\nGo to a meeting\nUse the craving tool in this app', color: 'blue' },
        { key: 'contacts', label: '📡 Ground control — people I can call (name & number)', placeholder: 'Sponsor — name — their number\nA trusted person — their number\nCrisis line — 988 (real, 24/7)', color: 'green' },
        { key: 'safePlace', label: '🪐 My safe dock — place / environment', placeholder: 'e.g. Home with my dog, the park near my house, the community center...', color: 'purple' },
      ].map(({ key, label, placeholder, color }) => (
        <div key={key} className="bg-gray-900 rounded-3xl border border-gray-800 p-4 space-y-2">
          <p className="text-white text-sm font-semibold">{label}</p>
          <textarea
            value={plan[key]}
            onChange={e => setPlan(p => ({ ...p, [key]: e.target.value }))}
            placeholder={placeholder}
            className="w-full min-w-0 resize-none rounded-3xl border border-gray-700 bg-gray-800 px-3 py-2 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
            rows={4}
          />
        </div>
      ))}
      </div>

      <button onClick={save} className="alive-press alive-lift w-full break-words px-4 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-full font-extrabold text-sm min-h-[48px] flex items-center justify-center gap-2">
        <Check className="w-4 h-4" /> {saved ? <span className="alive-count-pop inline-block">✓ Saved</span> : 'Save my Emergency Protocol'}
      </button>
    </div>
  );
}

// ─── Main Tools Tab ─────────────────────────────────────────────────────────────
const TOOL_CARDS = [
  { id: 'affirmations', title: 'Daily Affirmations', desc: 'Mission transmissions: motivational quotes and personal affirmations', emoji: '💚', color: 'emerald', cat: 'reflect', mins: 2 },
  { id: 'journal', title: 'Journal', desc: "Captain's log: daily prompt or write about anything on your mind", emoji: '📓', color: 'purple', cat: 'reflect', mins: 5 },
  { id: 'photodiary', title: 'Photo Diary', desc: 'Document your journey visually, orbit by orbit', emoji: '📸', color: 'blue', cat: 'reflect', mins: 3 },
  { id: 'craving', title: 'Craving Manager', desc: 'Countermeasures for the pull — get help the moment a craving hits', emoji: '⚡', color: 'red', cat: 'now', mins: 5 },
  { id: 'cbt', title: 'CBT Exercises', desc: 'Signal Lab: thought records, behavioral activation & urge surfing', emoji: '🧠', color: 'blue', cat: 'now', mins: 6 },
  { id: 'cba', title: 'Cost-Benefit Analysis', desc: 'Orbit Balance: SMART Recovery decision-making tool', emoji: '⚖️', color: 'emerald', cat: 'plan', mins: 8 },
  { id: 'grounding', title: 'Grounding & PTSD Tools', desc: 'Grounding Deck: breathing, 5-4-3-2-1, self-talk, anger management', emoji: '🌿', color: 'purple', cat: 'now', mins: 3 },
  { id: 'relapse', title: 'Relapse Prevention Plan', desc: 'Emergency Protocol: build your personal safety plan', emoji: '🛡️', color: 'amber', cat: 'plan', mins: 10 },
];
const TOOL_FILTERS = [
  { id: 'all', label: 'All tools' },
  { id: 'now', label: '⚡ Right now' },
  { id: 'reflect', label: '✦ Reflect & write' },
  { id: 'plan', label: '🛰️ Plan ahead' },
];

const CARD_COLORS = {
  red: 'border-red-700/40 hover:border-red-600/60',
  blue: 'border-blue-700/40 hover:border-blue-600/60',
  emerald: 'border-emerald-700/40 hover:border-emerald-600/60',
  purple: 'border-purple-700/40 hover:border-purple-600/60',
  amber: 'border-amber-700/40 hover:border-amber-600/60',
};

export default function Tools({ userData, onUpdateUser, initialTool, onNavigate }) {
  const [activeTool, setActiveTool] = useState(initialTool && initialTool !== 'games' && !gameById(initialTool) ? initialTool : null);
  const [showGames, setShowGames] = useState(initialTool === 'games' || !!gameById(initialTool));
  const [initialGame, setInitialGame] = useState(gameById(initialTool) ? initialTool : null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    if (!initialTool) return;
    if (initialTool === 'games' || gameById(initialTool)) { setInitialGame(gameById(initialTool) ? initialTool : null); setShowGames(true); setActiveTool(null); }
    else setActiveTool(initialTool);
  }, [initialTool]);

  if (activeTool) {
    if (activeTool === 'affirmations') {
      return <Affirmations userData={userData} onUpdateUser={onUpdateUser} onBack={() => setActiveTool(null)} />;
    }
    if (activeTool === 'photodiary') {
      return <PhotoDiary userData={userData} onUpdateUser={onUpdateUser} onBack={() => setActiveTool(null)} />;
    }
    const active = TOOL_CARDS.find(t => t.id === activeTool);

    return (
      <div className="px-4 pt-6 pb-4 fade-in">
        <button
          onClick={() => setActiveTool(null)}
          className="alive-press mb-4 inline-flex min-h-[44px] max-w-full items-center gap-2 break-words rounded-full border border-gray-800 bg-gray-900 px-4 py-2 text-sm font-bold text-gray-300 transition-all hover:border-cyan-400/60 hover:text-white active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Countermeasure Bay
        </button>
        <p className="text-cyan-400 text-[11px] font-extrabold uppercase tracking-wider">
          Mission Control{active ? ` · ~${active.mins} min` : ''}
        </p>
        <h2 className="mb-1 break-words text-2xl font-black text-white">{active?.title}</h2>
        {active?.desc && <p className="mb-4 break-words text-sm text-gray-400">{active.desc}</p>}
        <div key={activeTool} className="alive-msg-pop">
        {activeTool === 'journal' && <JournalSection userData={userData} onUpdateUser={onUpdateUser} />}
        {activeTool === 'craving' && <CravingManager onBack={() => setActiveTool(null)} userData={userData} onUpdateUser={onUpdateUser} onNavigate={onNavigate} />}
        {activeTool === 'cbt' && <CBTExercises onBack={() => setActiveTool(null)} />}
        {activeTool === 'cba' && <CostBenefitAnalysis userData={userData} onUpdateUser={onUpdateUser} onBack={() => setActiveTool(null)} />}
        {activeTool === 'grounding' && <GroundingTools onBack={() => setActiveTool(null)} />}
        {activeTool === 'relapse' && <RelapsePreventionPlan userData={userData} onUpdateUser={onUpdateUser} onBack={() => setActiveTool(null)} />}
        {!active && (
          <div className="alive-msg-pop relative bg-gray-900 border border-gray-800 rounded-[28px] p-5 text-center space-y-3">
            <AliveSparkles />
            <p className="text-white font-bold">That bay is empty, traveler.</p>
            <p className="text-gray-400 text-sm">This tool link doesn't match anything aboard — head back and pick a countermeasure.</p>
            <button onClick={() => setActiveTool(null)} className="alive-press alive-lift min-h-[48px] max-w-full break-words rounded-full bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-600">
              Back to Mission Control
            </button>
          </div>
        )}
        </div>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = TOOL_CARDS.filter(t =>
    (filter === 'all' || t.cat === filter) &&
    (!q || `${t.title} ${t.desc}`.toLowerCase().includes(q)));

  return (
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      <div className="flex items-center gap-3">
        <span className="zeno-float relative inline-block shrink-0" aria-hidden="true"><AliveSparkles /><Planet size={64} color="#C993F5" className="h-auto w-[52px] min-[390px]:w-[64px]" /></span>
        <div className="min-w-0">
          <p className="text-cyan-400 text-[11px] font-extrabold uppercase tracking-wider">Countermeasure Bay</p>
          <h1 className="break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Mission Control</h1>
          <p className="text-gray-400 text-sm mt-0.5">Evidence-based tools for every sector of the journey — pick one, we'll walk it together.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search tools — craving, journal, breathing…"
          aria-label="Search mission tools"
          className="min-h-[48px] w-full min-w-0 rounded-full border border-gray-800 bg-gray-900 py-3 pl-11 pr-4 text-base text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tools">
        {TOOL_FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`alive-press relative min-h-[44px] px-4 py-2 rounded-full border text-xs font-extrabold transition-all active:scale-95 ${filter === f.id ? 'alive-count-pop bg-cyan-400 border-cyan-300 text-[#102A43]' : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-cyan-400/60'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <button onClick={() => setShowGames(true)}
        className="alive-press alive-lift relative w-full overflow-hidden text-left rounded-[28px] px-5 py-4 transition-all active:scale-[0.98]"
        style={{ background: 'linear-gradient(120deg,rgba(103,215,232,.25),rgba(201,147,245,.25))', border: '1px solid rgba(103,215,232,.45)' }}>
        <AliveSparkles />
        <span className="relative flex flex-wrap items-center gap-2 break-words text-base font-extrabold text-white">
          🎮 Therapeutic mini-games
          <span className="shrink-0 rounded-full bg-yellow-300 px-2 py-0.5 text-[11px] font-extrabold text-[#4A3205]">Earn XP</span>
        </span>
        <span className="block text-gray-300 text-sm mt-0.5">11 missions: pop, breathe, catch stars, match planets, squish, trace skies.</span>
      </button>
      {showGames && <Games initialGame={initialGame} onClose={() => setShowGames(false)} onNavigate={onNavigate}
        onOpenChat={() => { setShowGames(false); onNavigate && onNavigate('community'); }} />}

      <div key={`${filter}-${q}`} className="alive-stagger space-y-3">
        {visible.map((tool, i) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={`alive-press alive-lift flex min-h-[44px] w-full items-center gap-3 rounded-[28px] border bg-gray-900 p-4 text-left transition-all active:scale-[0.98] min-[390px]:gap-4 ${CARD_COLORS[tool.color]}`}
            style={{ animationDelay: `${i * 45}ms` }}
          >
            <div className="alive-face-bounce flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-700 bg-gray-800 text-2xl min-[390px]:h-14 min-[390px]:w-14" aria-hidden="true">
              {tool.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="break-words text-sm font-extrabold text-white">{tool.title}</p>
              <p className="mt-0.5 break-words text-xs leading-snug text-gray-400">{tool.desc}</p>
              <span className="mt-2 inline-flex max-w-full items-center gap-1 break-words rounded-full border border-gray-700 bg-gray-800 px-2 py-0.5 text-[11px] font-extrabold text-cyan-400">
                <Clock className="w-3 h-3" aria-hidden="true" /> ~{tool.mins} min
              </span>
              <span className="ml-1.5 mt-2 inline-flex max-w-full items-center gap-1 break-words rounded-full border border-gray-700 bg-gray-800 px-2 py-0.5 text-[11px] font-extrabold text-yellow-400">
                <Sparkles className="w-3 h-3" aria-hidden="true" /> {TOOL_FILTERS.find(f => f.id === tool.cat)?.label.replace(/^\S+\s/, '')}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" aria-hidden="true" />
          </button>
        ))}
        {visible.length === 0 && (
          <div className="alive-msg-pop bg-gray-900 border border-gray-800 rounded-[28px] p-5 text-center space-y-3">
            <span className="zeno-bob relative inline-block" aria-hidden="true"><AliveSparkles /><Astronaut size={72} /></span>
            <p className="text-white font-bold">No tools in this sector.</p>
            <p className="break-words text-sm text-gray-400 [overflow-wrap:anywhere]">Nothing matches “{query}” — clear the scan and the whole bay comes back.</p>
            <button
              onClick={() => { setQuery(''); setFilter('all'); }}
              className="alive-press alive-lift min-h-[48px] max-w-full break-words rounded-full bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-600"
            >
              Show all tools
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-900 rounded-[28px] border border-gray-800 p-4 space-y-3">
        <p className="text-gray-400 text-xs text-center leading-relaxed">
          These tools are evidence-based but do not replace professional treatment.
          In crisis, real humans are standing by — free, confidential, 24/7:
        </p>
        <div className="grid grid-cols-1 gap-2">
          <a href="tel:988" className="alive-press alive-lift flex min-h-[48px] items-center justify-center gap-2 break-words rounded-full bg-red-700 px-4 py-3 text-center text-sm font-extrabold text-white transition-all hover:bg-red-600">
            <Phone className="w-4 h-4" aria-hidden="true" /> Call or text 988 — Suicide &amp; Crisis Lifeline
          </a>
          <a href="tel:18006624357" className="alive-press alive-lift flex min-h-[48px] items-center justify-center gap-2 break-words rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-center text-sm font-bold text-white transition-all hover:bg-gray-700 [overflow-wrap:anywhere]">
            <Phone className="w-4 h-4" aria-hidden="true" /> SAMHSA Helpline: 1-800-662-4357
          </a>
          <a href="sms:741741?&body=HOME" className="alive-press alive-lift flex min-h-[48px] items-center justify-center gap-2 break-words rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-center text-sm font-bold text-white transition-all hover:bg-gray-700 [overflow-wrap:anywhere]">
            <MessageSquare className="w-4 h-4" aria-hidden="true" /> Crisis Text Line: text HOME to 741741
          </a>
        </div>
        <p className="text-gray-400 text-xs text-center">In immediate danger, call 911.</p>
      </div>
    </div>
  );
}
