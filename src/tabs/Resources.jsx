import React, { useState, useEffect } from 'react';
import { Phone, MapPin, Calendar, BookOpen, Search, ChevronRight, ArrowLeft, ExternalLink, LifeBuoy, MessageCircle, Heart, Users, Leaf, Star } from 'lucide-react';
import { Planet, StarMascot } from '../components/zeno/Art';
import { GuidedAudio, StoryCards } from '../components/zeno/Extras';

// ─── Crisis Hotlines (always visible) ──────────────────────────────────────────
const HOTLINES = [
  { name: 'SAMHSA National Helpline', number: '1-800-662-4357', desc: 'Substance use treatment referrals — free, confidential, 24/7', Icon: LifeBuoy, color: '#F6C453' },
  { name: 'Suicide & Crisis Lifeline', number: '988', desc: 'Mental health & crisis support — free, 24/7', Icon: Heart, color: '#F2A9B8' },
  { name: 'Crisis Text Line', number: 'Text HOME to 741741', desc: 'Text-based crisis support — free, 24/7', Icon: MessageCircle, color: '#67D7E8', isText: true },
  { name: 'AA Meeting Hotline', number: '1-800-839-1686', desc: 'Find an AA meeting near you', Icon: Users, color: '#8FE3B0' },
  { name: 'NA Meeting Hotline', number: '1-818-773-9999', desc: 'Narcotics Anonymous helpline', Icon: Leaf, color: '#B8A9E8' },
];

// ─── Treatment Finder (real SAMHSA locator, no sample directory) ──────────────
function TreatmentFinder() {
  return (
    <div className="space-y-4">
      <div className="zeno-card-in flex items-center gap-3 rounded-[28px] border border-white/15 bg-white/[0.08] backdrop-blur p-4">
        <Planet size={66} color="#67D7E8" className="zeno-float h-auto w-[52px] shrink-0 min-[390px]:w-[66px]" />
        <p className="min-w-0 break-words text-[#E3DEF5] text-sm font-semibold leading-relaxed">Chart a course to real treatment near you through SAMHSA's official locator — or call their free, confidential 24/7 helpline for referrals.</p>
      </div>
      <a
        href="https://findtreatment.gov"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[52px] w-full items-center justify-center gap-2 break-words rounded-[24px] px-4 py-3 text-center text-sm font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)', color: '#12303A' }}
      >
        <ExternalLink className="w-4 h-4" /> Search SAMHSA Treatment Locator
      </a>
      <a
        href="tel:18006624357"
        className="flex min-h-[52px] w-full items-center justify-center gap-2 break-words rounded-[24px] border border-white/15 bg-white/[0.08] px-4 py-3 text-center text-sm font-extrabold text-white backdrop-blur transition-all hover:bg-white/15 active:scale-[0.98] [overflow-wrap:anywhere]"
      >
        <Phone className="w-4 h-4" /> Call SAMHSA: 1-800-662-4357
      </a>
      <p className="text-[#A79BCB] text-xs text-center">Free, confidential, 24/7 — in English and Spanish.</p>
    </div>
  );
}

// ─── Meeting Finder ─────────────────────────────────────────────────────────────
const MEETINGS = [
  { type: 'AA', name: 'Alcoholics Anonymous', desc: 'The original 12-step fellowship. Open to anyone with a desire to stop drinking.', schedule: 'Daily meetings worldwide', url: 'https://www.aa.org/find-aa', color: 'blue' },
  { type: 'NA', name: 'Narcotics Anonymous', desc: '12-step fellowship for people recovering from drug addiction. No specific drug required.', schedule: 'Daily meetings worldwide', url: 'https://www.na.org', color: 'emerald' },
  { type: 'SMART', name: 'SMART Recovery', desc: 'Science-based alternative to 12-step. Uses CBT and motivational techniques. No higher power required.', schedule: 'Thousands of meetings weekly', url: 'https://www.smartrecovery.org', color: 'orange' },
  { type: 'Al-Anon', name: 'Al-Anon / Nar-Anon', desc: 'For family members and friends of people struggling with addiction.', schedule: 'Daily meetings worldwide', url: 'https://al-anon.org', color: 'purple' },
  { type: 'Refuge', name: 'Refuge Recovery', desc: 'Buddhist-inspired recovery program. Mindfulness and meditation based.', schedule: 'Growing national presence', url: 'https://refugerecovery.org', color: 'pink' },
  { type: 'Celebrate', name: 'Celebrate Recovery', desc: 'Christ-centered 12-step program for all types of hurts, hang-ups, and habits.', schedule: 'Churches nationwide', url: 'https://www.celebraterecovery.com', color: 'yellow' },
];

const MEETING_COLORS = {
  blue: '#67D7E8', emerald: '#8FE3B0', orange: '#F5B26B',
  purple: '#B8A9E8', pink: '#F2A9B8', yellow: '#F6C453',
};

function MeetingFinder() {
  return (
    <div className="space-y-3">
      <div className="zeno-card-in flex items-center gap-3 rounded-[28px] border border-white/15 bg-white/[0.08] backdrop-blur p-4">
        <StarMascot size={60} className="zeno-bob h-auto w-[48px] shrink-0 min-[390px]:w-[60px]" />
        <p className="min-w-0 break-words text-[#E3DEF5] text-sm font-semibold leading-relaxed">Support stations, charted. Each program's official site finds real meetings near you — in person or online.</p>
      </div>
      {MEETINGS.map((m, i) => {
        const color = MEETING_COLORS[m.color];
        return (
          <div key={m.type} className="zeno-card-in rounded-[28px] border border-white/15 bg-white/[0.08] backdrop-blur p-4 space-y-2" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center gap-3">
              <Planet size={46} color={color} className="h-auto w-[40px] shrink-0 min-[390px]:w-[46px]" />
              <span className="min-w-0 flex-1 break-words font-extrabold text-sm text-white">{m.name}</span>
              <span className="shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-black" style={{ color, borderColor: color + '66', background: color + '1f' }}>{m.type}</span>
            </div>
            <p className="break-words text-[#E3DEF5] text-xs font-semibold leading-relaxed">{m.desc}</p>
            <p className="flex items-center gap-1.5 break-words text-[#A79BCB] text-xs font-bold"><Calendar className="h-3.5 w-3.5 shrink-0" /> {m.schedule}</p>
            <a
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Find ${m.name} meetings on their official website (opens in a new tab)`}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 break-words rounded-[24px] px-4 py-2 text-center text-sm font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
              style={{ background: color + '2e', color: '#fff', border: `1px solid ${color}66` }}
            >
              <ExternalLink className="w-4 h-4" /> Find {m.type} meetings
            </a>
          </div>
        );
      })}
    </div>
  );
}

// ─── Recovery Articles ──────────────────────────────────────────────────────────
const ARTICLES = [
  {
    id: 1,
    title: 'Understanding the Stages of Recovery',
    category: 'Education',
    readTime: '5 min read',
    preview: 'Recovery is not a single event but a long-term process with distinct stages. Understanding where you are can help you navigate the journey...',
    content: `Recovery typically moves through several stages: pre-contemplation, contemplation, preparation, action, and maintenance. Each stage requires different strategies and support. In early recovery (0-90 days), the focus is on physical stabilization and building a support network. In middle recovery (3-18 months), the work shifts to addressing underlying issues and rebuilding relationships. In late recovery (18+ months), the focus turns to lifestyle management and growth.\n\nUnderstanding your stage helps you know what to expect. Early recovery is often the hardest physically, but the rewards compound over time. Many people in long-term recovery describe it as the most fulfilling period of their lives.`,
    emoji: '📖',
  },
  {
    id: 2,
    title: 'How to Build a Sober Support Network',
    category: 'Relationships',
    readTime: '4 min read',
    preview: 'Connection is one of the most powerful protective factors against relapse. Here\'s how to build genuine, sober support...',
    content: `A strong support network is one of the biggest predictors of sustained recovery. This network should include: a sponsor or recovery coach, sober friends, family members who support your recovery, a therapist or counselor, and a peer support group.\n\nBuilding this network takes time. Start by being honest about your recovery with people you trust. Attend meetings regularly — the relationships formed there are invaluable. Don't isolate. Connection is the opposite of addiction.\n\nIf old friendships centered on using, it may be necessary to create distance from those relationships. This is hard but necessary. New, sober connections will fill that void in time.`,
    emoji: '🤝',
  },
  {
    id: 3,
    title: 'Managing Post-Acute Withdrawal Syndrome (PAWS)',
    category: 'Health',
    readTime: '6 min read',
    preview: 'PAWS affects many people in recovery and can last months. Knowing what it is and how to manage it makes a huge difference...',
    content: `Post-Acute Withdrawal Syndrome (PAWS) refers to a set of symptoms that can appear weeks or months after the acute withdrawal phase ends. Common symptoms include mood swings, anxiety, difficulty concentrating, sleep disturbances, and intermittent cravings.\n\nPAWS is caused by the brain readjusting to functioning without the substance. It's a normal part of recovery, not a sign of failure.\n\nManaging PAWS:\n• Maintain a consistent sleep schedule\n• Exercise regularly — it's one of the most effective treatments\n• Eat nutritious food and stay hydrated\n• Practice stress management techniques\n• Be patient — PAWS symptoms improve with time\n• Talk to your doctor — some medications can help\n\nKnowing that what you're experiencing has a name and is temporary can make it much more manageable.`,
    emoji: '🧠',
  },
  {
    id: 4,
    title: 'The Science of Habit Change in Recovery',
    category: 'Science',
    readTime: '5 min read',
    preview: 'Understanding how habits form and how to replace them with healthier ones is central to lasting recovery...',
    content: `Addiction is, at its core, a habit disorder — a powerful, compulsive habit that hijacks the brain's reward circuitry. Recovery involves building new habits to replace old ones.\n\nThe habit loop has three parts: cue (trigger), routine (behavior), and reward (outcome). In addiction, the cue might be stress, the routine is using, and the reward is temporary relief. Recovery involves keeping the cue and reward but changing the routine.\n\nEffective replacement habits for recovery:\n• Exercise releases dopamine naturally\n• Social connection provides belonging (same reward as some substances)\n• Mindfulness trains the brain to pause before reacting\n• Creative activities provide stimulation and meaning\n\nHabit change takes an average of 66 days to stick, not 21 days as commonly believed. Be patient with yourself and celebrate small wins.`,
    emoji: '🔬',
  },
  {
    id: 5,
    title: 'Navigating Relationships in Recovery',
    category: 'Relationships',
    readTime: '4 min read',
    preview: 'Recovery changes you, and that affects every relationship in your life. Here\'s how to navigate these changes...',
    content: `Recovery transforms relationships — sometimes in difficult ways. Family members who were hurt by your addiction may not trust you immediately. Old friends who still use may no longer be safe for you. New sober connections may feel unfamiliar.\n\nKey principles for relationships in recovery:\n\n1. Earn trust through consistent action, not words. Trust is rebuilt slowly.\n2. Make amends when appropriate and possible, without expectations.\n3. Set boundaries with people who undermine your recovery.\n4. Communicate openly about your needs and limitations.\n5. Give relationships time. Healing doesn't happen overnight.\n\nMany people in recovery find that their relationships, once rebuilt on honesty, become deeper and more meaningful than they ever were.`,
    emoji: '💞',
  },
];

function RecoveryArticles() {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <div className="space-y-4">
        <button onClick={() => setSelected(null)} className="flex min-h-[44px] items-center gap-2 text-[#C9C2E0] hover:text-white transition-colors text-sm font-bold">
          <ArrowLeft className="w-4 h-4" /> Back to star charts
        </button>
        <div className="space-y-3">
          <Planet size={84} color={['#67D7E8','#F2A9B8','#F6C453','#8FE3B0','#B8A9E8'][(selected.id - 1) % 5]} className="zeno-float h-auto max-w-full" />
          <span className="inline-block px-2.5 py-1 bg-[#F2A9B8]/15 border border-[#F2A9B8]/40 text-[#F7C8C8] rounded-full text-[11px] font-extrabold">{selected.category}</span>
          <h2 className="break-words text-xl font-bold text-white">{selected.title}</h2>
          <p className="break-words text-[#C9C2E0] text-xs [overflow-wrap:anywhere]">{Math.max(1, Math.round(selected.content.split(/\s+/).length / 200))} min read · RecoverWell original summary — not medical advice. Sources: SAMHSA (samhsa.gov), NIDA (nida.nih.gov).</p>
          {selected.content.split('\n\n').map((para, i) => (
            <p key={i} className="whitespace-pre-wrap break-words text-[#EDE9FB] text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]">{para}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {ARTICLES.map(article => (
        <button
          key={article.id}
          onClick={() => setSelected(article)}
          className="zeno-card-in w-full bg-white/[0.08] backdrop-blur rounded-[28px] border border-white/15 p-4 text-left hover:bg-white/[0.12] hover:border-white/25 transition-all active:scale-[0.99]"
        >
          <div className="flex items-start gap-3">
            <Planet size={52} color={['#67D7E8','#F2A9B8','#F6C453','#8FE3B0','#B8A9E8'][(article.id - 1) % 5]} className="h-auto w-[44px] shrink-0 min-[390px]:w-[52px]" />
            <div className="flex-1 min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="break-words text-[11px] font-black uppercase tracking-wide text-[#F2A9B8]">{article.category}</span>
                <span className="text-[#C9C2E0] text-xs">•</span>
                <span className="text-[#A79BCB] text-xs">{Math.max(1, Math.round(article.content.split(/\s+/).length / 200))} min read</span>
              </div>
              <p className="mb-1 break-words text-white font-extrabold text-sm">{article.title}</p>
              <p className="line-clamp-2 break-words text-[#C9C2E0] text-xs leading-snug">{article.preview}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#C9C2E0] flex-shrink-0 mt-1" />
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── 12-Step Resources ──────────────────────────────────────────────────────────
const TWELVE_STEPS = [
  { n: 1, text: 'We admitted we were powerless over our addiction — that our lives had become unmanageable.' },
  { n: 2, text: 'Came to believe that a Power greater than ourselves could restore us to sanity.' },
  { n: 3, text: 'Made a decision to turn our will and our lives over to the care of God as we understood Him.' },
  { n: 4, text: 'Made a searching and fearless moral inventory of ourselves.' },
  { n: 5, text: 'Admitted to God, to ourselves, and to another human being the exact nature of our wrongs.' },
  { n: 6, text: 'Were entirely ready to have God remove all these defects of character.' },
  { n: 7, text: 'Humbly asked Him to remove our shortcomings.' },
  { n: 8, text: 'Made a list of all persons we had harmed, and became willing to make amends to them all.' },
  { n: 9, text: 'Made direct amends to such people wherever possible, except when to do so would injure them or others.' },
  { n: 10, text: 'Continued to take personal inventory and when we were wrong promptly admitted it.' },
  { n: 11, text: 'Sought through prayer and meditation to improve our conscious contact with God as we understood Him.' },
  { n: 12, text: 'Having had a spiritual awakening as the result of these steps, we tried to carry this message to addicts, and to practice these principles in all our affairs.' },
];

const BIG_BOOK_EXCERPTS = [
  {
    title: 'There Is a Solution',
    text: '"We, of Alcoholics Anonymous, know thousands of men and women who were once just as hopeless as Bill. Nearly all have recovered. They have solved the drink problem. We are average Americans. All sections of this country and many of its peoples are represented, as well as many political, economic, social, and religious backgrounds."',
  },
  {
    title: 'On Courage',
    text: '"Fear is an evil and corroding thread; the fabric of our existence was shot through with it. It set in motion trains of circumstances which brought us misfortune we felt we didn\'t deserve. But did not we, ourselves, set the ball rolling?"',
  },
  {
    title: 'The Promise',
    text: '"We are going to know a new freedom and a new happiness. We will not regret the past nor wish to shut the door on it. We will comprehend the word serenity and we will know peace."',
  },
];

function TwelveStepResources() {
  const [view, setView] = useState('steps');

  return (
    <div className="space-y-4">
      <div className="flex bg-white/[0.08] backdrop-blur rounded-[24px] p-1 gap-1">
        {[
          { id: 'steps', label: '12 Steps' },
          { id: 'bigbook', label: 'Big Book' },
          { id: 'serenity', label: 'Serenity Prayer' },
        ].map(v => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            aria-pressed={view === v.id}
            className={`min-h-[44px] min-w-0 flex-1 break-words rounded-2xl px-1 py-2 text-xs font-extrabold leading-tight transition-all ${view === v.id ? 'text-[#12303A]' : 'text-[#C9C2E0]'}`}
            style={view === v.id ? { background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)' } : undefined}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === 'steps' && (
        <div className="space-y-2">
          {TWELVE_STEPS.map(s => (
            <div key={s.n} className="zeno-card-in flex gap-3 bg-white/[0.08] backdrop-blur rounded-[28px] border border-white/15 p-4" style={{ animationDelay: `${s.n * 40}ms` }}>
              <div className="w-9 h-9 rounded-full bg-[#67D7E8]/15 border border-[#67D7E8]/40 flex items-center justify-center text-[#67D7E8] font-black text-sm flex-shrink-0">
                {s.n}
              </div>
              <p className="min-w-0 break-words text-[#EDE9FB] text-sm font-semibold leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      {view === 'bigbook' && (
        <div className="space-y-3">
          <p className="break-words text-[#C9C2E0] text-xs">Excerpts from <em>Alcoholics Anonymous</em> (The Big Book), © Alcoholics Anonymous World Services, Inc. Reproduced for personal recovery use; AA is not affiliated with RecoverWell.</p>
          {BIG_BOOK_EXCERPTS.map((e, i) => (
            <div key={i} className="bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/10 p-4 space-y-2">
              <p className="text-[#F6C453] text-xs font-black uppercase tracking-wide">{e.title}</p>
              <p className="break-words text-[#EDE9FB] text-sm italic leading-relaxed">{e.text}</p>
            </div>
          ))}
        </div>
      )}

      {view === 'serenity' && (
        <div className="space-y-4">
          <div className="bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/10 p-6 text-center space-y-4">
            <p className="text-[#F6C453] text-xs font-black uppercase tracking-[0.18em]">The Serenity Prayer</p>
            <p className="break-words text-base font-medium italic leading-relaxed text-white min-[390px]:text-lg">
              "God, grant me the serenity<br />
              to accept the things I cannot change,<br />
              courage to change the things I can,<br />
              and wisdom to know the difference."
            </p>
            <p className="text-[#A79BCB] text-xs">— Reinhold Niebuhr</p>
          </div>
          <div className="bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/10 p-4">
            <p className="text-white font-semibold text-sm mb-2">The 3 Principles</p>
            <div className="space-y-2">
              {[
                { label: 'Serenity', desc: 'Peace with what you cannot control' },
                { label: 'Courage', desc: 'Strength to change what you can' },
                { label: 'Wisdom', desc: 'Knowing the difference between the two' },
              ].map(p => (
                <div key={p.label} className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#67D7E8] mt-1.5 flex-shrink-0" />
                  <div className="min-w-0 break-words">
                    <span className="text-[#67D7E8] text-sm font-extrabold">{p.label}: </span>
                    <span className="text-[#E3DEF5] text-sm">{p.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Resources Tab ─────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'crisis', label: 'Lifelines', Icon: LifeBuoy },
  { id: 'treatment', label: 'Treatment', Icon: MapPin },
  { id: 'meetings', label: 'Meetings', Icon: Users },
  { id: 'articles', label: 'Star Charts', Icon: BookOpen },
  { id: 'twelve', label: '12 Steps', Icon: Star },
  { id: 'lessons', label: 'Lessons', Icon: Leaf },
];

export default function Resources({ initialSection }) {
  const [activeSection, setActiveSection] = useState(initialSection || 'crisis');
  useEffect(() => { if (initialSection) setActiveSection(initialSection); }, [initialSection]);

  return (
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Star charts & support</h1>
          <p className="text-[#A79BCB] text-sm font-semibold">Real stations, real people, charted for you</p>
        </div>
        <Planet size={74} color="#F2A9B8" className="zeno-float h-auto w-[56px] shrink-0 min-[390px]:w-[74px]" />
      </div>

      {/* Section tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-[24px] border border-white/10 bg-white/[0.08] p-1 backdrop-blur min-[430px]:grid-cols-6" role="tablist" aria-label="Resource sections">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            role="tab" aria-selected={activeSection === s.id}
            className={`flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 transition-all ${
              activeSection === s.id ? 'text-[#12303A]' : 'hover:bg-white/10'
            }`}
            style={activeSection === s.id ? { background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)' } : undefined}
          >
            <s.Icon className={`h-5 w-5 ${activeSection === s.id ? 'text-[#12303A]' : 'text-[#F2A9B8]'}`} />
            <span className={`max-w-full break-words text-center text-[11px] font-extrabold leading-tight ${activeSection === s.id ? 'text-[#12303A]' : 'text-[#A79BCB]'}`}>
              {s.label}
            </span>
          </button>
        ))}
      </div>

      {/* Crisis section */}
      {activeSection === 'crisis' && (
        <div className="space-y-3">
          <div className="rounded-[24px] border border-[#F6C453]/50 bg-[#F6C453]/10 p-4">
            <p className="text-[#F6C453] text-sm font-extrabold">If you are in immediate danger, call <a href="tel:911" className="underline underline-offset-2">911</a> now.</p>
            <p className="text-[#E3DEF5] text-xs font-semibold mt-1">Reaching out is steering, not failing. Every line below is free and confidential.</p>
          </div>
          {HOTLINES.map((h, i) => (
            <div key={i} className="zeno-card-in bg-white/[0.08] backdrop-blur rounded-[28px] border border-white/15 p-4 space-y-3" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border" style={{ background: h.color + '22', borderColor: h.color + '55' }}>
                  <h.Icon className="w-5 h-5" style={{ color: h.color }} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-white font-extrabold text-sm">{h.name}</p>
                  <p className="mt-0.5 break-words text-[#C9C2E0] text-xs font-semibold">{h.desc}</p>
                </div>
              </div>
              {h.isText ? (
                <a
                  href="sms:741741?&body=HOME"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 break-words rounded-[24px] bg-white/15 px-4 py-2.5 text-center text-sm font-semibold text-white transition-all hover:brightness-110 [overflow-wrap:anywhere]"
                >
                  {h.number}
                </a>
              ) : (
                <a
                  href={`tel:${h.number.replace(/\D/g, '')}`}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 break-words rounded-[24px] bg-white/15 px-4 py-2.5 text-center text-sm font-semibold text-white transition-all hover:brightness-110 [overflow-wrap:anywhere]"
                >
                  <Phone className="w-4 h-4" /> {h.number}
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {activeSection === 'treatment' && <TreatmentFinder />}
      {activeSection === 'meetings' && <MeetingFinder />}
      {activeSection === 'articles' && <RecoveryArticles />}
      {activeSection === 'twelve' && <TwelveStepResources />}
      {activeSection === 'lessons' && (
        <div className="space-y-4">
          <GuidedAudio />
          <StoryCards />
        </div>
      )}
    </div>
  );
}
