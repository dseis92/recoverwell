import React, { useEffect, useState } from 'react';

const COLORS = ['#F2A9B8', '#67D7E8', '#F6C453', '#F27059', '#C993F5', '#F7A9E2', '#6FE3E0', '#C6D94E'];

function rand(a, b) { return a + Math.random() * (b - a); }

const STAR = 'polygon(50% 0%, 62% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 38% 35%)';

export default function Confetti({ show }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!show) { setParticles([]); return; }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setParticles([]); return;
    }
    setParticles(
      Array.from({ length: 70 }, (_, i) => ({
        id: i,
        x: rand(2, 98),
        delay: rand(0, 1.8),
        duration: rand(2.5, 4.5),
        size: rand(7, 15),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: ['star', 'circle', 'rect'][Math.floor(Math.random() * 3)],
        wobble: rand(-30, 30),
      }))
    );
  }, [show]);

  if (!show || particles.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        width: '100%',
        maxWidth: '100vw',
        height: '100dvh',
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden',
        contain: 'layout paint',
      }}
      aria-hidden="true"
    >
      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: '-20px',
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            clipPath: p.shape === 'star' ? STAR : undefined,
            boxShadow: `0 0 8px ${p.color}`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
          }}
        />
      ))}
    </div>
  );
}
