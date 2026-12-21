import React, { useState } from 'react';
import { MapPin, ExternalLink, Video, Phone, Search, ChevronDown } from 'lucide-react';
import { Planet, StarMascot } from './zeno/Art';

const MEETING_TYPES = [
  {
    name: 'Alcoholics Anonymous (AA)',
    description: '12-step program for alcohol recovery',
    website: 'https://www.aa.org/find-aa',
    phone: '1-212-870-3400',
    types: ['Open', 'Closed', 'Speaker', 'Big Book Study'],
    color: '#67D7E8'
  },
  {
    name: 'Narcotics Anonymous (NA)',
    description: '12-step program for drug addiction recovery',
    website: 'https://www.na.org/meetingsearch/',
    phone: '1-818-773-9999',
    types: ['Open', 'Closed', 'Literature', 'Step Study'],
    color: '#B8A9E8'
  },
  {
    name: 'SMART Recovery',
    description: 'Science-based, self-empowerment support',
    website: 'https://www.smartrecovery.org/community/',
    phone: '1-866-951-5357',
    types: ['In-person', 'Online', 'Phone', 'Teen/Youth'],
    color: '#8FE3B0'
  },
  {
    name: 'Cocaine Anonymous (CA)',
    description: '12-step program for cocaine addiction',
    website: 'https://ca.org/meetings/',
    phone: '1-310-559-5833',
    types: ['Open', 'Closed', 'Step Study', 'Speaker'],
    color: '#F6C453'
  },
  {
    name: 'Al-Anon / Nar-Anon',
    description: 'Support for families and friends of addicts',
    website: 'https://al-anon.org/al-anon-meetings/',
    phone: 'Al-Anon: 1-888-425-2666',
    types: ['Family Support', 'Spouse/Partner', 'Adult Children'],
    color: '#F2A9B8'
  },
  {
    name: 'Celebrate Recovery',
    description: 'Christ-centered 12-step program',
    website: 'https://www.celebraterecovery.com/crgroups',
    phone: '1-949-581-7138',
    types: ['Open', 'Gender-specific', 'Youth', 'Step Study'],
    color: '#F5B26B'
  },
];

const ONLINE_PLATFORMS = [
  { name: 'In The Rooms', url: 'https://www.intherooms.com/', desc: '24/7 online meetings' },
  { name: 'AA Intergroup', url: 'https://aa-intergroup.org/', desc: 'Online AA meetings worldwide' },
  { name: 'SMART Recovery Online', url: 'https://www.smartrecovery.org/community/', desc: 'Online SMART meetings' },
  { name: 'Refuge Recovery', url: 'https://refugerecovery.org/meetings', desc: 'Buddhist-based recovery' },
];

export default function MeetingFinder() {
  const [searchZip, setSearchZip] = useState('');
  const [expandedType, setExpandedType] = useState(null);

  const handleSearch = (url) => {
    let searchUrl = url;
    if (searchZip && url.includes('meetingsearch')) {
      searchUrl = `${url}?zip=${searchZip}`;
    }
    window.open(searchUrl, '_blank');
  };

  return (
    <div className="px-4 pt-6 pb-24 fade-in">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="mb-1 break-words text-[28px] font-black leading-tight text-white min-[390px]:text-3xl">Support stations</h1>
          <p className="text-[#A79BCB] text-sm font-semibold">Meetings near you, or beamed in online</p>
        </div>
        <Planet size={74} color="#67D7E8" className="zeno-float h-auto w-[56px] shrink-0 min-[390px]:w-[74px]" />
      </div>

      {/* Quick Search */}
      <div className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] p-4 mb-5">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="w-4 h-4 text-[#67D7E8]" />
          <h3 className="text-white font-extrabold text-sm">Chart a course</h3>
        </div>
        <p className="text-[#A79BCB] text-xs font-semibold mb-3">Add a ZIP to search the map near you, or open a program's official finder below.</p>
        <div className="flex flex-col gap-2 min-[390px]:flex-row">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            value={searchZip}
            onChange={e => setSearchZip(e.target.value)}
            placeholder="ZIP code (optional)"
            aria-label="ZIP code for meeting search"
            className="min-h-[52px] w-full min-w-0 flex-1 rounded-[24px] border border-white/15 bg-white/[0.06] px-4 py-2.5 text-base font-semibold text-white placeholder-[#9A92B8] focus:border-[#67D7E8] focus:outline-none"
          />
          <button
            onClick={() => searchZip.trim()
              ? window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`recovery meeting near ${searchZip.trim()}`)}`, '_blank', 'noopener')
              : handleSearch(MEETING_TYPES[0].website)}
            className="flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-[24px] px-4 font-extrabold transition-all hover:brightness-110 active:scale-95 min-[390px]:px-5"
            style={{ background: 'linear-gradient(135deg,#A8E6F2,#67D7E8)', color: '#12303A' }}
          >
            <Search className="w-4 h-4" />
            Find
          </button>
        </div>
      </div>

      {/* Meeting Types */}
      <div className="mb-6">
        <h3 className="text-white font-extrabold text-sm mb-3">Crews & programs</h3>
        <div className="space-y-3">
          {MEETING_TYPES.map((type, i) => (
            <div
              key={i}
              className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] overflow-hidden" style={{ animationDelay: `${i * 60}ms` }}
            >
              <button
                onClick={() => setExpandedType(expandedType === i ? null : i)}
                aria-expanded={expandedType === i}
                className="flex min-h-[72px] w-full items-center gap-3 p-4 text-left"
              >
                <Planet size={48} color={type.color} className="h-auto w-[42px] shrink-0 min-[390px]:w-[48px]" />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-extrabold text-white">{type.name}</p>
                  <p className="mt-0.5 break-words text-xs font-semibold text-[#A79BCB]">{type.description}</p>
                </div>
                <ChevronDown className={`h-5 w-5 shrink-0 text-[#A79BCB] transition-transform ${expandedType === i ? 'rotate-180' : ''}`} />
              </button>

              {expandedType === i && (
                <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {type.types.map((t, j) => (
                      <span
                        key={j}
                        className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-white/10 text-[#E3DEF5] border border-white/15"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => handleSearch(type.website)}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 break-words rounded-[24px] px-3 py-2.5 text-center font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
                    style={{ background: type.color + '2e', color: '#fff', border: `1px solid ${type.color}66` }}
                  >
                    <ExternalLink className="w-4 h-4" />
                    Find {type.name.split(' ')[0]} meetings
                  </button>

                  <a href={`tel:${type.phone.replace(/[^\d]/g, '')}`}
                    aria-label={`Call ${type.name}: ${type.phone}`}
                    className="flex min-h-[48px] flex-wrap items-center justify-center gap-2 break-words rounded-[24px] border border-white/15 bg-white/[0.06] px-3 text-center text-sm font-extrabold text-white transition-all hover:bg-white/10 active:scale-[0.98] [overflow-wrap:anywhere]">
                    <Phone className="h-4 w-4 shrink-0 text-[#F6C453]" />
                    {type.phone}
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Online Meetings */}
      <div className="mb-6">
        <h3 className="text-white font-extrabold text-sm mb-3 flex items-center gap-2">
          <Video className="w-4 h-4 text-[#67D7E8]" />
          Online stations · open around the clock
        </h3>
        <div className="space-y-2">
          {ONLINE_PLATFORMS.map((platform, i) => (
            <button
              key={i}
              onClick={() => window.open(platform.url, '_blank')}
              className="zeno-card-in flex min-h-[64px] w-full items-center justify-between gap-3 rounded-[24px] border border-white/15 bg-white/[0.08] backdrop-blur p-4 text-left transition-all hover:bg-white/[0.12] hover:border-[#67D7E8]/60 active:scale-[0.99]"
            >
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-extrabold text-white">{platform.name}</p>
                <p className="mt-0.5 break-words text-xs text-[#C9C2E0]">{platform.desc}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#A79BCB] flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* What to Expect */}
      <div className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[28px] p-4 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <StarMascot size={52} className="zeno-bob h-auto w-[46px] shrink-0 min-[390px]:w-[52px]" />
          <h3 className="min-w-0 break-words text-sm font-extrabold text-white">First time docking at a meeting?</h3>
        </div>
        <ul className="space-y-2 text-[#E3DEF5] text-sm font-semibold leading-relaxed">
          <li className="flex gap-2">
            <span className="text-[#F6C453]" aria-hidden="true">✦</span>
            <span><strong>Open meetings</strong> welcome anyone, including supporters</span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#F6C453]" aria-hidden="true">✦</span>
            <span><strong>Closed meetings</strong> are for people in recovery only</span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#F6C453]" aria-hidden="true">✦</span>
            <span>You don't have to speak if you don't want to</span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#F6C453]" aria-hidden="true">✦</span>
            <span>Everything shared in meetings is confidential</span>
          </li>
          <li className="flex gap-2">
            <span className="text-[#F6C453]" aria-hidden="true">✦</span>
            <span>Try different meetings to find what works for you</span>
          </li>
        </ul>
      </div>

      {/* Emergency */}
      <div className="rounded-[28px] border border-[#F6C453]/50 bg-[#F6C453]/10 p-4">
        <h3 className="text-[#F6C453] font-extrabold text-sm mb-1">Need a lifeline right now?</h3>
        <p className="text-[#E3DEF5] text-xs font-semibold mb-3">Free, confidential, 24/7. Signaling for help is steering.</p>
        <div className="space-y-2">
          <a href="tel:988" className="flex min-h-[52px] flex-wrap items-center gap-3 break-words rounded-[24px] border border-white/15 bg-white/10 px-4 py-2 text-sm font-extrabold text-white transition-all hover:bg-white/15 active:scale-[0.98]">
            <Phone className="h-4 w-4 shrink-0 text-[#F6C453]" />
            <span className="min-w-0 break-words">Call <strong>988</strong> · Suicide & Crisis Lifeline</span>
          </a>
          <a href="tel:18006624357" className="flex min-h-[52px] flex-wrap items-center gap-3 break-words rounded-[24px] border border-white/15 bg-white/10 px-4 py-2 text-sm font-extrabold text-white transition-all hover:bg-white/15 active:scale-[0.98] [overflow-wrap:anywhere]">
            <Phone className="h-4 w-4 shrink-0 text-[#67D7E8]" />
            <span className="min-w-0 break-words">Call <strong>1-800-662-4357</strong> · SAMHSA Helpline</span>
          </a>
          <a href="sms:741741?&body=HOME" className="flex min-h-[52px] items-center justify-center break-words rounded-[24px] border border-white/15 bg-white/10 px-4 py-2 text-center text-sm font-extrabold text-white transition-all hover:bg-white/15 active:scale-[0.98]">
            Text HOME to 741741
          </a>
        </div>
      </div>
    </div>
  );
}
