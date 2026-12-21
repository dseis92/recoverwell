import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Copy, Check, Share2, ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react';
import { Astronaut, Planet, StarMascot, GuideMascot, Chest } from './Art';
import { awardXP, levelForXP, MILESTONE_CHESTS } from '../../lib/zeno';
import { SparkleBurst, CountUp } from './Alive';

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

/* Case-study extras: guided audio, illustrative stories, weekly report,
   share card, healing timeline, and in-concept loading/empty states.
   Every component renders standalone — all props optional/defaulted.
   Original copy and art only; no external media. */

const FONT = { fontFamily: "'Nunito', system-ui, sans-serif" };
const GLASS = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  borderRadius: 28,
};
const CTA = {
  background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)',
  color: '#3B1530',
  borderRadius: 24,
};
const INK = '#FFFFFF';
const BODY = '#C9C2E0';
const MUTED = '#C4BBDE';

function Shell({ label, children, style }) {
  return (
    <section className="alive-msg-pop min-w-0 max-w-full p-4 min-[390px]:p-5" style={{ ...FONT, ...GLASS, color: INK, ...style }} aria-label={label}>
      {children}
    </section>
  );
}

/* ── Loading / empty / error states (in-concept) ──────────────────── */

export function ZenoSkeleton({ rows = 3, label = 'Loading your orbit…' }) {
  return (
    <div role="status" aria-label={label} style={FONT}>
      <div className="flex items-center gap-3">
        <span className="zeno-skeleton-star" aria-hidden="true" />
        <span className="min-w-0 break-words text-sm font-extrabold leading-snug" style={{ color: BODY }}>{label}</span>
      </div>
      <div className="alive-stagger mt-4 space-y-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="zeno-skeleton" style={{ height: i === 0 ? 72 : 52, width: `${100 - i * 9}%` }} />
        ))}
      </div>
    </div>
  );
}

export function ZenoEmpty({ title = 'Nothing in this orbit yet', body, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center px-4 py-6 text-center" style={FONT}>
      <div className="zeno-float relative"><AliveSparkles /><GuideMascot size={76} pose="sleep" /></div>
      <p className="mt-3 max-w-full break-words text-base font-black leading-tight" style={{ color: INK }}>{title}</p>
      {body && <p className="mt-1 w-full max-w-xs break-words text-sm font-semibold leading-relaxed" style={{ color: BODY }}>{body}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="alive-press alive-lift mt-4 flex min-h-[48px] max-w-full items-center justify-center break-words px-5 py-2.5 text-center text-sm font-extrabold leading-tight transition active:scale-[0.98]"
          style={CTA}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ZenoError({ title = 'A little space static', body = 'Something did not load. Your progress is safe — try again in a moment.', onRetry }) {
  return (
    <div className="flex flex-col items-center px-4 py-6 text-center" style={FONT} role="alert">
      <div className="zeno-bob relative"><AliveSparkles /><Astronaut size={76} /></div>
      <p className="mt-3 text-base font-black" style={{ color: INK }}>{title}</p>
      <p className="mt-1 w-full max-w-xs break-words text-sm font-semibold leading-relaxed" style={{ color: BODY }}>{body}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="alive-press alive-lift mt-4 flex min-h-[48px] max-w-full items-center justify-center gap-2 break-words px-5 py-2.5 text-center text-sm font-extrabold leading-tight transition active:scale-[0.98]"
          style={CTA}
        >
          <RotateCcw size={16} /> Try again
        </button>
      )}
    </div>
  );
}

/* ── GuidedAudio ────────────────────────────────────────────────────
   Props: title?, subtitle?, transcript?: Array<string|{text}>,
          durationSec? (default 90), xp? (awarded once on finish, 0 = none),
          onComplete?(), autoLabel?
   Sound is generated live with WebAudio (soft breathing tones) —
   no audio files. If WebAudio is unavailable the player still runs
   as a timed read-along. */

const DEFAULT_TRANSCRIPT = [
  'Settle in. Let your shoulders drop, and unclench your jaw.',
  'Breathe in slowly, like you are filling a balloon with starlight.',
  'Hold for a moment. Notice the quiet at the top of the breath.',
  'Let it go, longer and slower than it arrived.',
  'Again: in… and hold… and a long, easy out-breath.',
  'Whatever pull is here, it is weather. You are the sky it passes through.',
  'One more round. In… hold… and let it all drift away.',
  'When you are ready, open your eyes. You are still steering.',
];

export function GuidedAudio({
  title = 'Guided Calm Orbit',
  subtitle = 'A short breathing lesson with soft tones. Headphones optional, kindness required.',
  transcript = DEFAULT_TRANSCRIPT,
  durationSec = 90,
  xp = 20,
  onComplete,
}) {
  const lines = useMemo(
    () => (Array.isArray(transcript) && transcript.length ? transcript : DEFAULT_TRANSCRIPT)
      .map((l) => (typeof l === 'string' ? l : l?.text || '')).filter(Boolean),
    [transcript]
  );
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null); // { ctx, gain, osc[], lfo }
  const awarded = useRef(false);

  const stopAudio = () => {
    const a = audioRef.current;
    if (!a) return;
    try {
      a.gain.gain.cancelScheduledValues(a.ctx.currentTime);
      a.gain.gain.linearRampToValueAtTime(0, a.ctx.currentTime + 0.4);
      const oscs = a.osc;
      setTimeout(() => oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }), 500);
      a.ctx.close?.();
    } catch { /* audio already gone */ }
    audioRef.current = null;
  };

  const startAudio = (force = false) => {
    if ((muted && !force) || audioRef.current) return;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return; // timed read-along fallback
    try {
      const ctx = new AC();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 1.2);
      gain.connect(ctx.destination);
      // Gentle two-note pad with a slow breathing swell (14s cycle).
      const osc = [196, 294].map((freq) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq;
        o.connect(gain);
        o.start();
        return o;
      });
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 1 / 14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      osc.push(lfo);
      audioRef.current = { ctx, gain, osc };
    } catch { /* fall back to silent timer */ }
  };

  useEffect(() => () => stopAudio(), []);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => setElapsed((e) => Math.min(durationSec, e + 0.25)), 250);
    return () => clearInterval(t);
  }, [playing, durationSec]);

  useEffect(() => {
    if (elapsed < durationSec || finished) return;
    setPlaying(false);
    setFinished(true);
    stopAudio();
    if (xp > 0 && !awarded.current) {
      awarded.current = true;
      awardXP(xp, title);
    }
    onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, durationSec]);

  const toggle = () => {
    if (finished) {
      setElapsed(0);
      setFinished(false);
      setPlaying(true);
      startAudio();
      return;
    }
    if (playing) { setPlaying(false); stopAudio(); }
    else { setPlaying(true); startAudio(); }
  };

  const activeLine = Math.min(lines.length - 1, Math.floor((elapsed / durationSec) * lines.length));
  const pct = Math.min(100, (elapsed / durationSec) * 100);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const bars = [0.5, 0.85, 0.6, 1, 0.7, 0.9, 0.55, 0.8, 1, 0.65, 0.9, 0.5, 0.75, 0.95, 0.6, 0.85, 0.5, 0.7, 0.9, 0.55];

  return (
    <Shell label={title}>
      <div className="flex items-start gap-3 min-[390px]:gap-4">
        <div className={`${playing ? 'zeno-breathe' : 'zeno-float'} relative w-14 shrink-0 min-[390px]:w-[72px]`}>
          <AliveSparkles />
          <Planet size={72} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-[0.2em]" style={{ color: '#67D7E8' }}>Guided audio lesson</p>
          <h3 className="mt-1 break-words text-xl font-black leading-tight [overflow-wrap:anywhere]">{title}</h3>
          <p className="mt-1 break-words text-sm font-semibold leading-relaxed" style={{ color: BODY }}>{subtitle}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5 min-[390px]:gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={finished ? `Replay ${title}` : playing ? `Pause ${title}` : `Play ${title}`}
          aria-pressed={playing}
          className="alive-press relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition active:scale-95"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530', boxShadow: '0 12px 28px rgba(238,147,168,.35)' }}
        >
          {playing && <span aria-hidden="true" className="alive-ring-pulse pointer-events-none rounded-full" style={{ position: 'absolute', inset: 0 }} />}
          {finished ? <RotateCcw size={22} /> : playing ? <Pause size={22} /> : <Play size={22} />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex h-9 min-w-0 items-center gap-[2px] overflow-hidden min-[390px]:gap-[3px]" aria-hidden="true">
            {bars.map((h, i) => (
              <span
                key={i}
                className={`${playing ? 'zeno-wave-bar ' : ''}inline-block w-[3px] shrink-0 rounded-full ${i >= 12 ? 'hidden min-[390px]:inline-block' : ''}`}
                style={{
                  height: `${Math.round(h * 32)}px`,
                  background: (i / bars.length) * 100 <= pct ? '#67D7E8' : 'rgba(255,255,255,0.3)',
                  animationDelay: `${i * 0.06}s`,
                }}
              />
            ))}
          </div>
          <div className="mt-1 flex flex-wrap justify-between gap-x-2 gap-y-0.5 text-[11px] font-extrabold tabular-nums" style={{ color: MUTED }}>
            <span>{fmt(elapsed)}</span>
            <span>{finished ? 'Complete' : playing ? 'Breathing with you…' : 'Paused'} · {fmt(durationSec)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { const next = !muted; setMuted(next); if (next) stopAudio(); else if (playing) startAudio(true); }}
          aria-pressed={muted}
          className="alive-press min-h-[44px] shrink-0 break-words rounded-full px-2.5 py-2 text-center text-[11px] font-extrabold leading-tight transition active:scale-95 min-[390px]:px-3 min-[390px]:text-xs"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', color: BODY }}
        >
          {muted ? 'Tones off' : 'Tones on'}
        </button>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full"
        style={{ background: 'rgba(255,255,255,0.1)' }}
        role="progressbar" aria-valuemin={0} aria-valuemax={durationSec} aria-valuenow={Math.floor(elapsed)}
        aria-label={`${title} progress`}
      >
        <div className="alive-progress-fill h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#67D7E8,#EE93A8)' }} />
      </div>

      <div className="alive-stagger mt-4 space-y-1.5" aria-label="Read-along transcript">
        {lines.map((line, i) => (
          <p
            key={i}
            className={`${i === activeLine && (playing || elapsed > 0) ? 'alive-msg-pop ' : ''}break-words rounded-2xl px-3.5 py-2 text-sm font-semibold leading-relaxed transition-all [overflow-wrap:anywhere]`}
            style={i === activeLine && (playing || elapsed > 0)
              ? { background: 'rgba(103,215,232,0.14)', border: '1px solid rgba(103,215,232,0.4)', color: INK }
              : { color: i < activeLine ? BODY : MUTED, border: '1px solid transparent' }}
            aria-current={i === activeLine && playing ? 'true' : undefined}
          >
            {line}
          </p>
        ))}
      </div>

      {finished && (
        <p className="alive-msg-pop relative mt-4 flex items-center justify-center gap-2 text-sm font-black" style={{ color: '#F6C453' }} role="status">
          <SparkleBurst />
          <Sparkles size={17} /> Lesson complete{xp > 0 ? ` · +${xp} XP` : ''} — nice flying.
        </p>
      )}
    </Shell>
  );
}

/* ── StoryCards ─────────────────────────────────────────────────────
   Props: stories?: Array<{name, title, body, tag?}>, onRead?(index)
   Default stories are original and clearly labelled illustrative. */

const DEFAULT_STORIES = [
  {
    name: 'Illustrative story · “Maya”',
    title: 'The 6pm wobble',
    tag: 'Evenings',
    body: 'Maya’s hardest hour was the drive home. She started parking one street further away and walking the last stretch with a podcast on — a tiny detour that gave the craving time to crest and fade before she reached her door. Some evenings still wobble. The detour still helps.',
  },
  {
    name: 'Illustrative story · “Jordan”',
    title: 'Texting before the spiral',
    tag: 'Support',
    body: 'Jordan used to wait until a craving was a nine out of ten before telling anyone. Now the rule is simpler: text at a four. A short “today is loud, got two minutes?” to a trusted friend turned out to be enough, most days, to change the weather.',
  },
  {
    name: 'Illustrative story · “Sam”',
    title: 'A slip is data, not a verdict',
    tag: 'Starting again',
    body: 'After a slip at day 40, Sam nearly deleted everything. Instead, Sam wrote down what led up to it — skipped meals, an old route home, no plan for Friday. Day 41 was not a restart from zero; it was a restart with a map.',
  },
];

export function StoryCards({ stories = DEFAULT_STORIES, onRead }) {
  const list = Array.isArray(stories) && stories.length ? stories : DEFAULT_STORIES;
  const [idx, setIdx] = useState(0);
  const story = list[Math.min(idx, list.length - 1)];
  const go = (next) => {
    const wrapped = (next + list.length) % list.length;
    setIdx(wrapped);
    onRead?.(wrapped);
  };

  return (
    <Shell label="Stories from the journey">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 break-words text-[11px] font-black uppercase leading-snug tracking-[0.2em]" style={{ color: '#F2A9B8' }}>
          Stories from the journey
        </p>
        <span
          className="max-w-full break-words rounded-full px-2.5 py-1 text-center text-[10px] font-black uppercase leading-tight tracking-wide"
          style={{ background: 'rgba(246,196,83,0.16)', border: '1px solid rgba(246,196,83,0.45)', color: '#F6C453' }}
        >
          Illustrative — not real testimonials
        </span>
      </div>

      <div key={idx} className="alive-msg-pop mt-4">
        <div className="flex items-center gap-3">
          <div className="zeno-float relative w-11 shrink-0 min-[390px]:w-[52px]"><AliveSparkles /><StarMascot size={52} /></div>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-lg font-black leading-tight [overflow-wrap:anywhere]">{story.title}</h3>
            <p className="break-words text-xs font-bold leading-snug" style={{ color: MUTED }}>
              {story.name}{story.tag ? ` · ${story.tag}` : ''}
            </p>
          </div>
        </div>
        <p className="mt-3 break-words text-[15px] font-semibold leading-relaxed [overflow-wrap:anywhere]" style={{ color: BODY }}>{story.body}</p>
        <p className="mt-3 text-[11px] font-semibold leading-relaxed" style={{ color: MUTED }}>
          A made-up example written for RecoverWell to show what coping can look like —
          not a real person’s story or a promise of results.
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button" onClick={() => go(idx - 1)} aria-label="Previous story"
          className="alive-press flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', color: INK }}
        >
          <ChevronLeft size={19} />
        </button>
        <div className="flex min-w-0 flex-1 flex-wrap justify-center gap-1.5 px-2" aria-hidden="true">
          {list.map((_, i) => (
            <span key={i} className="h-2 rounded-full transition-all duration-500" style={{ width: i === idx ? 22 : 8, background: i === idx ? '#F2A9B8' : 'rgba(255,255,255,0.25)', transform: i === idx ? 'scale(1.2)' : 'scale(1)' }} />
          ))}
        </div>
        <button
          type="button" onClick={() => go(idx + 1)} aria-label="Next story"
          className="alive-press flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', color: INK }}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </Shell>
  );
}

/* ── WeeklyReport ───────────────────────────────────────────────────
   Props: checkins?: Array<{date, intensity, triggers?}>, xp?: number,
          lessons?: number | string[], triggers?: string[] (top list;
          derived from checkins when omitted), days?: number */

export function WeeklyReport({ checkins = [], xp = 0, lessons = 0, triggers, days }) {
  const list = Array.isArray(checkins) ? checkins : [];
  const lessonCount = Array.isArray(lessons) ? lessons.length : Number(lessons) || 0;

  const { bars, weekCount, avgPull, topTrigger } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayBars = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const entries = list.filter((c) => {
        const cd = new Date(c?.date);
        return !Number.isNaN(cd) && cd.toDateString() === d.toDateString();
      });
      const avg = entries.length
        ? entries.reduce((sum, c) => sum + (Number(c.intensity) || 0), 0) / entries.length
        : null;
      return { label: 'SMTWTFS'[d.getDay()], avg, count: entries.length, isToday: i === 6 };
    });
    const week = list.filter((c) => {
      const cd = new Date(c?.date);
      return !Number.isNaN(cd) && cd >= new Date(today.getTime() - 6 * 86400000);
    });
    const avg = week.length
      ? Math.round((week.reduce((s, c) => s + (Number(c.intensity) || 0), 0) / week.length) * 10) / 10
      : null;
    let top = null;
    if (Array.isArray(triggers) && triggers.length) {
      top = triggers[0];
    } else {
      const counts = {};
      week.forEach((c) => (Array.isArray(c.triggers) ? c.triggers : []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
      top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    }
    return { bars: dayBars, weekCount: week.length, avgPull: avg, topTrigger: top };
  }, [list, triggers]);

  const level = levelForXP(Number(xp) || 0);

  return (
    <Shell label="Your week in orbit">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-[11px] font-black uppercase leading-snug tracking-[0.2em]" style={{ color: '#67D7E8' }}>Weekly report</p>
          <h3 className="mt-1 text-xl font-black leading-tight">Your week in orbit</h3>
        </div>
        <div className="zeno-float relative w-11 shrink-0 min-[390px]:w-[54px]"><AliveSparkles /><Astronaut size={54} /></div>
      </div>

      {weekCount === 0 ? (
        <ZenoEmpty
          title="No check-ins this week yet"
          body="One 15-second check-in starts the chart. Calm days count just as much as loud ones."
        />
      ) : (
        <>
          <div className="alive-stagger mt-5 flex items-end justify-between gap-2" role="img"
            aria-label={`Daily average pull this week: ${bars.map((b) => b.avg === null ? 'no check-in' : `${b.avg.toFixed(1)} of 10`).join(', ')}`}>
            {bars.map((b, i) => (
              <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-extrabold tabular-nums" style={{ color: b.avg === null ? MUTED : '#F6C453' }}>
                  {b.avg === null ? '·' : b.avg.toFixed(0)}
                </span>
                <div className="flex w-full items-end justify-center" style={{ height: 76 }}>
                  <div
                    className="alive-progress-fill w-6 rounded-t-xl transition-all duration-500"
                    style={{
                      height: b.avg === null ? 6 : Math.max(10, (b.avg / 10) * 76),
                      background: b.avg === null
                        ? 'rgba(255,255,255,0.14)'
                        : b.avg >= 8 ? 'linear-gradient(180deg,#F27059,#F2994A)'
                          : b.avg >= 4 ? 'linear-gradient(180deg,#F2C94C,#F5B04A)'
                            : 'linear-gradient(180deg,#67D7E8,#5ED6A5)',
                      border: b.isToday ? '2px solid rgba(255,255,255,0.65)' : 'none',
                    }}
                  />
                </div>
                <span className="text-[11px] font-black" style={{ color: b.isToday ? INK : MUTED }}>{b.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] font-bold" style={{ color: MUTED }}>
            Daily average pull (0–10) · today is outlined
          </p>
        </>
      )}

      <div className="alive-stagger mt-5 grid grid-cols-2 gap-2.5 min-[390px]:gap-3">
        {[
          [`${weekCount}`, 'check-ins this week'],
          [avgPull === null ? '—' : `${avgPull}/10`, 'average pull'],
          [`${lessonCount}`, 'lessons & missions done'],
          [`Lv ${level.level} · ${Number(xp) || 0} XP`, `${level.pct}% to next level`],
        ].map(([big, small]) => (
          <div key={small} className="alive-lift min-w-0 break-words p-3 text-center min-[390px]:p-3.5" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20 }}>
            <p className="break-words text-base font-black leading-tight min-[390px]:text-lg">{big}</p>
            <p className="mt-0.5 text-[11px] font-bold" style={{ color: MUTED }}>{small}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 break-words text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]" style={{ color: BODY }}>
        {topTrigger
          ? <>Most-spotted trigger this week: <strong style={{ color: INK }}>{topTrigger}</strong>. Knowing its orbit is half of steering around it.</>
          : 'No triggers spotted this week — or none logged. Either way, the map gets clearer with every check-in.'}
        {typeof days === 'number' && days > 0 ? <> Day {days} in orbit and counting.</> : null}
      </p>
    </Shell>
  );
}

/* ── ShareCard ──────────────────────────────────────────────────────
   Props: name?, days?, xp?, level?, message?, onShare?(text) */

export function ShareCard({ name, days = 0, xp = 0, level, message, onShare }) {
  const [copied, setCopied] = useState(false);
  const lvl = typeof level === 'number' ? level : levelForXP(Number(xp) || 0).level;
  const text = message
    || `${name ? `${name} is` : 'I am'} ${days} ${days === 1 ? 'day' : 'days'} into recovery with RecoverWell — Level ${lvl}, ${xp} XP, one small orbit at a time. 🚀`;

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { setCopied(false); }
  };

  const share = async () => {
    if (onShare) { onShare(text); return; }
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch { /* user cancelled — fall through to copy */ }
    }
    copy();
  };

  return (
    <Shell label="Share your progress">
      <div
        className="relative overflow-hidden p-4 text-center min-[390px]:p-5"
        style={{
          borderRadius: 24,
          background: 'linear-gradient(150deg,#4B2E83 0%,#241447 55%,#173F4A 100%)',
          border: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        <AliveSparkles />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          {[[8, 18], [88, 12], [16, 78], [92, 70], [50, 8], [70, 88]].map(([x, y], i) => (
            <span key={i} className="zeno-twinkle absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: 3, height: 3, background: i % 2 ? '#F6C453' : '#fff', animationDelay: `${i * 0.4}s` }} />
          ))}
        </span>
        <div className="relative flex flex-col items-center">
          <div className="zeno-bob relative w-[72px] max-w-full min-[390px]:w-[84px]"><AliveSparkles /><Astronaut size={84} /></div>
          <p className="mt-2 text-[11px] font-black uppercase tracking-[0.22em]" style={{ color: '#A8E9F2' }}>RecoverWell</p>
          <p className="mt-1 break-words text-[28px] font-black leading-tight min-[390px]:text-3xl">
            <CountUp value={days} /> {days === 1 ? 'day' : 'days'} in orbit
          </p>
          <p className="mt-1 max-w-full break-words text-sm font-bold leading-snug [overflow-wrap:anywhere]" style={{ color: BODY }}>
            {name ? `${name} · ` : ''}Level {lvl} · <CountUp value={xp} /> XP
          </p>
          <p className="mt-2 max-w-xs text-sm font-semibold leading-relaxed" style={{ color: BODY }}>
            One small orbit at a time — and every single one counts.
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5 min-[390px]:gap-3">
        <button
          type="button" onClick={share}
          className="alive-press alive-lift flex min-h-[52px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-2.5 text-center text-sm font-extrabold leading-tight transition active:scale-[0.98]"
          style={CTA}
        >
          <Share2 size={17} /> Share
        </button>
        <button
          type="button" onClick={copy} aria-live="polite"
          className="alive-press alive-lift flex min-h-[52px] min-w-0 items-center justify-center gap-2 break-words px-2.5 py-2.5 text-center text-sm font-extrabold leading-tight transition active:scale-[0.98]"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 24, color: INK }}
        >
          {copied ? <><span className="alive-face-bounce inline-flex"><Check size={17} style={{ color: '#5ED6A5' }} /></span> Copied!</> : <><Copy size={17} /> Copy text</>}
        </button>
      </div>
      <p className="mt-3 text-center text-[11px] font-semibold" style={{ color: MUTED }}>
        Sharing is always your choice — nothing is posted for you.
      </p>
    </Shell>
  );
}

/* ── HealingTimeline ────────────────────────────────────────────────
   Props: days?: number, milestones?: number[] */

export function HealingTimeline({ days = 0, milestones = MILESTONE_CHESTS }) {
  const safeDays = Math.max(0, Math.floor(Number(days) || 0));
  const list = (Array.isArray(milestones) && milestones.length ? milestones : MILESTONE_CHESTS)
    .slice().sort((a, b) => a - b);
  const next = list.find((m) => m > safeDays);
  const prev = [...list].reverse().find((m) => m <= safeDays) || 0;
  const pct = next ? Math.min(100, Math.round(((safeDays - prev) / (next - prev)) * 100)) : 100;

  return (
    <Shell label="Healing timeline">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-[11px] font-black uppercase leading-snug tracking-[0.2em]" style={{ color: '#F6C453' }}>Healing timeline</p>
          <h3 className="mt-1 break-words text-xl font-black leading-tight">Day {safeDays} — still steering</h3>
          <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: BODY }}>
            {next
              ? `${next - safeDays} ${next - safeDays === 1 ? 'day' : 'days'} to your ${next}-day chest.`
              : 'Every milestone chest reached. Legend status, honestly earned.'}
          </p>
        </div>
        <div className={`${next ? 'zeno-float' : 'alive-coin-spin'} relative w-[52px] shrink-0 min-[390px]:w-16`}>
          <AliveSparkles />
          <Chest size={64} locked={Boolean(next)} />
        </div>
      </div>

      <div className="mt-5 h-2.5 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
        aria-label={next ? `${pct}% of the way to the ${next} day milestone` : 'All milestones reached'}>
        <div className="alive-progress-fill h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#F5C542,#EE93A8)' }} />
      </div>

      <ol className="alive-stagger relative mt-6 space-y-0" aria-label="Milestones">
        {list.map((m, i) => {
          const reached = safeDays >= m;
          const isNext = m === next;
          return (
            <li key={m} className="relative flex items-center gap-3 pb-4 last:pb-0">
              {i < list.length - 1 && (
                <span aria-hidden="true" className="absolute left-[21px] top-11 h-[calc(100%-36px)] w-[3px] rounded-full"
                  style={{ background: reached ? 'linear-gradient(180deg,#F6C453,rgba(246,196,83,.25))' : 'rgba(255,255,255,0.14)' }} />
              )}
              <span
                className={`${isNext ? 'alive-ring-pulse ' : ''}alive-count-pop relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full`}
                style={{
                  animationDelay: `${i * 0.18}s`,
                  background: reached ? 'radial-gradient(circle at 35% 30%, #FFE9A8, #F6C453)' : 'rgba(255,255,255,0.07)',
                  border: `2px solid ${reached ? '#F6C453' : isNext ? '#FFFFFF' : 'rgba(255,255,255,0.2)'}`,
                  color: reached ? '#3B1530' : MUTED,
                }}
                aria-hidden="true"
              >
                {reached && <AliveSparkles />}
                <Star size={18} fill={reached ? '#3B1530' : 'none'} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-black leading-snug" style={{ color: reached || isNext ? INK : MUTED }}>
                  {m}-day milestone{reached ? ' · reached' : isNext ? ' · next up' : ''}
                </span>
                <span className="block break-words text-xs font-semibold leading-snug" style={{ color: MUTED }}>
                  {reached ? 'Chest unlocked on your journey path.' : `${m - safeDays} days to go — one orbit at a time.`}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </Shell>
  );
}

export default GuidedAudio;
