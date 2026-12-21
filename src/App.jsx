import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { supabase, loadProfile, saveProfile, signOut } from './lib/supabase';
import Auth from './components/Auth';
import Setup from './components/Setup';
import Navigation from './components/Navigation';
import Settings from './components/Settings';
import Confetti from './components/Confetti';
import SOSButton from './components/SOSButton';
import CravingFollowUp from './components/CravingFollowUp';
import QuickDialButton from './components/QuickDialButton';

// Lazy load tab components for better performance
const Dashboard = lazy(() => import('./tabs/Dashboard'));
const Tracker = lazy(() => import('./tabs/Tracker'));
const Analytics = lazy(() => import('./tabs/Analytics'));
const Tools = lazy(() => import('./tabs/Tools'));
const Community = lazy(() => import('./tabs/Community'));
const Resources = lazy(() => import('./tabs/Resources'));

// Loading component for Suspense fallback
function TabLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
    </div>
  );
}

const LOCAL_KEY = 'recoverwell_v1';
const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730, 1825];

function getDays(sobrietyDate) {
  return Math.floor(Math.max(0, Date.now() - new Date(sobrietyDate).getTime()) / 86400000);
}

// Sync status dot shown in header area
function SyncDot({ status }) {
  const colors = { synced: 'bg-emerald-500', syncing: 'bg-yellow-400 animate-pulse', error: 'bg-red-500', offline: 'bg-gray-500' };
  const labels = { synced: 'Synced', syncing: 'Saving…', error: 'Sync error', offline: 'Offline' };
  return (
    <div className="fixed top-3 right-3 z-50 flex items-center gap-1.5 bg-gray-900/80 backdrop-blur rounded-full px-2.5 py-1 border border-gray-700/50">
      <div className={`w-1.5 h-1.5 rounded-full ${colors[status]}`} />
      <span className="text-gray-400 text-xs">{labels[status]}</span>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading, null = no session
  const [userData, setUserData] = useState(null);
  const parseHash = () => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const tabs = ['home', 'tracker', 'analytics', 'tools', 'community', 'resources'];
    return tabs.includes(parts[0]) ? { tab: parts[0], target: parts[1] || null } : { tab: 'home', target: null };
  };
  const [activeTab, setActiveTab] = useState(() => parseHash().tab);
  const [navTarget, setNavTarget] = useState(() => parseHash().target);
  const navigate = (tab, target) => {
    setNavTarget(target || null);
    setActiveTab(tab);
    const hash = '#/' + tab + (target ? '/' + target : '');
    if (window.location.hash !== hash) window.location.hash = hash;
  };
  useEffect(() => {
    const onHashChange = () => {
      const { tab, target } = parseHash();
      setActiveTab(tab);
      setNavTarget(target);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [showSettings, setShowSettings] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiMsg, setConfettiMsg] = useState('');
  const [syncStatus, setSyncStatus] = useState('synced');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      if (!localStorage.getItem('recoverwell_install_dismissed')) setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  const [unlocked, setUnlocked] = useState(() => !localStorage.getItem('recoverwell_pin_hash') || sessionStorage.getItem('recoverwell_unlocked') === '1');
  const notifChecked = useRef(false);
  const syncQueue = useRef([]);

  // ── Auth: listen for session changes ───────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s ?? null);
      if (!s) { setUserData(null); }
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Load profile when session appears ──────────────────
  useEffect(() => {
    if (!session) return;
    (async () => {
      try {
        setSyncStatus('syncing');
        let profile = await loadProfile(session.user.id);

        // Migration: if no cloud profile but localStorage has data, migrate it
        if (!profile) {
          const local = localStorage.getItem(LOCAL_KEY);
          if (local) {
            try { profile = JSON.parse(local); } catch { /* ignore */ }
          }
        }

        if (profile) {
          setUserData(profile);
          // Ensure cloud is up to date
          await saveProfile(session.user.id, profile);
        }
        setSyncStatus('synced');
      } catch (error) {
        console.error('Error loading profile:', error);
        setSyncStatus('error');
        // Try to load from localStorage as fallback
        const local = localStorage.getItem(LOCAL_KEY);
        if (local) {
          try {
            setUserData(JSON.parse(local));
          } catch {}
        }
      }
    })();
  }, [session?.user?.id]);

  // ── Light mode class ───────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('light', !!userData?.lightMode);
  }, [userData?.lightMode]);

  // ── Milestone detection ────────────────────────────────
  useEffect(() => {
    if (!userData?.sobrietyDate) return;
    const days = getDays(userData.sobrietyDate);
    const lastMilestone = userData.lastMilestoneDays || 0;
    const newlyEarned = MILESTONES.filter(m => m <= days && m > lastMilestone);
    if (newlyEarned.length > 0) {
      const best = Math.max(...newlyEarned);
      const labels = { 1:'24 Hours',3:'3 Days',7:'1 Week',14:'2 Weeks',30:'1 Month',60:'2 Months',90:'3 Months',180:'6 Months',365:'1 Year',730:'2 Years',1825:'5 Years' };
      setConfettiMsg(`${labels[best]} Milestone!`);
      setShowConfetti(true);
      saveUserData({ lastMilestoneDays: best });
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, [userData?.sobrietyDate, userData?.lastMilestoneDays]);

  // ── Daily notification reminder ────────────────────────
  useEffect(() => {
    if (!userData?.reminderEnabled || !userData?.reminderTime) return;
    const interval = setInterval(() => {
      if (notifChecked.current) return;
      const now = new Date();
      const [h, m] = userData.reminderTime.split(':').map(Number);
      if (now.getHours() === h && now.getMinutes() === m) {
        notifChecked.current = true;
        const today = now.toDateString();
        const hasLoggedToday = userData.moodLog?.some(e => new Date(e.date).toDateString() === today);
        if (!hasLoggedToday && Notification?.permission === 'granted') {
          new Notification('RecoverWell', { body: 'Time for your daily check-in. How are you feeling today?', icon: '/icon.svg' });
        }
        setTimeout(() => { notifChecked.current = false; }, 70000);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [userData?.reminderEnabled, userData?.reminderTime, userData?.moodLog]);

  // ── Online/Offline detection ───────────────────────────
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('synced');
      // Process sync queue when coming back online
      if (syncQueue.current.length > 0 && session) {
        processSyncQueue();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [session]);

  // ── Process sync queue ─────────────────────────────────
  const processSyncQueue = async () => {
    if (!session || syncQueue.current.length === 0) return;

    try {
      setSyncStatus('syncing');
      const queue = [...syncQueue.current];
      syncQueue.current = [];

      // Process most recent update (latest userData state)
      const latestUpdate = queue[queue.length - 1];
      const ok = await saveProfile(session.user.id, latestUpdate);

      if (ok) {
        setSyncStatus('synced');
      } else {
        // Re-add to queue if failed
        syncQueue.current.push(latestUpdate);
        setSyncStatus('error');
        setTimeout(() => setSyncStatus('offline'), 3000);
      }
    } catch (error) {
      console.error('Error processing sync queue:', error);
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('offline'), 3000);
    }
  };

  // ── Save data: local + cloud ───────────────────────────
  const saveUserData = (updates) => {
    setUserData(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));

      if (session) {
        if (!isOnline) {
          // Queue for later if offline
          syncQueue.current.push(updated);
          setSyncStatus('offline');
        } else {
          // Sync immediately if online
          setSyncStatus('syncing');
          saveProfile(session.user.id, updated).then(ok => {
            if (ok) {
              setSyncStatus('synced');
            } else {
              // Queue on failure
              syncQueue.current.push(updated);
              setSyncStatus('error');
              setTimeout(() => setSyncStatus(isOnline ? 'synced' : 'offline'), 3000);
            }
          });
        }
      }
      return updated;
    });
  };

  const handleAuth = async (newSession, type) => {
    setSession(newSession);
    // Profile loading is handled by the session useEffect above
  };

  const handleSetupComplete = async (data) => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
    setUserData(data);
    if (session) {
      setSyncStatus('syncing');
      const ok = await saveProfile(session.user.id, data);
      setSyncStatus(ok ? 'synced' : 'error');
    }
  };

  const handleSignOut = async () => {
    setShowSettings(false);
    await signOut();
    setUserData(null);
    setSession(null);
  };

  const handleReset = async () => {
    if (session) await saveProfile(session.user.id, {});
    localStorage.removeItem(LOCAL_KEY);
    setUserData(null);
    setShowSettings(false);
  };

  // ── Loading state ──────────────────────────────────────
  if (session === undefined) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading RecoverWell…</p>
        </div>
      </div>
    );
  }

  // ── No session → Auth screen ───────────────────────────
  if (!session) {
    return <Auth onAuth={handleAuth} />;
  }

  // ── Authenticated but no profile → Setup ───────────────
  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  // ── Profile exists but setup not complete ──────────────
  if (!userData.sobrietyDate) {
    return <Setup onComplete={handleSetupComplete} />;
  }

  // ── App lock (PIN set in Settings > Privacy & App Lock) ──
  if (!unlocked) {
    const tryUnlock = async () => {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pinInput));
      const hash = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      if (hash === localStorage.getItem('recoverwell_pin_hash')) {
        sessionStorage.setItem('recoverwell_unlocked', '1');
        setUnlocked(true);
      } else {
        setPinError('Incorrect PIN.');
        setPinInput('');
      }
    };
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-md fade-in space-y-4">
          <h1 className="text-2xl font-bold text-white text-center">RecoverWell is locked</h1>
          <p className="text-gray-400 text-sm text-center">Enter your 4-digit PIN to continue.</p>
          <input
            type="password" inputMode="numeric" maxLength={4} value={pinInput} autoFocus
            onChange={e => { setPinInput(e.target.value.replace(/\D/g, '')); setPinError(''); }}
            onKeyDown={e => e.key === 'Enter' && tryUnlock()}
            placeholder="PIN" aria-label="App lock PIN"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 text-center text-lg tracking-widest"
          />
          {pinError && <p className="text-red-400 text-sm text-center" role="alert">{pinError}</p>}
          <button onClick={tryUnlock} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3.5 rounded-xl transition-all">Unlock</button>
          <a href="tel:988" className="flex items-center justify-center gap-2 bg-red-700 hover:bg-red-600 text-white rounded-xl px-4 py-2.5 font-semibold text-sm transition-all w-full">
            Crisis? Call or text 988 — no PIN needed
          </a>
        </div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'home':      return <Dashboard userData={userData} onNavigate={navigate} onUpdateUser={saveUserData} onOpenSettings={() => setShowSettings(true)} />;
      case 'tracker':   return <Tracker userData={userData} onUpdateUser={saveUserData} />;
      case 'analytics': return <Analytics userData={userData} onNavigate={navigate} />;
      case 'tools':     return <Tools userData={userData} onUpdateUser={saveUserData} initialTool={navTarget} onNavigate={navigate} />;
      case 'community': return <Community userData={userData} onUpdateUser={saveUserData} />;
      case 'resources': return <Resources initialSection={navTarget} />;
      default:          return <Dashboard userData={userData} onNavigate={navigate} onUpdateUser={saveUserData} onOpenSettings={() => setShowSettings(true)} />;
    }
  };

  return (
    <div className={`min-h-screen bg-gray-950 text-white flex flex-col items-center${userData.lightMode ? ' light' : ''}`}>
      <div className="w-full max-w-md md:max-w-2xl min-h-screen relative flex flex-col">
        <div className="flex-1 pb-20 tab-content" key={activeTab}>
          <Suspense fallback={<TabLoader />}>
            {renderTab()}
          </Suspense>
        </div>
        <Navigation activeTab={activeTab} onTabChange={(tab) => navigate(tab)} />
      </div>

      {installPrompt && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md bg-gray-900 border border-gray-800 rounded-xl p-3 flex items-center gap-3">
          <p className="text-gray-300 text-xs flex-1">Install RecoverWell for offline access and reminders.</p>
          <button
            onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-2 rounded-lg flex-shrink-0"
          >Install</button>
          <button
            onClick={() => { localStorage.setItem('recoverwell_install_dismissed', '1'); setInstallPrompt(null); }}
            aria-label="Dismiss install prompt"
            className="text-gray-500 hover:text-gray-300 text-xs flex-shrink-0"
          >Not now</button>
        </div>
      )}
      <CravingFollowUp userData={userData} onUpdateUser={saveUserData} onNavigate={navigate} />
      <SyncDot status={syncStatus} />
      <div style={{
        position: 'fixed',
        bottom: '96px',
        right: 'max(16px, calc(50vw - 208px))',
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
      }}>
        <QuickDialButton userData={userData} onUpdateUser={saveUserData} />
        <SOSButton />
      </div>
      <Confetti show={showConfetti} />

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40 bg-yellow-900/90 backdrop-blur border border-yellow-700/50 rounded-full px-4 py-2 flex items-center gap-2 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="text-yellow-200 text-xs font-medium">
            {syncQueue.current.length > 0 ? 'Changes will sync when online' : 'You\'re offline'}
          </span>
        </div>
      )}

      {showConfetti && (
        <div style={{
          position: 'fixed', top: '60px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 9998, backgroundColor: '#577aff', color: 'white',
          padding: '12px 24px', borderRadius: '999px', fontWeight: 700,
          fontSize: '15px', boxShadow: '0 4px 20px rgba(87,122,255,0.45)',
          animation: 'fade-in 0.3s ease-out', whiteSpace: 'nowrap',
        }}>
          {confettiMsg}
        </div>
      )}

      {showSettings && (
        <Settings
          userData={userData}
          onUpdateUser={saveUserData}
          onClose={() => setShowSettings(false)}
          onReset={handleReset}
          onSignOut={handleSignOut}
          userEmail={session.user.email}
          userId={session.user.id}
        />
      )}
    </div>
  );
}
