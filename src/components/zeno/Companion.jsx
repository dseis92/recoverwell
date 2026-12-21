import React, { useEffect, useRef, useState } from 'react';
import { Send, Phone, MessageCircleHeart, ShieldAlert } from 'lucide-react';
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
];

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
  },
};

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
      <p className="flex items-center gap-2 text-base font-black" style={{ color: '#FFFFFF' }}>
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
          className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-black"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
        >
          <Phone size={17} /> Call or text 988 — Suicide &amp; Crisis Lifeline
        </a>
        <a
          href="tel:18006624357"
          className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-black"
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

export default function Companion({ userData }) {
  const [messages, setMessages] = useState([
    {
      from: 'nova',
      text: 'Hey, I am Nova, your ship companion. Rough sky or calm one, you can talk to me — about a craving, a trigger, a win, or nothing in particular. What is on your mind?',
    },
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
      setMessages((prev) => [...prev, reply.crisis ? { from: 'crisis' } : { from: 'nova', text: reply.text }]);
    }, delay);
    timers.current.push(t);
  };

  const send = (rawText, nextMode = mode) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    setMessages((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    const reply = novaReply(text, nextMode, userData, counters);
    queueNova(reply, reply.crisis ? 250 : 950);
  };

  const quickReply = (id) => {
    setMode(id);
    const opener = QUICK_OPENERS[id];
    setMessages((prev) => [...prev, { from: 'user', text: opener.user }]);
    queueNova({ text: opener.nova });
  };

  return (
    <section className="p-5" style={{ ...FONT, ...GLASS, color: '#FFFFFF' }} aria-label="Chat with Nova">
      <div className="flex items-center gap-3">
        <div
          className="zeno-float flex shrink-0 items-center justify-center rounded-full"
          style={{
            width: 58, height: 58,
            background: 'radial-gradient(circle at 35% 30%, rgba(103,215,232,0.4), rgba(103,215,232,0.12))',
            border: '1px solid rgba(103,215,232,0.45)',
          }}
        >
          <RobotCompanion size={44} />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-black leading-tight">Nova, your ship companion</h3>
          <p className="flex items-center gap-1.5 text-xs font-bold" style={{ color: '#C9C2E0' }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: '#5ED6A5' }} />
            Here with you · a companion, not a therapist
          </p>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="mt-4 space-y-3 overflow-y-auto pr-1"
        style={{ maxHeight: 380 }}
        aria-live="polite"
      >
        {messages.map((m, i) => {
          if (m.from === 'crisis') return <CrisisCard key={i} />;
          const mine = m.from === 'user';
          return (
            <div key={i} className={`flex ${mine ? 'justify-end' : 'justify-start'} items-end gap-2`}>
              {!mine && (
                <span className="mb-0.5 shrink-0"><RobotCompanion size={26} /></span>
              )}
              <p
                className="zeno-card-in max-w-[82%] px-4 py-3 text-sm font-semibold leading-relaxed"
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
                {m.text}
              </p>
            </div>
          );
        })}
        {typing && (
          <div className="flex items-end gap-2" aria-label="Nova is typing">
            <span className="mb-0.5 shrink-0"><RobotCompanion size={26} /></span>
            <span
              className="flex items-center gap-1.5 px-4 py-3.5"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '22px 22px 22px 6px' }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="zeno-breathe inline-block h-2 w-2 rounded-full"
                  style={{ background: '#67D7E8', animationDelay: `${i * 0.18}s` }}
                />
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_REPLIES.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => quickReply(q.id)}
            className="rounded-full px-3.5 py-2 text-[13px] font-extrabold transition active:scale-95"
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
          className="h-12 min-w-0 flex-1 rounded-3xl px-4 text-sm font-semibold outline-none"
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
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-40"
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
