import React, { useState } from 'react';
import { Heart, MessageCircle, Send, LifeBuoy, Clock, Plus, X, Phone } from 'lucide-react';
import Companion from '../components/zeno/Companion';
import { AvatarArt, AVATARS, UFO } from '../components/zeno/Art';

// Anonymous crew avatars: deterministic cosmic avatar per author name,
// or the traveler's own chosen avatar for their posts.
function avatarFor(post, userData) {
  if (!post.isSeeded && userData?.zenoAvatar) return userData.zenoAvatar;
  const seed = [...(post.author || 'traveler')].reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATARS[seed % AVATARS.length].id;
}

const SEED_POSTS = [
  {
    id: 'seed1',
    author: 'Jamie R.',
    avatar: 'J',
    time: '2h ago',
    content: 'Hit 90 days today. Three months ago I couldn\'t imagine getting here. One day at a time really works. Thank you all for the support.',
    likes: 47,
    comments: 8,
    tag: 'milestone',
    isSeeded: true,
  },
  {
    id: 'seed2',
    author: 'Marcus T.',
    avatar: 'M',
    time: '5h ago',
    content: 'Had a really tough craving this afternoon. Used the breathing exercise and called my sponsor. Stayed sober. Small wins count.',
    likes: 32,
    comments: 12,
    tag: 'victory',
    isSeeded: true,
  },
  {
    id: 'seed3',
    author: 'Sarah K.',
    avatar: 'S',
    time: '1d ago',
    content: 'For anyone in early recovery feeling like it\'s impossible — I\'m at 2 years now. The first 30 days were the hardest thing I\'ve ever done. But I promise it gets easier. Keep going.',
    likes: 91,
    comments: 24,
    tag: 'support',
    isSeeded: true,
  },
  {
    id: 'seed4',
    author: 'Devon L.',
    avatar: 'D',
    time: '2d ago',
    content: 'First NA meeting today. I was terrified to walk in. By the end I was sharing. Everyone was so welcoming. If you\'re on the fence about going to a meeting — just go.',
    likes: 58,
    comments: 16,
    tag: 'inspiration',
    isSeeded: true,
  },
  {
    id: 'seed5',
    author: 'Priya M.',
    avatar: 'P',
    time: '3d ago',
    content: 'Gratitude list for today: 1. Woke up clear-headed. 2. Made coffee and actually tasted it. 3. My daughter hugged me and said I seem happy. Sobriety gives these moments back.',
    likes: 74,
    comments: 19,
    tag: 'gratitude',
    isSeeded: true,
  },
];

const POST_TAGS = [
  { id: 'milestone', label: 'Milestone', color: 'emerald' },
  { id: 'victory', label: 'Victory', color: 'blue' },
  { id: 'support', label: 'Support', color: 'purple' },
  { id: 'inspiration', label: 'Inspiration', color: 'yellow' },
  { id: 'gratitude', label: 'Gratitude', color: 'pink' },
  { id: 'struggle', label: 'Need support', color: 'red' },
];

const TAG_COLORS = {
  emerald: 'bg-[#67D7E8]/15 text-[#67D7E8] border border-[#67D7E8]/40',
  blue: 'bg-[#8FE3B0]/15 text-[#8FE3B0] border border-[#8FE3B0]/40',
  purple: 'bg-[#B8A9E8]/15 text-[#D6CBF7] border border-[#B8A9E8]/40',
  yellow: 'bg-[#F6C453]/15 text-[#F6C453] border border-[#F6C453]/40',
  pink: 'bg-[#F2A9B8]/15 text-[#F7C8C8] border border-[#F2A9B8]/40',
  red: 'bg-[#F5B26B]/15 text-[#F5B26B] border border-[#F5B26B]/40',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function Community({ userData, onUpdateUser, onNavigate }) {
  const [composing, setComposing] = useState(false);
  const [postText, setPostText] = useState('');
  const [postTag, setPostTag] = useState('victory');
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [burningDesire, setBurningDesire] = useState(false);
  const [filterTag, setFilterTag] = useState(null);

  const userPosts = userData.communityPosts || [];
  const allPosts = [...userPosts, ...SEED_POSTS].sort((a, b) => {
    if (a.isSeeded && !b.isSeeded) return 1;
    if (!a.isSeeded && b.isSeeded) return -1;
    return 0;
  });

  const filteredPosts = filterTag ? allPosts.filter(p => p.tag === filterTag) : allPosts;

  const submitPost = () => {
    if (!postText.trim()) return;
    const newPost = {
      id: Date.now().toString(),
      author: userData.name || 'Anonymous',
      avatar: (userData.name || 'A')[0].toUpperCase(),
      time: new Date().toISOString(),
      content: postText.trim(),
      likes: 0,
      comments: 0,
      tag: postTag,
      isSeeded: false,
    };
    const posts = [newPost, ...userPosts];
    onUpdateUser({ communityPosts: posts });
    setPostText('');
    setComposing(false);
  };

  const toggleLike = (id) => {
    setLikedPosts(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-4 fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <UFO size={72} className="zeno-bob h-auto w-[52px] shrink-0 min-[390px]:w-[72px]" />
          <div className="min-w-0">
            <h1 className="break-words text-[26px] font-black leading-tight text-white min-[390px]:text-3xl">Companion & crew</h1>
            <p className="text-[#A79BCB] text-sm font-semibold">Anonymous travelers, same orbit. You are not alone.</p>
          </div>
        </div>
        <button
          onClick={() => setComposing(true)}
          aria-label="Share a transmission with the crew"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530', boxShadow: '0 6px 20px rgba(238,147,168,0.4)' }}
        >
          <Plus className="w-6 h-6" strokeWidth={3} />
        </button>
      </div>

      <Companion userData={userData} onNavigate={onNavigate}
        onOpenGame={(id) => onNavigate && onNavigate('tools', id || 'games')}
        onOpenCheckIn={() => onNavigate && onNavigate('home')}
        onOpenSupport={() => onNavigate && onNavigate('resources', 'crisis')} />

      {/* Burning desire button */}
      <button
        onClick={() => setBurningDesire(true)}
        aria-expanded={burningDesire}
        className="w-full min-h-[64px] flex items-center gap-3 rounded-[24px] px-4 py-3 transition-all hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#F5C542,#F2B33D)', color: '#3A2A0E', boxShadow: '0 8px 26px rgba(245,197,66,0.35)' }}
      >
        <LifeBuoy className="w-6 h-6 shrink-0" />
        <div className="min-w-0 text-left">
          <p className="break-words font-extrabold text-sm">Signal flare · burning desire</p>
          <p className="text-xs font-bold opacity-80">I need urgent support right now — no shame, just signal</p>
        </div>
      </button>

      {burningDesire && (
        <div className="zeno-card-in bg-[#F6C453]/10 border border-[#F6C453]/40 rounded-[28px] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 break-words font-extrabold text-[#F6C453]">Signal received. You are not alone.</p>
            <button onClick={() => setBurningDesire(false)} aria-label="Close support options" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#C9C2E0] hover:bg-white/10 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="break-words text-[#E3DEF5] text-sm leading-relaxed">
            This crew sees you. Take one slow breath — then pick a lifeline:
          </p>
          <div className="space-y-2">
            <a href="tel:988" className="flex min-h-[60px] items-center gap-3 rounded-[24px] bg-white/10 border border-white/15 p-3 transition-all hover:bg-white/15">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F6C453]/20"><Phone className="w-5 h-5 text-[#F6C453]" /></span>
              <div className="min-w-0">
                <p className="break-words text-white text-sm font-extrabold">Call 988 now</p>
                <p className="text-[#C9C2E0] text-xs font-semibold">Suicide & Crisis Lifeline — free, 24/7</p>
              </div>
            </a>
            <a href="tel:18006624357" className="flex min-h-[60px] items-center gap-3 rounded-[24px] bg-white/10 border border-white/15 p-3 transition-all hover:bg-white/15">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#67D7E8]/20"><LifeBuoy className="w-5 h-5 text-[#67D7E8]" /></span>
              <div className="min-w-0">
                <p className="break-words text-white text-sm font-extrabold">SAMHSA Helpline</p>
                <p className="break-words text-[#C9C2E0] text-xs font-semibold [overflow-wrap:anywhere]">1-800-662-4357 — free, confidential, 24/7</p>
              </div>
            </a>
            <a href="sms:741741?&body=HOME" className="flex min-h-[52px] items-center justify-center break-words rounded-[24px] border border-white/15 bg-white/10 p-3 text-center text-sm font-extrabold text-white transition-all hover:bg-white/15">
              Or text HOME to 741741
            </a>
          </div>
        </div>
      )}

      {/* Compose post */}
      {composing && (
        <div className="bg-white/[0.08] backdrop-blur rounded-[24px] border border-white/15 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 break-words text-white font-extrabold text-sm">Send a transmission to the crew</p>
            <button onClick={() => setComposing(false)} aria-label="Close composer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#C9C2E0] hover:bg-white/10 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={postText}
            onChange={e => setPostText(e.target.value)}
            placeholder="Share a win, a wobble, or some support for a fellow traveler…" aria-label="Your post"
            className="w-full min-w-0 resize-none rounded-[24px] border border-white/15 bg-white/10 px-3 py-2.5 text-base text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none"
            rows={4}
            autoFocus
          />
          <div>
            <p className="text-[#C9C2E0] text-xs font-bold mb-2">Tag your transmission:</p>
            <div className="flex flex-wrap gap-2">
              {POST_TAGS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setPostTag(t.id)}
                  aria-pressed={postTag === t.id}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                    postTag === t.id ? TAG_COLORS[t.color] : 'bg-white/10 text-[#C9C2E0]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={submitPost}
            disabled={!postText.trim()}
            className={`w-full min-h-[48px] flex items-center justify-center gap-2 py-2.5 rounded-[24px] font-extrabold text-sm transition-all active:scale-[0.98] ${
              postText.trim() ? 'hover:brightness-110' : 'bg-white/10 text-[#C9C2E0] cursor-not-allowed'
            }`}
            style={postText.trim() ? { background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' } : undefined}
          >
            <Send className="w-4 h-4" /> Send transmission
          </button>
        </div>
      )}

      {/* Filter tags */}
      <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFilterTag(null)}
          aria-pressed={!filterTag}
          className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-extrabold flex-shrink-0 transition-all ${
            !filterTag ? 'text-[#12303A]' : 'bg-white/10 text-[#C9C2E0] border border-white/10'
          }`}
          style={!filterTag ? { background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)' } : undefined}
        >
          All crew
        </button>
        {POST_TAGS.map(t => (
          <button
            key={t.id}
            onClick={() => setFilterTag(filterTag === t.id ? null : t.id)}
            aria-pressed={filterTag === t.id}
            className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-extrabold flex-shrink-0 transition-all ${
              filterTag === t.id ? TAG_COLORS[t.color] : 'bg-white/10 text-[#C9C2E0] border border-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Posts feed */}
      <p className="text-[11px] font-bold text-[#A79BCB] px-1">Posts marked SAMPLE are example transmissions to show the crew feed — your own posts appear at the top.</p>
      <div className="space-y-3">
        {filteredPosts.map(post => {
          const tagInfo = POST_TAGS.find(t => t.id === post.tag);
          const liked = likedPosts.has(post.id);
          return (
            <article key={post.id} className="zeno-card-in bg-white/[0.08] backdrop-blur rounded-[28px] border border-white/15 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <AvatarArt id={avatarFor(post, userData)} size={44} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 break-words text-white text-sm font-extrabold [overflow-wrap:anywhere]">{post.author}
                      {post.isSeeded && <span className="rounded-full bg-[#F6C453]/15 border border-[#F6C453]/50 px-2 py-0.5 text-[10px] font-black tracking-wide text-[#F6C453]">SAMPLE</span>}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#A79BCB]" />
                      <p className="text-[#A79BCB] text-xs">{post.isSeeded ? post.time : timeAgo(post.time)}</p>
                    </div>
                  </div>
                </div>
                {tagInfo && (
                  <span className={`max-w-[42%] shrink-0 break-words rounded-full px-2.5 py-1 text-center text-[11px] font-extrabold ${TAG_COLORS[tagInfo.color]}`}>
                    {tagInfo.label}
                  </span>
                )}
              </div>

              <p className="break-words text-[#EDE9FB] text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]">{post.content}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1 min-[390px]:gap-4">
                <button
                  onClick={() => toggleLike(post.id)}
                  aria-pressed={liked}
                  aria-label={`${liked ? 'Remove support from' : 'Send support to'} ${post.author}'s post`}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-extrabold transition-all active:scale-95 ${liked ? 'bg-[#F2A9B8]/15 text-[#F2A9B8]' : 'text-[#A79BCB] hover:bg-white/10 hover:text-[#F2A9B8]'}`}
                >
                  <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
                  <span>{post.likes + (liked ? 1 : 0)}</span>
                </button>
                <button
                  onClick={() => { setPostTag('support'); setComposing(true); }}
                  aria-label={`Reply with support to ${post.author}`}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-[#A79BCB] transition-all hover:bg-white/10 hover:text-[#67D7E8] active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.comments} · Reply</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredPosts.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <UFO size={92} className="zeno-bob" />
          <p className="text-[#C9C2E0] text-sm font-semibold">Quiet sector — no transmissions with this tag yet.</p>
          <button onClick={() => setComposing(true)} className="min-h-[44px] rounded-full px-5 py-2 text-sm font-extrabold transition-all hover:brightness-110 active:scale-95"
            style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}>Send the first one</button>
        </div>
      )}
    </div>
  );
}
