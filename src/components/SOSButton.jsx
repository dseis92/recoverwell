import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Phone, X, MessageSquare } from 'lucide-react';

const LINES = [
  { name: 'SAMHSA Helpline', number: '18006624357', display: '1-800-662-4357', desc: 'Free, confidential, 24/7', color: '#ef4444' },
  { name: 'Suicide & Crisis Lifeline', number: '988', display: '988', desc: 'Call or text, 24/7', color: '#3b82f6' },
  { name: 'AA Hotline', number: '18008391686', display: '1-800-839-1686', desc: 'Find an AA meeting now', color: '#67D7E8' },
];

export default function SOSButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="sos-pulse-btn"
        onClick={() => setOpen(true)}
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          backgroundColor: '#dc2626',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(220,38,38,0.5)',
          animation: 'sos-pulse 2s ease-in-out infinite',
        }}
        aria-label="SOS — emergency crisis lines, free 24/7"
      >
        <Phone style={{ width: '22px', height: '22px', color: 'white' }} />
      </button>

      {open && createPortal((
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            backgroundColor: 'rgba(18,11,38,0.85)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'flex-end',
            paddingTop: 'env(safe-area-inset-top)',
          }}
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            className="alive-sheet sheet-slide sheet-pad-x pt-6"
            style={{
              width: '100%',
              maxWidth: '448px',
              maxHeight: 'calc(100dvh - env(safe-area-inset-top) - 1rem)',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
              margin: '0 auto',
              backgroundColor: 'rgba(36,20,71,0.96)',
              border: '1px solid rgba(255,255,255,0.14)', borderBottom: 'none',
              borderRadius: '32px 32px 0 0',
              paddingBottom: 'calc(24px + env(safe-area-inset-bottom))',
              animation: 'alive-sheet-in 0.46s cubic-bezier(.22,1,.36,1) both',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <h3 style={{ color: 'white', fontSize: '18px', fontWeight: 700, margin: 0, flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>🆘 Ground Control — Get Help Now</h3>
              <button onClick={() => setOpen(false)} aria-label="Close crisis lines" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '50%', width: '44px', height: '44px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X style={{ color: '#C9BEE8', width: '20px', height: '20px' }} />
              </button>
            </div>
            <p style={{ color: '#C9BEE8', fontSize: '13px', marginBottom: '20px', marginTop: 0 }}>
              You are not alone out there. Real humans, free and confidential, 24/7 — reach out right now.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {LINES.map(l => (
                <a
                  key={l.name}
                  href={`tel:${l.number}`}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    backgroundColor: 'rgba(255,255,255,0.07)',
                    borderRadius: '24px', padding: '14px', minHeight: '64px',
                    textDecoration: 'none',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    backgroundColor: l.color + '22',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Phone style={{ width: '18px', height: '18px', color: l.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: 'white', fontWeight: 600, fontSize: '14px', margin: 0, overflowWrap: 'anywhere' }}>{l.name}</p>
                    <p style={{ color: '#C9BEE8', fontSize: '12px', margin: '2px 0 0', overflowWrap: 'anywhere' }}>{l.desc}</p>
                  </div>
                  <span style={{ color: l.color, fontWeight: 700, fontSize: '14px', flexShrink: 0, whiteSpace: 'nowrap' }}>{l.display}</span>
                </a>
              ))}

              <a href="sms:741741?&body=HOME" style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: '24px', padding: '14px', minHeight: '64px',
                border: '1px solid rgba(255,255,255,0.14)', textDecoration: 'none',
              }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  backgroundColor: '#f59e0b22',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <MessageSquare style={{ width: '18px', height: '18px', color: '#f59e0b' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: 'white', fontWeight: 600, fontSize: '14px', margin: 0, overflowWrap: 'anywhere' }}>Crisis Text Line</p>
                  <p style={{ color: '#C9BEE8', fontSize: '12px', margin: '2px 0 0', overflowWrap: 'anywhere' }}>Text HOME to 741741</p>
                </div>
              </a>
            </div>

            <p style={{ color: '#C9BEE8', fontSize: '11px', textAlign: 'center', margin: 0 }}>
              If you are in immediate danger, call 911.
            </p>
          </div>
        </div>
      ), document.body)}
    </>
  );
}
