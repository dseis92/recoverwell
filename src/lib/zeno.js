// Cosmic-journey layer: XP, daily actions, check-in taxonomy, lessons.
// XP/onboarding/check-ins live in the existing userData profile object
// (localStorage + Supabase profile sync) — no schema change needed.

export function awardXP(amount, label) {
  window.dispatchEvent(new CustomEvent('zeno-xp', { detail: { amount, label } }));
}

export function levelForXP(xp = 0) {
  // Level thresholds grow gently: 100, 250, 450, 700, 1000, ...
  let level = 1, floor = 0, span = 100;
  while (xp >= floor + span) { floor += span; level += 1; span = Math.round(span * 1.4); }
  return { level, into: xp - floor, span, pct: Math.min(100, Math.round(((xp - floor) / span) * 100)) };
}

export const DAILY_ACTIONS = [
  'Make your bed — small orbit, big signal.',
  'Drink a full glass of water before anything else.',
  'Step outside and look at the sky for one minute.',
  'Text one person who is good for your recovery.',
  'Tidy one small surface until it is clear.',
  'Take a ten-minute walk with no phone in your hand.',
  'Write down one thing your future self will thank you for.',
  'Eat one real meal, sitting down, slowly.',
  'Stretch for three minutes, head to toe.',
  'Put tomorrow\'s clothes out tonight.',
  'Delete one contact or app that pulls you backward.',
  'Say your reasons out loud, just once, to the room.',
  'Shower and put on clean clothes, even at home.',
  'Plan tonight before the evening plans you.',
];
export function dailyAction(date = new Date()) {
  const dayNum = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return DAILY_ACTIONS[dayNum % DAILY_ACTIONS.length];
}

export const STRUGGLES = [
  { id: 'cravings', label: 'Strong cravings', icon: '🌊' },
  { id: 'stress', label: 'Stress overload', icon: '🌀' },
  { id: 'lonely', label: 'Feeling alone', icon: '🌙' },
  { id: 'sleep', label: 'Rough sleep', icon: '💤' },
  { id: 'people', label: 'Certain people', icon: '🧲' },
  { id: 'places', label: 'Certain places', icon: '📍' },
  { id: 'boredom', label: 'Boredom drift', icon: '🪐' },
  { id: 'shame', label: 'Shame spirals', icon: '🌑' },
  { id: 'celebrate', label: 'Celebrations', icon: '🎉' },
  { id: 'pain', label: 'Pain days', icon: '🌡️' },
  { id: 'trust', label: 'Rebuilding trust', icon: '🤝' },
  { id: 'routine', label: 'No routine', icon: '🧭' },
];

export const TRIGGERS = ['Stress', 'Boredom', 'Loneliness', 'Certain people', 'Certain places', 'Pain', 'Celebration', 'Conflict', 'Tired / hungry', 'Payday', 'Memories', 'Just habit'];

export const MYTHS = [
  { statement: 'A craving that strong means I am failing.', fact: false, explain: 'Cravings are weather, not verdicts. Noticing one and riding it out is the skill working, not failing.' },
  { statement: 'Most cravings peak and fade within about 15–30 minutes.', fact: true, explain: 'Urges rise like a wave and come back down. Buying yourself a little time genuinely changes the outcome.' },
  { statement: 'One slip erases all my progress.', fact: false, explain: 'Your days, skills, and support still exist. What matters most is how quickly you steer back.' },
  { statement: 'Sleep and food make cravings easier to handle.', fact: true, explain: 'Hungry, tired brains feel every pull harder. Basics are not small — they are shielding.' },
  { statement: 'Willpower alone is the whole answer.', fact: false, explain: 'Recovery runs on systems: people, routines, plans, and environment. Willpower is one tool, not the ship.' },
  { statement: 'Telling someone about a craving can shrink it.', fact: true, explain: 'Saying it out loud moves it from a secret pull to a shared problem — and shared problems get solved.' },
  { statement: 'If I still think about using, recovery is not working.', fact: false, explain: 'Thoughts can visit without being obeyed. Frequency and intensity usually ease over time.' },
  { statement: 'Planning for triggers ahead of time helps in the moment.', fact: true, explain: 'A plan made while calm is a gift to your future self when the pull gets loud.' },
];

/* ── Game catalog ───────────────────────────────────────────────────
   Single source of truth for the mission deck + planet map.
   Shape: { id, title, family: 'Distraction'|'Mindful'|'Tactile',
            mins (display minutes), seconds (typical play length),
            xp, desc } */
export const GAME_FAMILIES = ['Distraction', 'Mindful', 'Tactile'];

export const GAMES = [
  { id: 'bubbles', title: 'Pop the Pull', family: 'Tactile', mins: 1, seconds: 45, xp: 15,
    desc: 'Pop soft bubbles until the pull gets quieter. Hands busy, mind settling.' },
  { id: 'breathing', title: 'Breath of Space', family: 'Mindful', mins: 1, seconds: 60, xp: 20,
    desc: 'Breathe with a growing planet — in for 4, hold for 4, out for 6.' },
  { id: 'myth', title: 'Myth or Fact', family: 'Distraction', mins: 2, seconds: 120, xp: 30,
    desc: 'Swipe through statements about recovery and keep what is true.' },
  { id: 'cycle', title: 'Break the Loop', family: 'Mindful', mins: 2, seconds: 120, xp: 30,
    desc: 'Place each stage of the cycle in orbit, then see where you can step out.' },
  { id: 'starcatch', title: 'Star Catch', family: 'Distraction', mins: 1, seconds: 45, xp: 20,
    desc: 'Catch falling stars before they drift past. Quick hands, quieter mind.' },
  { id: 'memory', title: 'Memory Match', family: 'Distraction', mins: 2, seconds: 120, xp: 25,
    desc: 'Flip the planet cards and find every matching pair.' },
  { id: 'cargo', title: 'Sort the Cargo', family: 'Distraction', mins: 2, seconds: 90, xp: 25,
    desc: 'Sort the ship’s cargo into the right bays, one crate at a time.' },
  { id: 'grounding', title: '5-4-3-2-1 Landing', family: 'Mindful', mins: 2, seconds: 120, xp: 25,
    desc: 'Land back in the room: five things you see, four you hear, and so on down.' },
  { id: 'focusdot', title: 'Focus Dot Body Scan', family: 'Mindful', mins: 2, seconds: 96, xp: 25,
    desc: 'Follow a slow dot of light from head to toe and soften each stop.' },
  { id: 'squish', title: 'Squish Blob', family: 'Tactile', mins: 1, seconds: 60, xp: 15,
    desc: 'Press and hold the blob. Squish the tension out, one squeeze at a time.' },
  { id: 'constellation', title: 'Trace the Constellation', family: 'Tactile', mins: 2, seconds: 90, xp: 25,
    desc: 'Tap the stars in order and draw a picture in the night sky.' },
];

export const gameById = (id) => GAMES.find((g) => g.id === id) || null;

/* Consecutive-day check-in streak ending today or yesterday.
   checkIns: [{ date: ISO string, ... }] (userData.zenoCheckIns). */
export function checkInStreak(checkIns = [], now = new Date()) {
  const days = new Set(
    (Array.isArray(checkIns) ? checkIns : [])
      .map((c) => { const d = new Date(c?.date); return Number.isNaN(d) ? null : d.toDateString(); })
      .filter(Boolean)
  );
  let streak = 0;
  const cursor = new Date(now);
  if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toDateString())) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}

export const MILESTONE_CHESTS = [1, 3, 7, 14, 30, 60, 90, 180, 365];
export const chestXP = (milestone) => Math.min(250, 25 + milestone);

const gameLesson = (id) => {
  const g = gameById(id);
  return { id: g.id, title: g.title, mins: g.mins, xp: g.xp, game: g.id, desc: g.desc };
};

/* Planet-map worlds. Lesson shape:
   { id, title, mins, xp, desc, game? (game id) | tab? + target? (app route) }
   A world with alwaysUnlocked:true never locks (support tools stay reachable). */
export const WORLDS = [
  { id: 'calm', name: 'World 1 · Calm Orbit', color: '#67D7E8', lessons: [
    gameLesson('breathing'),
    gameLesson('bubbles'),
    gameLesson('grounding'),
    gameLesson('squish'),
  ]},
  { id: 'mind', name: 'World 2 · Clear Signals', color: '#F2A9B8', lessons: [
    gameLesson('myth'),
    gameLesson('cycle'),
    gameLesson('memory'),
    gameLesson('cargo'),
  ]},
  { id: 'play', name: 'World 3 · Starlight Playground', color: '#B9A7F2', lessons: [
    gameLesson('starcatch'),
    gameLesson('constellation'),
    gameLesson('focusdot'),
  ]},
  { id: 'tools', name: 'World 4 · Mission Tools', color: '#F6C453', alwaysUnlocked: true, lessons: [
    { id: 'craving', title: 'Craving Manager', mins: 5, xp: 25, tab: 'tools', target: 'craving', desc: 'Your full craving toolkit, step by step.' },
    { id: 'grounding-tool', title: 'Grounding Tools', mins: 4, xp: 20, tab: 'tools', target: 'grounding', desc: 'Breathing, senses, and steadying self-talk.' },
    { id: 'relapse-plan', title: 'Relapse Plan', mins: 5, xp: 25, tab: 'tools', target: 'relapse', desc: 'Your warning signs and what-to-do list, ready ahead of time.' },
    { id: 'meetings', title: 'Meetings Near Me', mins: 3, xp: 20, tab: 'resources', target: 'meetings', desc: 'Find a room — in person or online.' },
    { id: 'journal', title: 'Journal', mins: 5, xp: 20, tab: 'tools', target: 'journal', desc: 'A daily prompt, or write about anything on your mind.' },
    { id: 'affirmations', title: 'Daily Affirmations', mins: 2, xp: 15, tab: 'tools', target: 'affirmations', desc: 'Motivational quotes and personal affirmations.' },
    { id: 'photodiary', title: 'Photo Diary', mins: 3, xp: 15, tab: 'tools', target: 'photodiary', desc: 'Document your recovery journey visually.' },
    { id: 'cbt', title: 'CBT Exercises', mins: 6, xp: 25, tab: 'tools', target: 'cbt', desc: 'Thought records, behavioural activation, and urge surfing.' },
    { id: 'cba', title: 'Cost-Benefit Analysis', mins: 6, xp: 25, tab: 'tools', target: 'cba', desc: 'Weigh the old orbit against the new one, honestly.' },
    { id: 'steps', title: '12 Steps Trail', mins: 6, xp: 25, tab: 'resources', target: 'twelve', desc: 'Walk the steps at your own pace.' },
  ]},
];
