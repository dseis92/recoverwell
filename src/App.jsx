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
import Onboarding from './components/zeno/Onboarding';
import { Starfield, LevelUpOverlay } from './components/zeno/Alive';
import { levelForXP } from './lib/zeno';
import { Star } from 'lucide-react';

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
    <div className="flex items-center justify-center min-h-dvh w-full min-w-0 px-4">
      <div className="w-8 h-8 border-2 border-pink-300/30 border-t-pink-300 rounded-full animate-spin" />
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
  const colors = { synced: 'bg-cyan-300', syncing: 'bg-yellow-400 animate-pulse', error: 'bg-red-500', offline: 'bg-gray-500' };
  const labels = { synced: 'Synced', syncing: 'Saving…', error: 'Sync error', offline: 'Offline' };
  return (
    <div className="sync-dot flex items-center gap-1.5 bg-[#2E1E52]/85 backdrop-blur rounded-full px-2.5 py-1 border border-white/15">
      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors[status]}`} />
      <span className="text-[#C9C2E0] text-xs min-w-0">{labels[status]}</span>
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
  const tabOrder = ['home', 'tools', 'community', 'tracker', 'analytics', 'resources'];
  const prevTabRef = useRef(activeTab);
  const tabDir = tabOrder.indexOf(activeTab) >= tabOrder.indexOf(prevTabRef.current) ? 'alive-tab-fwd' : 'alive-tab-back';
  useEffect(() => { prevTabRef.current = activeTab; }, [activeTab]);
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
  const [xpToast, setXpToast] = useState(null);
  const [levelUp, setLevelUp] = useState(null);
  const xpRef = useRef(0);
  const [showOnboarding, setShowOnboarding] = useState(false);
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

  // ── XP awards from anywhere (check-ins, games, lessons) ──
  useEffect(() => {
    const onXP = (e) => {
      const { amount, label } = e.detail || {};
      if (!amount) return;
      setUserData(prev => {
        if (!prev) return prev;
        const before = levelForXP(prev.zenoXP || 0).level;
        const after = levelForXP((prev.zenoXP || 0) + amount).level;
        if (after > before) setTimeout(() => setLevelUp(after), 650);
        const updated = { ...prev, zenoXP: (prev.zenoXP || 0) + amount };
        localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
        if (session) saveProfile(session.user.id, updated).catch(() => {});
        return updated;
      });
      setXpToast({ amount, label });
      setTimeout(() => setXpToast(null), 3200);
    };
    window.addEventListener('zeno-xp', onXP);
    return () => window.removeEventListener('zeno-xp', onXP);
  }, [session]);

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
          new Notification('RecoverWell', { body: 'Mission check-in time. How is the pull feeling today?', icon: '/icon.svg' });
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
      <div className="min-h-dvh w-full flex items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-pink-300/30 border-t-pink-300 rounded-full animate-spin" />
          <p className="text-[#C9C2E0] text-sm text-center">Charting your course……</p>
        </div>
      </div>
    );
  }

  // ── No session → Auth screen ───────────────────────────
  if (!session) {
    return <><Starfield /><div className="relative z-10"><Auth onAuth={handleAuth} /></div></>;
  }

  // ── Authenticated but no profile → Setup ───────────────
  if (!userData) {
    return (
      <div className="min-h-dvh w-full flex items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-pink-300/30 border-t-pink-300 rounded-full animate-spin" />
          <p className="text-[#C9C2E0] text-sm text-center">Opening your mission log……</p>
        </div>
      </div>
    );
  }

  // ── Profile exists but setup not complete ──────────────
  if (!userData.sobrietyDate) {
    return <><Starfield /><div className="relative z-10"><Setup onComplete={handleSetupComplete} /></div></>;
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
      <div className="min-h-dvh w-full flex flex-col items-center px-4 sm:px-6 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
        <div className="w-full max-w-md min-w-0 my-auto fade-in space-y-4">
          <h1 className="text-2xl font-bold text-white text-center">Your ship is docked</h1>
          <p className="text-gray-400 text-sm text-center">Enter your 4-digit PIN to come back aboard.</p>
          <input
            type="password" inputMode="numeric" maxLength={4} value={pinInput} autoFocus
            onChange={e => { setPinInput(e.target.value.replace(/\D/g, '')); setPinError(''); }}
            onKeyDown={e => e.key === 'Enter' && tryUnlock()}
            placeholder="PIN" aria-label="App lock PIN"
            className="w-full min-w-0 min-h-[56px] bg-white/10 border border-white/20 rounded-full backdrop-blur px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-300 text-center text-lg tracking-widest"
          />
          {pinError && <p className="text-red-400 text-sm text-center" role="alert">{pinError}</p>}
          <button onClick={tryUnlock} className="w-full min-h-[52px] bg-gradient-to-r from-[#F7C8C8] to-[#EE93A8] text-[#3B1530] font-extrabold px-4 py-3.5 rounded-full transition-all">Unlock</button>
          <a href="tel:988" className="flex items-center justify-center gap-2 bg-red-700 hover:bg-red-600 text-white rounded-full px-4 py-3 min-h-[56px] font-bold text-sm text-center transition-all w-full">
            Crisis? Call or text 988 — no PIN needed
          </a>
        </div>
      </div>
    );
  }

  if (showOnboarding || !userData.zenoOnboarded) {
    return <><Starfield /><div className="relative z-10"><Onboarding userData={userData}
      onComplete={(updates) => { saveUserData(updates); setShowOnboarding(false); }}
      onSkip={() => { saveUserData({ zenoOnboarded: true }); setShowOnboarding(false); }} /></div></>;
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'home':      return <Dashboard userData={userData} onNavigate={navigate} onUpdateUser={saveUserData} onOpenSettings={() => setShowSettings(true)} />;
      case 'tracker':   return <Tracker userData={userData} onUpdateUser={saveUserData} />;
      case 'analytics': return <Analytics userData={userData} onNavigate={navigate} />;
      case 'tools':     return <Tools userData={userData} onUpdateUser={saveUserData} initialTool={navTarget} onNavigate={navigate} />;
      case 'community': return <Community userData={userData} onUpdateUser={saveUserData} onNavigate={navigate} />;
      case 'resources': return <Resources initialSection={navTarget} />;
      default:          return <Dashboard userData={userData} onNavigate={navigate} onUpdateUser={saveUserData} onOpenSettings={() => setShowSettings(true)} />;
    }
  };

  return (
    <div className={`min-h-dvh w-full text-white flex flex-col items-center${userData.lightMode ? ' light' : ''}`}>
      <Starfield />
      <div className="w-full max-w-md md:max-w-2xl min-w-0 min-h-dvh relative z-10 flex flex-col">
        <div className={`flex-1 min-w-0 w-full pt-[env(safe-area-inset-top)] pb-[calc(10rem+env(safe-area-inset-bottom))] tab-content ${tabDir}`} key={activeTab}>
          <Suspense fallback={<TabLoader />}>
            {renderTab()}
          </Suspense>
        </div>
        <Navigation activeTab={activeTab} onTabChange={(tab) => navigate(tab)} onOpenSettings={() => setShowSettings(true)} />
      </div>

      {installPrompt && (
        <div className="fixed bottom-[calc(9.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))] max-w-md max-h-[calc(100dvh-11rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto bg-[#2E1E52]/95 backdrop-blur border border-white/15 rounded-3xl shadow-2xl p-3 flex flex-wrap items-center gap-3">
          <p className="text-gray-300 text-xs flex-1 min-w-[10rem]">Install RecoverWell to keep your mission deck one tap away, even offline.</p>
          <button
            onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}
            className="alive-press bg-gradient-to-r from-[#F7C8C8] to-[#EE93A8] text-[#3B1530] text-xs font-extrabold px-4 min-h-[44px] rounded-full flex-shrink-0"
          >Install</button>
          <button
            onClick={() => { localStorage.setItem('recoverwell_install_dismissed', '1'); setInstallPrompt(null); }}
            aria-label="Dismiss install prompt"
            className="text-gray-500 hover:text-gray-300 text-xs flex-shrink-0 min-h-[44px] px-2"
          >Not now</button>
        </div>
      )}
      <CravingFollowUp userData={userData} onUpdateUser={saveUserData} onNavigate={navigate} />
      <SyncDot status={syncStatus} />
      <div className="floating-actions">
        <QuickDialButton userData={userData} onUpdateUser={saveUserData} />
        <SOSButton />
      </div>
      <Confetti show={showConfetti} />

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-[calc(3.5rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-40 w-max max-w-[calc(100vw-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))] bg-[#3A2766]/95 backdrop-blur border border-[#F5C542]/50 rounded-3xl sm:rounded-full px-4 py-2 flex items-center justify-center gap-2 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" />
          <span className="text-[#FFE1A8] text-xs font-medium text-center min-w-0">
            {syncQueue.current.length > 0 ? 'Mission log will sync when you are back in range' : 'Off-grid mode'}
          </span>
        </div>
      )}

      {showConfetti && (
        <div style={{
          position: 'fixed', top: 'calc(60px + env(safe-area-inset-top))', left: '50%', transform: 'translateX(-50%)',
          zIndex: 9998, background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)',
          padding: '12px 24px', borderRadius: '999px', fontWeight: 700,
          fontSize: '15px', boxShadow: '0 4px 24px rgba(238,147,168,0.55)', color: '#3B1530',
          animation: 'fade-in 0.3s ease-out', textAlign: 'center',
          width: 'max-content', maxWidth: 'calc(100vw - 2rem - env(safe-area-inset-left) - env(safe-area-inset-right))',
          overflowWrap: 'anywhere',
        }}>
          {confettiMsg}
        </div>
      )}

      {xpToast && (
        <div className="alive-toast-bounce" role="status" style={{
          position: 'fixed', top: 'calc(56px + env(safe-area-inset-top))', left: '50%', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          width: 'max-content', maxWidth: 'calc(100vw - 2rem - env(safe-area-inset-left) - env(safe-area-inset-right))',
          textAlign: 'center', overflowWrap: 'anywhere',
          background: 'rgba(46,30,82,.92)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(246,196,83,.55)', color: '#fff',
          padding: '10px 18px', borderRadius: 999, fontWeight: 800, fontSize: 14,
          boxShadow: '0 8px 32px rgba(0,0,0,.45)',
        }}>
          <Star className="alive-wiggle w-4 h-4 flex-shrink-0" style={{ color: '#F6C453' }} fill="#F6C453" />
          +{xpToast.amount} XP{xpToast.label ? ` · ${xpToast.label}` : ''}
        </div>
      )}

      {levelUp && <LevelUpOverlay level={levelUp} onClose={() => setLevelUp(null)} />}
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
