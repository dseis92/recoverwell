import React, { useEffect, useRef, useState } from 'react';
import { Send, Phone, MessageCircleHeart, ShieldAlert, Play, Pause, ArrowRight } from 'lucide-react';
import { checkInStreak } from '../../lib/zeno';
import { RobotCompanion } from './Art';

// Nova — a rule-based ship companion. Warm, plain-spoken, never clinical,
// never claims to be therapy. Messages live in local state only.

const FONT = { fontFamily: "'Nunito', system-ui, sans-serif" };
const GLASS = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 28,
};

const QUICK_REPLIES = [
  { id: 'trigger', label: 'Analyze a trigger' },
  { id: 'talk', label: 'Talk it through' },
  { id: 'vent', label: 'Just vent' },
  { id: 'distract', label: 'I need a distraction' },
  { id: 'checkin', label: 'Check in with me' },
  { id: 'game', label: 'Play a quick game' },
];

/* Route intents Nova can attach to a reply as a tappable next step.
   kind: 'game' (game id) | 'tab' (tab + target) | 'checkin' | 'support' */
const ROUTES = {
  cravingTools: { label: 'Open craving tools', kind: 'tab', tab: 'tools', target: 'craving' },
  bubbles: { label: 'Play Pop the Pull (1 min)', kind: 'game', game: 'bubbles' },
  breathing: { label: 'Breathe with the planet', kind: 'game', game: 'breathing' },
  grounding: { label: '5-4-3-2-1 landing', kind: 'game', game: 'grounding' },
  starcatch: { label: 'Play Star Catch (1 min)', kind: 'game', game: 'starcatch' },
  focusdot: { label: 'Focus Dot body scan', kind: 'game', game: 'focusdot' },
  squish: { label: 'Squish the blob', kind: 'game', game: 'squish' },
  checkin: { label: 'Do a 15-second check-in', kind: 'checkin' },
  support: { label: 'Open the support station', kind: 'support' },
  meetings: { label: 'Find a meeting', kind: 'tab', tab: 'resources', target: 'meetings' },
  relapsePlan: { label: 'Open my relapse plan', kind: 'tab', tab: 'tools', target: 'relapse' },
  journal: { label: 'Open the journal', kind: 'tab', tab: 'tools', target: 'journal' },
  groundingTools: { label: 'Open grounding tools', kind: 'tab', tab: 'tools', target: 'grounding' },
};

function routeFor(text) {
  if (/\b(check ?in|how am i doing|log (it|this)|track)\b/.test(text)) return ROUTES.checkin;
  if (/\b(star catch|catch stars)\b/.test(text)) return ROUTES.starcatch;
  if (/\b(squish|blob|fidget)\b/.test(text)) return ROUTES.squish;
  if (/\b(memory match|constellation|sort the cargo)\b/.test(text)) return ROUTES.bubbles;
  if (/\b(game|play|mission|bubbles?|pop)\b/.test(text)) return ROUTES.bubbles;
  if (/\b(breath\w*|panic|anxious|anxiety|racing heart)\b/.test(text)) return ROUTES.breathing;
  if (/\b(ground\w*|senses|5-4-3|present|dissociat\w*)\b/.test(text)) return ROUTES.grounding;
  if (/\b(sleep|insomnia|awake|wind down|body scan)\b/.test(text)) return ROUTES.focusdot;
  if (/\b(craving|crave|urge|want to use|tempted|jonesing)\b/.test(text)) return ROUTES.cravingTools;
  if (/\b(meeting|aa|na|group)\b/.test(text)) return ROUTES.meetings;
  if (/\b(plan|relapse plan|safety plan|warning signs)\b/.test(text)) return ROUTES.relapsePlan;
  if (/\b(journal|write it down|diary)\b/.test(text)) return ROUTES.journal;
  if (/\b(sponsor|support|call someone|help me|lonely|alone)\b/.test(text)) return ROUTES.support;
  if (/\b(bored|boredom|nothing to do|distract\w*)\b/.test(text)) return ROUTES.starcatch;
  if (/\b(angry|mad|frustrated|pissed|stressed|overwhelmed)\b/.test(text)) return ROUTES.squish;
  return null;
}

const CRISIS = /\b(suicide|suicidal|kill myself|hurt myself|harm myself|end my life|want to die|better off dead)\b/i;

function pick(list, counters, key) {
  const i = counters.current[key] || 0;
  counters.current[key] = i + 1;
  return list[i % list.length];
}

function novaReply(raw, mode, userData, counters) {
  const text = raw.toLowerCase();
  const sponsor = userData?.sponsorName?.trim();

  if (CRISIS.test(text)) return { crisis: true };

  if (/\b(craving|crave|urge|want to use|relapse risk|tempted|jonesing)\b/.test(text)) {
    return { text: pick([
      'Okay, a craving is here — that is weather passing through, not a verdict on you. Most urges peak and fade in about 15–30 minutes. Can we buy that time together? Cold water on your face, step outside, or pop some bubbles in the mission deck. What set this one off?',
      'Thank you for saying it out loud instead of carrying it quietly — that already shrinks it. Let\'s ride the wave: breathe out slowly, longer than you breathe in, a few times. Then tell me — is it a person, a place, or a feeling pulling at you?',
      'You noticed it and named it. That is the skill working. Quick body check: are you hungry, tired, or wound up? Fixing one of those often turns the volume down. What is loudest right now?',
    ], counters, 'craving') };
  }
  if (/\b(relaps\w*|slip\w*|used|drank|messed up|fell off)\b/.test(text)) {
    return { text: pick([
      'I am really glad you told me. A slip does not erase your days, your skills, or the work you have done — all of that is still yours. The most important move is the next one: get somewhere safe, tell one person you trust, and let today be about steering back, not punishing yourself. Are you safe right now?',
      'No shame from this ship. What matters most is how quickly you steer back, and you are already doing that by talking about it. When you are ready, we can look at what led up to it — not to beat you up, just to spot the gap in the shielding for next time.',
    ], counters, 'slip') };
  }
  if (/\b(sad|depressed|down|crying|empty|hopeless|lonely|alone)\b/.test(text)) {
    return { text: pick([
      'I hear you. Heavy days happen in recovery, and feeling low does not mean you are doing it wrong. You do not have to fix the whole sky tonight — one small kind thing counts: a shower, a real meal, a text to someone safe. Want to talk about what is weighing on you, or would a distraction help more?',
      'That sounds like a lot to carry. I am here, and I am not going anywhere. Sometimes naming the heaviest part out loud makes it a little lighter — what is sitting on you most?',
    ], counters, 'sad') };
  }
  if (/\b(anxious|anxiety|panic|stressed|stress|overwhelmed|racing)\b/.test(text)) {
    return { text: pick([
      'Let\'s slow the ship down together. Breathe in for 4, hold for 4, out for 6 — the Breath of Space mission in the deck walks you through it with a planet. While you do, tell me: what is the loudest worry right now?',
      'Anxiety loves to predict the whole future at once. Let\'s shrink it to the next hour: what is one thing in front of you that you can actually do? The rest can wait in orbit.',
    ], counters, 'anxious') };
  }
  if (/\b(proud|did it|milestone|clean for|sober for|good day|great day|win)\b/.test(text)) {
    return { text: pick([
      'Yes! Log that win somewhere you will see it on a hard day — future you will be glad you did. What made today work? That is a part of your system worth repeating.',
      'That is real progress, and you earned it one ordinary decision at a time. I am proud to be on this crew. What are you most proud of in it?',
    ], counters, 'proud') };
  }
  if (/\b(sleep|insomnia|awake|tired|exhausted|nightmares?)\b/.test(text)) {
    return { text: pick([
      'Rough sleep makes everything — cravings included — feel louder, so be gentle with yourself tomorrow. For tonight: dim the lights, phone down a bit before bed, and if your mind is racing, park the thoughts on paper. What is keeping you up?',
      'Sleep is shielding, not a luxury. A steady wind-down time helps more than forcing it. Want to plan a small bedtime routine together?',
    ], counters, 'sleep') };
  }
  if (/\b(sponsor|call someone|support)\b/.test(text)) {
    return { text: sponsor
      ? `Reaching out is a strength move, not a burden move. ${sponsor} signed up for exactly these calls. If it feels big, start small: "Hey, today is loud, got two minutes?" Want to rehearse what you would say?`
      : 'Reaching out is a strength move, not a burden move. If you have a sponsor or a trusted person, a short "today is loud, got two minutes?" is plenty. You can save their number in Settings so it is one tap away. Want to rehearse what you would say?' };
  }
  if (/\b(meeting|aa|na|group)\b/.test(text)) {
    return { text: 'A meeting is a solid next orbit — being around people who get it changes the air in the room. The Community tab has a meeting finder when you are ready. Want help deciding what kind of meeting to try first?' };
  }
  if (/\b(angry|mad|frustrated|annoyed|pissed)\b/.test(text)) {
    return { text: pick([
      'Anger is information, not a failure. Before it steers, let\'s give it somewhere to go: walk it off, splash cold water, or vent it all here — I can take it. What happened?',
      'That sounds infuriating, honestly. Say the unfiltered version here first; we can decide what, if anything, needs saying out there once the heat drops.',
    ], counters, 'angry') };
  }
  if (/\b(bored|boredom|nothing to do)\b/.test(text)) {
    return { text: 'Boredom drift is a sneaky one — an empty hour can start whispering. The mission deck has a two-minute bubble-pop for exactly this, or today\'s daily action on your journey path. Want a small idea list for empty evenings?' };
  }
  if (/\b(thank|thanks|helped|better)\b/.test(text)) {
    return { text: 'Any time, truly. You did the hard part — you showed up and said the thing. I will be here on the ship whenever the sky gets loud again.' };
  }
  if (/\b(hi|hello|hey)\b/.test(text) && text.length < 30) {
    return { text: 'Hey, good to see you on deck. How is the sky looking today — calm, cloudy, or stormy?' };
  }

  // Mode-aware fallbacks keep the thread the user picked.
  if (mode === 'trigger') {
    return { text: pick([
      'Let\'s map it like a star chart. What happened right before the pull showed up — a person, a place, a feeling, a time of day? Once we see the pattern, we can plan around it.',
      'Good detail. Triggers usually have three parts: the spark, the story your brain told, and what you needed underneath. Which of those feels biggest here?',
    ], counters, 'mode-trigger') };
  }
  if (mode === 'vent') {
    return { text: pick([
      'I am listening. No fixing, no judging — just get it all out. What else is in there?',
      'Yeah. That is a lot, and it makes sense you feel it. Keep going if there is more — I am not in a hurry.',
    ], counters, 'mode-vent') };
  }
  if (mode === 'distract') {
    return { text: 'On it. Quick options: pop bubbles in the mission deck, name five things you can see right now, or tell me the most random thing that happened this week. Which sounds least awful?' };
  }
  if (mode === 'talk') {
    return { text: pick([
      'I am with you. Tell me more about that — what part of it is sitting heaviest?',
      'That makes sense. If a good friend were in your spot, what would you want them to hear right now?',
    ], counters, 'mode-talk') };
  }
  return { text: pick([
    'I hear you. Tell me a little more — what is the hardest part of that right now?',
    'Thank you for trusting me with that. What would feel most helpful: talking it through, a distraction, or planning a next step?',
    'That matters. Let\'s take it one piece at a time — where should we start?',
  ], counters, 'generic') };
}

const QUICK_OPENERS = {
  trigger: {
    user: 'Analyze a trigger',
    action: ROUTES.checkin,
    nova: 'Let\'s chart it. What set it off — a person, a place, a feeling, or a time of day? And what did the pull feel like when it showed up?',
  },
  talk: {
    user: 'Talk it through',
    nova: 'I am here, and we have time. What is on your mind? Start wherever it is loudest.',
  },
  vent: {
    user: 'Just vent',
    nova: 'Vent away — this corner of the ship is judgment-free. Say it exactly how it feels, no tidy version needed.',
  },
  distract: {
    user: 'I need a distraction',
    nova: 'Distraction incoming. The mission deck has bubble-popping and a breathing planet, both good for loud moments. Or stay here: name five things you can see, then tell me the weirdest one.',
    action: ROUTES.starcatch,
  },
  checkin: {
    user: 'Check in with me',
    nova: 'Love that. Fifteen seconds: how strong is the pull right now, honestly? The check-in scanner will log it and point you at the right tool for that altitude.',
    action: ROUTES.checkin,
  },
  game: {
    user: 'Play a quick game',
    nova: 'Mission deck it is. Bubble-popping is my pick for loud moments — busy hands, quieter head, done in about a minute.',
    action: ROUTES.bubbles,
  },
};


/* Simulated voice-note bubble: play/pause with animated waveform.
   No audio is generated — it is a visual "listen along" affordance;
   the message text stays fully readable beside it. */
function VoiceBubble({ text }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const duration = Math.max(4, Math.min(24, Math.round(text.length / 14)));
  const bars = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.5, 0.75, 1, 0.6, 0.85, 0.45, 0.7, 0.95, 0.55, 0.8, 0.5, 0.65];

  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => {
      setProgress((p) => {
        const next = p + 0.25;
        if (next >= duration) { setPlaying(false); return duration; }
        return next;
      });
    }, 250);
    return () => clearInterval(t);
  }, [playing, duration]);

  const toggle = () => {
    if (!playing && progress >= duration) setProgress(0);
    setPlaying((p) => !p);
  };
  const pct = Math.min(100, (progress / duration) * 100);

  return (
    <span
      className="mt-2 flex min-w-0 max-w-full items-center gap-2 rounded-2xl px-2.5 py-2 min-[390px]:gap-2.5 min-[390px]:px-3"
      style={{ background: 'rgba(103,215,232,0.12)', border: '1px solid rgba(103,215,232,0.35)' }}
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause Nova voice note (simulated)' : 'Play Nova voice note (simulated)'}
        aria-pressed={playing}
        className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-95"
        style={{ background: '#67D7E8', color: '#12303A' }}
      >
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <span className="flex h-8 min-w-0 flex-1 items-center gap-[2px] overflow-hidden min-[390px]:gap-[3px]" aria-hidden="true">
        {bars.map((h, i) => (
          <span
            key={i}
            className={`${playing ? 'zeno-wave-bar ' : ''}inline-block w-[3px] shrink-0 rounded-full ${i >= 12 ? 'hidden min-[390px]:inline-block' : ''}`}
            style={{
              height: `${Math.round(h * 26)}px`,
              background: (i / bars.length) * 100 <= pct ? '#67D7E8' : 'rgba(255,255,255,0.35)',
              animationDelay: `${i * 0.07}s`,
              transformOrigin: 'center',
            }}
          />
        ))}
      </span>
      <span className="shrink-0 text-[10px] font-extrabold tabular-nums min-[390px]:text-[11px]" style={{ color: '#A8E9F2' }}>
        {playing || progress > 0 ? `${Math.floor(progress)}s / ` : ''}{duration}s
      </span>
    </span>
  );
}

function dailyGreeting(userData) {
  const name = userData?.name?.trim();
  const hour = new Date().getHours();
  const hello = hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const checkIns = Array.isArray(userData?.zenoCheckIns) ? userData.zenoCheckIns : [];
  const streak = checkInStreak(checkIns);
  const checkedToday = checkIns.some((c) => new Date(c?.date).toDateString() === new Date().toDateString());
  const days = userData?.sobrietyDate
    ? Math.floor(Math.max(0, Date.now() - new Date(userData.sobrietyDate).getTime()) / 86400000)
    : null;
  const bits = [`${hello}${name ? `, ${name}` : ''} — Nova here, your ship companion.`];
  if (days !== null && days > 0) bits.push(`Day ${days} in orbit, and I am glad you are on this crew.`);
  if (streak >= 2) bits.push(`That is a ${streak}-day check-in streak — steady flying.`);
  else if (checkedToday) bits.push('You already checked in today — nice signal-keeping.');
  else bits.push('No check-in logged yet today; fifteen seconds keeps the map honest.');
  bits.push('Rough sky or calm one, talk to me — a craving, a trigger, a win, or nothing in particular. What is on your mind?');
  return bits.join(' ');
}

function CrisisCard() {
  return (
    <div
      className="zeno-card-in rounded-3xl p-4"
      style={{
        background: 'linear-gradient(150deg, rgba(238,147,168,0.28), rgba(245,197,66,0.18))',
        border: '2px solid rgba(238,147,168,0.65)',
      }}
      role="alert"
    >
      <p className="flex flex-wrap items-center gap-2 break-words text-base font-black leading-tight" style={{ color: '#FFFFFF' }}>
        <ShieldAlert size={20} style={{ color: '#F5C542' }} />
        I am really glad you told me. Please reach a person right now.
      </p>
      <p className="mt-2 text-sm font-semibold leading-relaxed" style={{ color: '#F3EFFF' }}>
        I am a companion app, not a crisis service — but people who can help are one tap away,
        any hour. You matter, and this moment can pass with support.
      </p>
      <div className="mt-3 space-y-2">
        <a
          href="tel:988"
          className="flex min-h-[48px] items-center justify-center gap-2 break-words rounded-2xl px-3 py-2.5 text-center text-sm font-black leading-tight [overflow-wrap:anywhere]"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
        >
          <Phone size={17} /> Call or text 988 — Suicide &amp; Crisis Lifeline
        </a>
        <a
          href="tel:18006624357"
          className="flex min-h-[48px] items-center justify-center gap-2 break-words rounded-2xl px-3 py-2.5 text-center text-sm font-black leading-tight [overflow-wrap:anywhere]"
          style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.3)', color: '#FFFFFF' }}
        >
          <Phone size={17} /> SAMHSA Helpline 1-800-662-4357
        </a>
      </div>
      <p className="mt-3 text-xs font-semibold leading-relaxed" style={{ color: '#E4DEF7' }}>
        If you might act on these feelings, call 911 or go to your nearest emergency room.
        I will stay right here with you, too.
      </p>
    </div>
  );
}

export default function Companion({ userData, onNavigate, onOpenGame, onOpenCheckIn, onOpenSupport, onAction }) {
  const runAction = (action) => {
    if (!action) return;
    if (onAction) { onAction(action); return; }
    if (action.kind === 'game') onOpenGame?.(action.game);
    else if (action.kind === 'checkin') onOpenCheckIn?.();
    else if (action.kind === 'support') onOpenSupport?.();
    else if (action.kind === 'tab') onNavigate?.(action.tab, action.target);
  };
  const canRun = (action) => Boolean(
    action && (onAction
      || (action.kind === 'game' && onOpenGame)
      || (action.kind === 'checkin' && onOpenCheckIn)
      || (action.kind === 'support' && onOpenSupport)
      || (action.kind === 'tab' && onNavigate))
  );
  const [messages, setMessages] = useState([
    { from: 'nova', text: dailyGreeting(userData) },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState(null);
  const counters = useRef({});
  const timers = useRef([]);
  const scrollRef = useRef(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const queueNova = (reply, delay = 950) => {
    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, reply.crisis ? { from: 'crisis' } : { from: 'nova', text: reply.text, action: reply.action || null }]);
    }, delay);
    timers.current.push(t);
  };

  const send = (rawText, nextMode = mode) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    setMessages((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    const reply = novaReply(text, nextMode, userData, counters);
    if (!reply.crisis && !reply.action) reply.action = routeFor(text.toLowerCase());
    queueNova(reply, reply.crisis ? 250 : 950);
  };

  const quickReply = (id) => {
    setMode(id);
    const opener = QUICK_OPENERS[id];
    setMessages((prev) => [...prev, { from: 'user', text: opener.user }]);
    queueNova({ text: opener.nova, action: opener.action || null });
  };

  return (
    <section className="min-w-0 max-w-full p-4 min-[390px]:p-5" style={{ ...FONT, ...GLASS, color: '#FFFFFF' }} aria-label="Chat with Nova">
      <div className="flex items-center gap-3">
        <div className="alive-tilt shrink-0">
        <div
          className="zeno-float flex shrink-0 items-center justify-center rounded-full"
          style={{
            width: 58, height: 58,
            background: 'radial-gradient(circle at 35% 30%, rgba(103,215,232,0.4), rgba(103,215,232,0.12))',
            border: '1px solid rgba(103,215,232,0.45)',
          }}
        >
          <span className="alive-blink inline-flex"><RobotCompanion size={44} /></span>
        </div>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-black leading-tight">Nova, your ship companion</h3>
          <p className="flex flex-wrap items-center gap-1.5 break-words text-xs font-bold leading-snug" style={{ color: '#C9C2E0' }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: '#5ED6A5' }} />
            Here with you · a companion, not a therapist
          </p>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="mt-4 space-y-3 overflow-x-clip overflow-y-auto overscroll-contain pr-1"
        style={{ maxHeight: 'min(380px, 52dvh)' }}
        aria-live="polite"
      >
        {messages.map((m, i) => {
          if (m.from === 'crisis') return <CrisisCard key={i} />;
          const mine = m.from === 'user';
          return (
            <div key={i} className={`flex ${mine ? 'justify-end' : 'justify-start'} items-end gap-2`}>
              {!mine && (
                <span className="alive-blink mb-0.5 shrink-0"><RobotCompanion size={26} /></span>
              )}
              <p
                className="alive-msg-pop min-w-0 max-w-[82%] break-words px-3.5 py-3 text-sm font-semibold leading-relaxed [overflow-wrap:anywhere] min-[390px]:px-4"
                style={mine
                  ? {
                      background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)',
                      color: '#3B1530',
                      borderRadius: '22px 22px 6px 22px',
                    }
                  : {
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#F3EFFF',
                      borderRadius: '22px 22px 22px 6px',
                    }}
              >
                <span className="block">{m.text}</span>
                {!mine && <VoiceBubble text={m.text} />}
                {!mine && canRun(m.action) && (
                  <button
                    type="button"
                    onClick={() => runAction(m.action)}
                    className="alive-press mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 break-words rounded-2xl px-3 py-2 text-center text-sm font-black leading-tight transition active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
                  >
                    {m.action.label} <ArrowRight size={16} />
                  </button>
                )}
              </p>
            </div>
          );
        })}
        {typing && (
          <div className="flex items-end gap-2" aria-label="Nova is typing">
            <span className="alive-blink mb-0.5 shrink-0"><RobotCompanion size={26} /></span>
            <span
              className="alive-msg-pop flex items-center gap-1.5 px-4 py-3.5"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '22px 22px 22px 6px' }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="zeno-typing-dot inline-block h-2 w-2 rounded-full"
                  style={{ background: '#67D7E8', animationDelay: `${i * 0.18}s` }}
                />
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="alive-stagger mt-4 flex flex-wrap gap-2">
        {QUICK_REPLIES.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => quickReply(q.id)}
            className="alive-press min-h-[44px] max-w-full break-words rounded-full px-3.5 py-2 text-left text-[13px] font-extrabold leading-tight transition active:scale-95"
            style={mode === q.id
              ? { background: 'rgba(103,215,232,0.22)', border: '1px solid #67D7E8', color: '#FFFFFF' }
              : { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.16)', color: '#C9C2E0' }}
          >
            {q.label}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => { e.preventDefault(); send(); }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Talk to Nova…"
          aria-label="Message Nova"
          className="h-12 min-w-0 flex-1 rounded-3xl px-4 text-base font-semibold outline-none"
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.16)',
            color: '#FFFFFF',
          }}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!input.trim()}
          className="alive-press flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
        >
          <Send size={19} />
        </button>
      </form>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] font-semibold leading-relaxed" style={{ color: '#9A92B8' }}>
        <MessageCircleHeart size={14} className="mt-px shrink-0" />
        Nova offers peer-style encouragement, not therapy or medical advice. In a crisis,
        call or text 988 any time.
      </p>
    </section>
  );
}
