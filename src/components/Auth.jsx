import React, { useState } from 'react';
import { Heart, Mail, Lock, Eye, EyeOff, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Astronaut, Rocket } from './zeno/Art';

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const reset = (newMode) => {
    setMode(newMode);
    setError('');
    setMessage('');
    setPassword('');
    setConfirm('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
          setError('Password must be at least 6 characters and include an uppercase letter, a lowercase letter, and a number.');
          return;
        }
        if (password !== confirm) { setError('Passwords do not match.'); return; }

        const { data, error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;

        if (data.session) {
          // Email verification disabled — signed in immediately
          onAuth(data.session, 'signup');
        } else {
          // Email verification required
          setMessage('Account created! Check your email to verify, then sign in.');
          reset('signin');
        }

      } else if (mode === 'signin') {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onAuth(data.session, 'signin');

      } else if (mode === 'reset') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (err) throw err;
        setMessage('Reset link sent! Check your email inbox.');
      }
    } catch (err) {
      const msg = err?.message || 'Something went wrong. Please try again.';
      if (msg.includes('Invalid login')) setError('Incorrect email or password.');
      else if (msg.includes('already registered')) setError('An account with this email already exists. Sign in instead.');
      else setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center px-4 sm:px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pt-[calc(2.5rem+env(safe-area-inset-top))] sm:pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md min-w-0 my-auto fade-in">

        {/* Logo */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 min-w-0">
          <div className="flex items-end justify-center gap-1 mb-1 max-w-full" aria-hidden="true">
            <span className="zeno-bob inline-block"><Astronaut size={104} /></span>
            <span className="zeno-float inline-block"><Rocket size={64} /></span>
          </div>
          <h1 className="text-4xl font-black text-center break-words max-w-full" style={{ background: 'linear-gradient(120deg,#F7C8C8,#C993F5,#67D7E8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>RecoverWell</h1>
          <p className="text-gray-300 text-base font-bold mt-1 text-center px-2">Your recovery journey, one orbit at a time</p>
          <div className="mt-4 rounded-3xl px-4 py-3 text-left" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)' }}>
            <p className="text-gray-200 text-sm leading-relaxed">Welcome aboard, traveler. We will chart your days, quiet the pull when it gets loud, and celebrate every orbit you complete — no shame, just steering.</p>
          </div>
          <p className="text-gray-400 text-xs mt-2 text-center">A recovery companion: sobriety counter, daily check-ins, craving tools, and support resources.</p>
        </div>

        {mode === 'reset' ? (
          /* ── Forgot Password ──────────────────────── */
          <div className="bg-gray-900 rounded-[32px] p-4 min-[390px]:p-6 border border-gray-800 zeno-card-in">
            <button onClick={() => reset('signin')} className="inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2 rounded-full bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:border-cyan-400/60 text-sm font-bold mb-5 transition-all active:scale-95">
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </button>
            <h2 className="text-white font-extrabold text-lg mb-1">🛰️ Lost your access code?</h2>
            <p className="text-gray-400 text-sm mb-5">Enter your email and we'll transmit a reset link — no judgment, it happens to every traveler.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="Email address" required autoComplete="email"
                  className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full pl-11 pr-5 py-3.5 min-h-[52px] text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 text-base"
                />
              </div>
              {error && <p className="text-red-400 text-sm flex items-start gap-2 break-words" role="alert"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</p>}
              {message && <p className="text-emerald-400 text-sm flex items-start gap-2 break-words" role="status"><CheckCircle className="w-4 h-4 flex-shrink-0" />{message}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-700 disabled:text-gray-400 text-white font-extrabold px-4 py-3.5 min-h-[52px] rounded-full transition-all active:scale-[0.98]">
                {loading ? 'Transmitting…' : 'Send reset link'}
              </button>
            </form>
          </div>

        ) : (
          /* ── Sign In / Sign Up ────────────────────── */
          <div className="bg-gray-900 rounded-[32px] border border-gray-800 overflow-hidden zeno-card-in">
            {/* Mode toggle */}
            <div className="flex border-b border-gray-800">
              {[['signin', 'Sign In'], ['signup', 'Sign Up']].map(([m, label]) => (
                <button key={m} onClick={() => reset(m)}
                  className={`flex-1 min-h-[52px] py-4 text-sm font-extrabold transition-all ${
                    mode === m
                      ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/10'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}>
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-4 min-[390px]:p-6 space-y-4">
              {/* Email */}
              <div>
                <label className="text-gray-400 text-xs font-medium mb-1.5 block">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" required autoComplete="email"
                    className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full pl-11 pr-5 py-3.5 min-h-[52px] text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 text-base"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-gray-400 text-xs font-medium mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPw ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Uppercase, lowercase, and a number' : 'Your password'}
                    required autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full pl-11 pr-14 py-3.5 min-h-[52px] text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 text-base"
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-gray-400 hover:text-cyan-400">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'signup' && (
                  <p className="text-gray-400 text-xs mt-1.5">At least 6 characters, with an uppercase letter, a lowercase letter, and a number.</p>
                )}
              </div>

              {/* Confirm password (signup only) */}
              {mode === 'signup' && (
                <div>
                  <label className="text-gray-400 text-xs font-medium mb-1.5 block">Confirm password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPw ? 'text' : 'password'} value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      placeholder="Repeat your password" required autoComplete="new-password"
                      className="w-full min-w-0 bg-gray-800 border border-gray-700 rounded-full pl-11 pr-5 py-3.5 min-h-[52px] text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 text-base"
                    />
                  </div>
                </div>
              )}

              {/* Errors / Messages */}
              {error && (
                <div className="flex items-start gap-2 bg-red-900/30 border border-red-700/40 rounded-[24px] px-4 py-3">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-300 text-sm min-w-0 break-words">{error}</p>
                </div>
              )}
              {message && (
                <div className="flex items-start gap-2 bg-emerald-900/30 border border-emerald-700/40 rounded-[24px] px-4 py-3">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-emerald-300 text-sm min-w-0 break-words">{message}</p>
                </div>
              )}

              {/* Submit */}
              <button type="submit" disabled={loading || !email || !password}
                className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-800 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-extrabold px-4 py-3.5 min-h-[52px] rounded-full transition-all active:scale-[0.98]">
                {loading
                  ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {mode === 'signup' ? 'Creating account…' : 'Signing in…'}</span>
                  : mode === 'signup' ? '🚀 Create account & launch' : 'Sign in & continue the journey'
                }
              </button>

              {/* Forgot password */}
              {mode === 'signin' && (
                <button type="button" onClick={() => reset('reset')}
                  className="w-full min-h-[48px] px-4 text-center text-gray-400 hover:text-cyan-400 text-sm font-bold transition-colors">
                  Forgot your password?
                </button>
              )}
            </form>
          </div>
        )}

        {/* Crisis help — reachable without an account */}
        <div className="bg-red-900/30 border border-red-700/50 rounded-[32px] p-3.5 sm:p-4 mt-6 zeno-card-in space-y-2">
          <p className="text-red-300 text-sm font-semibold text-center">🆘 Need help right now? You don't need an account — ground control is free, 24/7.</p>
          <a href="tel:988" className="flex items-center justify-center gap-2 bg-red-700 hover:bg-red-600 text-white rounded-full px-3 py-3 min-h-[56px] font-extrabold text-sm text-center break-words transition-all w-full">
            Call or text 988 — Suicide &amp; Crisis Lifeline
          </a>
          <a href="tel:18006624357" className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white rounded-full px-3 py-3 min-h-[56px] font-extrabold text-sm text-center break-words transition-all w-full">
            SAMHSA Helpline: 1-800-662-4357
          </a>
          <a href="sms:741741?&body=HOME" className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white rounded-full px-3 py-3 min-h-[56px] font-extrabold text-sm text-center break-words transition-all w-full">
            Crisis Text Line: text HOME to 741741
          </a>
          <p className="text-red-300 text-xs text-center">In immediate danger, call 911.</p>
        </div>

        <p className="text-gray-400 text-xs text-center mt-6">
          Your data is encrypted and only accessible to you.
        </p>
      </div>
    </div>
  );
}
