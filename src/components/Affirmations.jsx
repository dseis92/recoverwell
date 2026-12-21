import React, { useState, useEffect } from 'react';
import { Heart, RefreshCw, Plus, Star, X, Copy, Check, ArrowLeft } from 'lucide-react';
import { StarMascot, Planet } from './zeno/Art';
import { SparkleBurst } from './zeno/Alive';

const DEFAULT_AFFIRMATIONS = [
  "Every day sober is a victory worth celebrating.",
  "You are stronger than your cravings.",
  "Recovery is not a race. Be gentle with yourself.",
  "One day at a time. That's all you need.",
  "Your best days are still ahead of you.",
  "Healing is not linear, but you are always moving forward.",
  "The courage it takes to face each day sober is extraordinary.",
  "You didn't come this far to only come this far.",
  "Each moment of sobriety is a gift you give yourself.",
  "Progress, not perfection.",
  "You are rewriting your story every single day.",
  "Sobriety is the greatest adventure you'll ever embark on.",
  "The hardest battles are fought by the strongest warriors.",
  "You are not alone. Millions stand with you in recovery.",
  "Today is a new beginning.",
  "Your strength inspires others more than you know.",
  "Every craving you resist makes you stronger.",
  "You are capable of amazing things.",
  "This too shall pass.",
  "You've survived 100% of your worst days.",
  "Your life is worth fighting for.",
  "Small steps every day lead to big changes.",
  "You are enough, exactly as you are.",
  "Choose progress over perfection.",
  "You are creating the life you deserve.",
  "Every day you choose recovery is a day you choose yourself.",
  "Your courage doesn't always roar. Sometimes it's the quiet voice at the end of the day saying, 'I will try again tomorrow.'",
  "Recovery is giving yourself permission to be human.",
  "You are not your past. You are the present and the possibility of your future.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "You don't have to see the whole staircase, just take the first step.",
  "Rock bottom became the solid foundation on which I rebuilt my life.",
  "Fall seven times, stand up eight.",
  "It does not matter how slowly you go as long as you do not stop.",
  "You are braver than you believe, stronger than you seem, and smarter than you think.",
  "The only impossible journey is the one you never begin.",
  "Your addiction is not your identity.",
  "You matter. Your recovery matters. Your life matters.",
  "Setbacks are setups for comebacks.",
  "You've got this. And even on days when you don't feel like you do, you still do.",
];

export default function Affirmations({userData, onUpdateUser, onBack}) {
  const [current, setCurrent] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newAffirmation, setNewAffirmation] = useState('');
  const [copied, setCopied] = useState(false);

  const customAffirmations = userData.customAffirmations || [];
  const favoriteAffirmations = userData.favoriteAffirmations || [];
  const allAffirmations = [...DEFAULT_AFFIRMATIONS, ...customAffirmations];

  useEffect(() => {
    // Set daily affirmation (same one for the whole day)
    const today = new Date().toDateString();
    const savedDaily = localStorage.getItem('daily_affirmation');
    const savedDate = localStorage.getItem('daily_affirmation_date');

    if (savedDate === today && savedDaily) {
      setCurrent(savedDaily);
    } else {
      const random = allAffirmations[Math.floor(Math.random() * allAffirmations.length)];
      setCurrent(random);
      localStorage.setItem('daily_affirmation', random);
      localStorage.setItem('daily_affirmation_date', today);
    }
  }, []);

  const getNewAffirmation = () => {
    let random;
    do {
      random = allAffirmations[Math.floor(Math.random() * allAffirmations.length)];
    } while (random === current && allAffirmations.length > 1);
    setCurrent(random);
  };

  const toggleFavorite = (affirmation) => {
    const isFav = favoriteAffirmations.includes(affirmation);
    const updated = isFav
      ? favoriteAffirmations.filter(a => a !== affirmation)
      : [...favoriteAffirmations, affirmation];
    onUpdateUser({ favoriteAffirmations: updated });
  };

  const addCustom = () => {
    if (newAffirmation.trim()) {
      onUpdateUser({
        customAffirmations: [...customAffirmations, newAffirmation.trim()]
      });
      setCurrent(newAffirmation.trim());
      setNewAffirmation('');
      setShowAdd(false);
    }
  };

  const deleteCustom = (affirmation) => {
    onUpdateUser({
      customAffirmations: customAffirmations.filter(a => a !== affirmation)
    });
    if (current === affirmation) {
      getNewAffirmation();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(current);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isFavorite = favoriteAffirmations.includes(current);

  return (
    <div className="alive-stagger px-4 pt-6 pb-24 fade-in">
      {onBack && (
        <button onClick={onBack} className="alive-press flex min-h-[44px] items-center gap-2 text-[#C9C2E0] hover:text-white mb-2 transition-colors font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Tools
        </button>
      )}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="mb-1 break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Daily signals</h1>
          <p className="text-[#A79BCB] text-sm font-semibold">Affirmations beamed to your ship</p>
        </div>
        <StarMascot size={76} className="zeno-bob h-auto w-[58px] shrink-0 min-[390px]:w-[76px]" />
      </div>

      {/* Main Affirmation Card */}
      <div className="alive-sparkles alive-lift zeno-card-in relative overflow-hidden border border-white/15 mb-5 rounded-[32px] p-5 min-[390px]:p-6"
        style={{ background: 'linear-gradient(140deg, rgba(242,169,184,0.24), rgba(103,215,232,0.14) 60%, rgba(246,196,83,0.14))' }}>
        <div className="pointer-events-none absolute -right-4 -bottom-5 opacity-70" aria-hidden="true"><Planet size={92} color="#B8A9E8" className="zeno-float h-auto w-[76px] max-w-full min-[390px]:w-[92px]" /></div>
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '12%', '--y': '16%', '--d': '0s' }} />
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '86%', '--y': '12%', '--d': '0.8s' }} />
        <span aria-hidden="true" className="alive-sparkle" style={{ '--x': '70%', '--y': '82%', '--d': '1.5s' }} />
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2A9B8]/20 border border-[#F2A9B8]/40">
              <Heart className="w-5 h-5 text-[#F2A9B8]" />
            </span>
            <span className="min-w-0 break-words text-[11px] font-black uppercase tracking-[0.18em] text-[#F7C8C8]">Today's signal</span>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => toggleFavorite(current)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              aria-pressed={isFavorite}
              className={`alive-press flex h-11 w-11 rounded-full items-center justify-center transition-all active:scale-95 ${
                isFavorite ? 'bg-[#F6C453]/20 border border-[#F6C453]/50 text-[#F6C453]' : 'bg-white/10 border border-white/15 text-[#C9C2E0] hover:text-[#F6C453]'
              }`}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'alive-wiggle alive-count-pop' : ''}`} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={copyToClipboard}
              aria-label="Copy affirmation"
              className="alive-press flex h-11 w-11 rounded-full bg-white/10 border border-white/15 items-center justify-center text-[#C9C2E0] hover:text-white transition-all active:scale-95"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <p key={current} className="zeno-pop relative mb-6 break-words text-lg font-extrabold leading-relaxed text-white [overflow-wrap:anywhere] min-[390px]:text-xl" aria-live="polite">
          <SparkleBurst count={6} />
          {current.split(' ').map((w, i, arr) => (
            <React.Fragment key={i}><span className="alive-word" style={{ '--d': `${i * 0.07}s` }}>{w}</span>{i < arr.length - 1 ? ' ' : ''}</React.Fragment>
          ))}
        </p>

        <button
          onClick={getNewAffirmation}
          className="alive-press alive-lift relative flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[24px] py-3 font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
        >
          <RefreshCw className="alive-wiggle w-4 h-4" />
          Beam me another signal
        </button>
        {copied && <p className="alive-count-pop relative mt-2 text-center text-xs font-bold text-[#8FE3B0]" role="status">Copied — carry it with you today.</p>}
      </div>

      {/* Add Custom */}
      <button
        onClick={() => setShowAdd(!showAdd)}
        className="alive-press alive-lift flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[24px] border border-dashed border-white/25 bg-white/[0.06] py-3 font-extrabold text-white transition-all hover:border-[#F2A9B8] hover:text-[#F7C8C8] active:scale-[0.98] mb-4"
      >
        <Plus className="w-4 h-4" />
        Write your own signal
      </button>

      {showAdd && (
        <div className="alive-sheet bg-white/[0.08] backdrop-blur border border-white/10 rounded-[28px] p-4 mb-4">
          <textarea
            value={newAffirmation}
            onChange={e => setNewAffirmation(e.target.value)}
            placeholder="Write a signal in your own words…" aria-label="Your personal affirmation"
            className="min-h-[100px] w-full min-w-0 resize-none rounded-[24px] border border-white/15 bg-white/10 px-4 py-3 text-base text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none"
          />
          <div className="mt-3 flex flex-col gap-2 min-[390px]:flex-row">
            <button
              onClick={addCustom}
              disabled={!newAffirmation.trim()}
              className="alive-press min-h-[48px] flex-1 py-2.5 rounded-[24px] font-extrabold transition-all hover:brightness-110 disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAdd(false);
                setNewAffirmation('');
              }}
              className="alive-press min-h-[48px] px-6 bg-white/10 hover:bg-white/20 text-white py-2.5 rounded-[24px] font-extrabold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Favorites */}
      {favoriteAffirmations.length > 0 && (
        <div className="mb-4">
          <h3 className="text-white font-extrabold text-sm mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-[#F6C453]" fill="currentColor" />
            Starred signals
          </h3>
          <div className="alive-stagger space-y-2">
            {favoriteAffirmations.map((aff, i) => (
              <div
                key={i}
                className="alive-lift zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4 flex items-start justify-between gap-3"
              >
                <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-[#E3DEF5] [overflow-wrap:anywhere]">{aff}</p>
                <button
                  onClick={() => setCurrent(aff)}
                  className="alive-press min-h-[44px] shrink-0 rounded-full border border-[#67D7E8]/40 bg-[#67D7E8]/15 px-3.5 text-xs font-extrabold text-[#67D7E8] hover:brightness-125"
                >
                  Show
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Custom Affirmations */}
      {customAffirmations.length > 0 && (
        <div>
          <h3 className="text-white font-extrabold text-sm mb-3">Signals you wrote</h3>
          <div className="alive-stagger space-y-2">
            {customAffirmations.map((aff, i) => (
              <div
                key={i}
                className="alive-lift zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4 flex items-start justify-between gap-3"
              >
                <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-[#E3DEF5] [overflow-wrap:anywhere]">{aff}</p>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => setCurrent(aff)}
                    className="alive-press min-h-[44px] shrink-0 rounded-full bg-[#67D7E8]/15 border border-[#67D7E8]/40 px-3.5 text-[#67D7E8] hover:brightness-125 text-xs font-extrabold"
                  >
                    Show
                  </button>
                  <button
                    onClick={() => deleteCustom(aff)}
                    aria-label="Delete this affirmation"
                    className="alive-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#FF9E9E] hover:bg-white/10 hover:text-[#FFC4C4]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-[24px] border border-white/15 bg-white/[0.06] p-4">
        <p className="text-[#C9C2E0] text-xs font-semibold text-center leading-relaxed">
          A kind signal a day is a small steering correction. Read it, say it out loud if you like, and let it ride along — no belief required to begin.
        </p>
      </div>
    </div>
  );
}
