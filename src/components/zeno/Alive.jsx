import React, { useEffect, useMemo, useRef, useState } from 'react';

// ── Lively layer: ambient starfield, count-ups, sparkle bursts,
//    level-up celebration. CSS-only motion (transform/opacity),
//    all disabled under prefers-reduced-motion via index.css.

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Deterministic pseudo-random so stars don't reshuffle on re-render.
function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function Starfield({ count = 70 }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: seeded(i + 1) * 100,
        top: seeded(i + 101) * 100,
        size: 1 + seeded(i + 201) * 2.2,
        delay: seeded(i + 301) * 6,
        dur: 2.4 + seeded(i + 401) * 3.6,
        warm: seeded(i + 501) > 0.82,
      })),
    [count]
  );
  return (
    <div className="alive-starfield" aria-hidden="true" style={hidden ? { animationPlayState: 'paused' } : undefined}>
      <div className="alive-nebula alive-nebula-a" />
      <div className="alive-nebula alive-nebula-b" />
      {stars.map((s, i) => (
        <span
          key={i}
          className="alive-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            background: s.warm ? '#FFE1A8' : '#fff',
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
            animationPlayState: hidden ? 'paused' : 'running',
          }}
        />
      ))}
      <span className="alive-shooting alive-shooting-a" style={{ animationPlayState: hidden ? 'paused' : 'running' }} />
      <span className="alive-shooting alive-shooting-b" style={{ animationPlayState: hidden ? 'paused' : 'running' }} />
    </div>
  );
}

export function CountUp({ value = 0, duration = 900, format }) {
  const [display, setDisplay] = useState(() => (reducedMotion() ? value : 0));
  const fromRef = useRef(0);
  useEffect(() => {
    if (reducedMotion()) { setDisplay(value); fromRef.current = value; return; }
    const from = fromRef.current;
    if (from === value) { setDisplay(value); return; }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{format ? format(display) : display.toLocaleString()}</>;
}

export function SparkleBurst({ count = 10 }) {
  return (
    <span className="alive-burst" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="alive-burst-star"
          style={{ '--a': `${(360 / count) * i}deg`, '--d': `${(i % 4) * 0.03}s` }}
        />
      ))}
    </span>
  );
}

export function LevelUpOverlay({ level, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="alive-backdrop" role="dialog" aria-label={`Level ${level} reached`} onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(18,11,38,.72)', backdropFilter: 'blur(6px)', padding: 24 }}>
      <div className="alive-sheet" style={{ position: 'relative', textAlign: 'center', maxWidth: 340, width: '100%', borderRadius: 32, padding: '36px 24px 28px', background: 'linear-gradient(160deg, rgba(58,39,102,.96), rgba(46,30,82,.96))', border: '1px solid rgba(246,196,83,.55)', boxShadow: '0 24px 64px rgba(0,0,0,.5)' }}>
        <SparkleBurst count={14} />
        <div className="alive-coin-spin" aria-hidden="true" style={{ margin: '0 auto', width: 84, height: 84, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, background: 'radial-gradient(circle at 35% 30%, #FFE9B0, #F6C453 60%, #D99A26)', boxShadow: '0 0 44px rgba(246,196,83,.65)', color: '#7A5200', fontWeight: 900 }}>★</div>
        <p style={{ marginTop: 18, letterSpacing: '.18em', fontSize: 12, fontWeight: 900, color: '#F6C453' }}>LEVEL UP</p>
        <p style={{ fontSize: 34, fontWeight: 900, color: '#fff', lineHeight: 1.1 }}>Level {level}</p>
        <p style={{ marginTop: 8, color: '#C9C2E0', fontWeight: 700, fontSize: 14 }}>Your orbit just got a little bigger. Keep flying, traveler.</p>
        <button onClick={onClose} className="alive-press" style={{ marginTop: 20, minHeight: 50, padding: '0 32px', borderRadius: 999, border: 'none', fontWeight: 900, fontSize: 15, color: '#3B1530', background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', cursor: 'pointer' }}>
          Continue journey
        </button>
      </div>
    </div>
  );
}
