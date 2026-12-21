import React, { useId } from 'react';

/* Original clay-style cosmic illustrations for RecoverWell.
   Pure inline SVG, chubby proportions, soft gradients + highlights.
   Every component is decorative (aria-hidden); label meaning in text. */

function uid() {
  // Unique gradient ids so multiple copies on one page never clash.
  return useId().replace(/[^a-zA-Z0-9]/g, '');
}

function Svg({ size = 120, className, style, children, viewBox = '0 0 200 200' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      className={className}
      style={{ maxWidth: '100%', height: 'auto', ...style }}
      aria-hidden="true"
      focusable="false"
      role="presentation"
    >
      {children}
    </svg>
  );
}

/* Shared cute face: dot eyes, small smile, rosy cheeks. cx/cy = centre. */
function Face({ cx = 100, cy = 100, gap = 17, eye = '#3B1530', cheek = '#F2A9B8', scale = 1 }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <ellipse cx={-gap - 12} cy={9} rx="9" ry="6" fill={cheek} opacity="0.75" />
      <ellipse cx={gap + 12} cy={9} rx="9" ry="6" fill={cheek} opacity="0.75" />
      <g className="alive-blink">
        <circle cx={-gap} cy={-2} r="4.6" fill={eye} />
        <circle cx={gap} cy={-2} r="4.6" fill={eye} />
        <circle cx={-gap + 1.6} cy={-3.8} r="1.5" fill="#fff" />
        <circle cx={gap + 1.6} cy={-3.8} r="1.5" fill="#fff" />
      </g>
      <path d="M -7 7 Q 0 14 7 7" fill="none" stroke={eye} strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

function Sparkles({ points = [[28, 42, 7], [172, 58, 6], [160, 140, 5]] }) {
  return (
    <g fill="#F6C453">
      {points.map(([x, y, r], i) => (
        <path
          key={i}
          className="alive-blink"
          style={{ animationDelay: `${i * 0.45}s` }}
          d={`M ${x} ${y - r} Q ${x + r * 0.22} ${y - r * 0.22} ${x + r} ${y} Q ${x + r * 0.22} ${y + r * 0.22} ${x} ${y + r} Q ${x - r * 0.22} ${y + r * 0.22} ${x - r} ${y} Q ${x - r * 0.22} ${y - r * 0.22} ${x} ${y - r} Z`}
          opacity={0.9 - i * 0.15}
        />
      ))}
    </g>
  );
}

export function Astronaut({ size = 160, className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <linearGradient id={`${id}-suit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D9D2F2" />
        </linearGradient>
        <radialGradient id={`${id}-visor`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0%" stopColor="#4A3577" />
          <stop offset="100%" stopColor="#241447" />
        </radialGradient>
        <radialGradient id={`${id}-skin`} cx="0.4" cy="0.35" r="0.9">
          <stop offset="0%" stopColor="#FFE3C9" />
          <stop offset="100%" stopColor="#F7C39A" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="186" rx="46" ry="8" fill="#000" opacity="0.22" />
      <Sparkles points={[[24, 52, 7], [178, 40, 6], [170, 118, 5]]} />
      {/* backpack */}
      <rect x="128" y="86" width="30" height="62" rx="14" fill="#EE93A8" />
      <rect x="136" y="96" width="14" height="20" rx="6" fill="#F7C8C8" />
      {/* legs + boots */}
      <rect x="70" y="142" width="24" height="34" rx="12" fill={`url(#${id}-suit)`} />
      <rect x="106" y="142" width="24" height="34" rx="12" fill={`url(#${id}-suit)`} />
      <ellipse cx="80" cy="178" rx="17" ry="9" fill="#67D7E8" />
      <ellipse cx="120" cy="178" rx="17" ry="9" fill="#67D7E8" />
      {/* arms */}
      <path d="M62 104 Q34 112 30 138" fill="none" stroke="#EDE9FB" strokeWidth="21" strokeLinecap="round" />
      <g className="alive-wave-arm">
        <path d="M138 100 Q164 84 160 58" fill="none" stroke="#EDE9FB" strokeWidth="21" strokeLinecap="round" />
        <circle cx="160" cy="54" r="12" fill="#F7C8C8" />
      </g>
      <circle cx="30" cy="141" r="12" fill="#F7C8C8" />
      {/* chubby suit body */}
      <rect x="56" y="88" width="88" height="70" rx="34" fill={`url(#${id}-suit)`} />
      <rect x="56" y="128" width="88" height="10" fill="#C9C2E0" opacity="0.55" />
      {/* chest panel */}
      <rect x="80" y="104" width="40" height="30" rx="11" fill="#241447" />
      <circle cx="91" cy="115" r="4.5" fill="#67D7E8" className="alive-blink" />
      <circle cx="104" cy="115" r="4.5" fill="#F5C542" className="alive-blink" style={{ animationDelay: '0.5s' }} />
      <circle cx="91" cy="126" r="4.5" fill="#EE93A8" />
      <rect x="101" y="122" width="12" height="7" rx="3.5" fill="#9A92B8" />
      {/* helmet */}
      <circle cx="100" cy="58" r="47" fill={`url(#${id}-suit)`} />
      <circle cx="100" cy="58" r="37" fill={`url(#${id}-visor)`} />
      <circle cx="100" cy="62" r="26" fill={`url(#${id}-skin)`} />
      <path d="M74 56 Q78 34 100 34 Q122 34 126 56 Q114 44 100 46 Q86 44 74 56Z" fill="#5B3A8E" />
      <Face cx={100} cy={66} gap={11} scale={0.82} />
      <ellipse cx="80" cy="38" rx="15" ry="8" fill="#fff" opacity="0.35" transform="rotate(-24 80 38)" />
      <rect x="138" y="48" width="12" height="22" rx="6" fill="#F5C542" />
    </Svg>
  );
}

export function Rocket({ size = 160, className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#EDE9FB" />
          <stop offset="100%" stopColor="#C9C2E0" />
        </linearGradient>
        <linearGradient id={`${id}-flame`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F5C542" />
          <stop offset="100%" stopColor="#F08A4B" />
        </linearGradient>
        <radialGradient id={`${id}-glass`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0%" stopColor="#BDEFF7" />
          <stop offset="100%" stopColor="#67D7E8" />
        </radialGradient>
      </defs>
      <Sparkles points={[[26, 66, 7], [174, 44, 6], [166, 122, 5], [34, 140, 5]]} />
      <g className="alive-face-bounce">
      {/* flame */}
      <g className="alive-flame">
        <path d="M84 152 Q100 196 116 152 Q108 162 100 160 Q92 162 84 152Z" fill={`url(#${id}-flame)`} />
        <path d="M92 154 Q100 178 108 154 Q100 160 92 154Z" fill="#FFF3C4" />
      </g>
      {/* fins */}
      <path d="M66 108 Q38 128 40 160 Q58 152 70 140Z" fill="#EE93A8" />
      <path d="M134 108 Q162 128 160 160 Q142 152 130 140Z" fill="#EE93A8" />
      {/* chubby body */}
      <path d="M100 14 Q140 52 138 112 Q137 146 122 156 L78 156 Q63 146 62 112 Q60 52 100 14Z" fill={`url(#${id}-body)`} />
      <path d="M100 14 Q124 38 133 72 L67 72 Q76 38 100 14Z" fill="#EE93A8" />
      <ellipse cx="84" cy="96" rx="9" ry="26" fill="#fff" opacity="0.5" transform="rotate(6 84 96)" />
      {/* window with tiny passenger */}
      <circle cx="100" cy="100" r="24" fill="#F5C542" />
      <circle cx="100" cy="100" r="19" fill={`url(#${id}-glass)`} />
      <circle cx="100" cy="104" r="11" fill="#FFE3C9" />
      <path d="M89 100 Q92 90 100 90 Q108 90 111 100 Q104 94 100 95 Q96 94 89 100Z" fill="#5B3A8E" />
      <g className="alive-blink">
        <circle cx="96" cy="105" r="1.8" fill="#3B1530" />
        <circle cx="104" cy="105" r="1.8" fill="#3B1530" />
      </g>
      <path d="M96.5 109 Q100 112 103.5 109" fill="none" stroke="#3B1530" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="91" cy="90" rx="7" ry="4" fill="#fff" opacity="0.65" transform="rotate(-24 91 90)" />
      <rect x="76" y="142" width="48" height="12" rx="6" fill="#67D7E8" />
      </g>
    </Svg>
  );
}

export function RobotCompanion({ size = 140, className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D9D2F2" />
        </linearGradient>
        <radialGradient id={`${id}-screen`} cx="0.4" cy="0.3" r="0.95">
          <stop offset="0%" stopColor="#4A3577" />
          <stop offset="100%" stopColor="#1D1138" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="186" rx="42" ry="8" fill="#000" opacity="0.22" />
      <Sparkles points={[[26, 70, 6], [176, 88, 5]]} />
      {/* antenna */}
      <g className="alive-antenna">
        <path d="M100 34 Q100 20 112 16" fill="none" stroke="#9A92B8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="116" cy="15" r="9" fill="#F5C542" />
        <circle cx="113" cy="12" r="3" fill="#FFF3C4" />
      </g>
      {/* ears */}
      <rect x="34" y="74" width="16" height="34" rx="8" fill="#67D7E8" />
      <rect x="150" y="74" width="16" height="34" rx="8" fill="#67D7E8" />
      {/* arms + feet */}
      <path d="M58 128 Q34 134 32 154" fill="none" stroke="#EDE9FB" strokeWidth="17" strokeLinecap="round" />
      <g className="alive-wave-arm">
        <path d="M142 124 Q166 112 162 92" fill="none" stroke="#EDE9FB" strokeWidth="17" strokeLinecap="round" />
        <circle cx="162" cy="88" r="10" fill="#EE93A8" />
      </g>
      <circle cx="32" cy="157" r="10" fill="#EE93A8" />
      <ellipse cx="78" cy="180" rx="18" ry="9" fill="#F5C542" />
      <ellipse cx="122" cy="180" rx="18" ry="9" fill="#F5C542" />
      {/* body */}
      <rect x="56" y="116" width="88" height="58" rx="28" fill={`url(#${id}-shell)`} />
      <circle cx="100" cy="140" r="15" fill="#F7C8C8" />
      <path d="M100 150 C88 140 90 128 97 128 C100 128 100 131 100 132 C100 131 100 128 103 128 C110 128 112 140 100 150Z" fill="#EE93A8" />
      <circle cx="74" cy="158" r="4" fill="#67D7E8" />
      <circle cx="126" cy="158" r="4" fill="#67D7E8" />
      {/* head */}
      <g className="alive-wiggle">
      <rect x="42" y="34" width="116" height="92" rx="42" fill={`url(#${id}-shell)`} />
      <rect x="56" y="48" width="88" height="64" rx="30" fill={`url(#${id}-screen)`} />
      <g className="alive-blink">
        <circle cx="82" cy="76" r="7" fill="#67D7E8" />
        <circle cx="118" cy="76" r="7" fill="#67D7E8" />
        <circle cx="84.5" cy="73.5" r="2.4" fill="#fff" />
        <circle cx="120.5" cy="73.5" r="2.4" fill="#fff" />
      </g>
      <path d="M90 92 Q100 100 110 92" fill="none" stroke="#67D7E8" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="70" cy="90" rx="7" ry="4.5" fill="#EE93A8" opacity="0.8" />
      <ellipse cx="130" cy="90" rx="7" ry="4.5" fill="#EE93A8" opacity="0.8" />
      <ellipse cx="72" cy="46" rx="16" ry="6" fill="#fff" opacity="0.55" transform="rotate(-10 72 46)" />
      </g>
    </Svg>
  );
}

const STAR_PATH =
  'M100 18 Q108 62 138 70 Q172 78 182 82 Q158 104 152 132 Q148 164 154 182 Q126 162 100 162 Q74 162 46 182 Q52 164 48 132 Q42 104 18 82 Q28 78 62 70 Q92 62 100 18Z';

export function StarMascot({ size = 140, className, style, pose = 'wave' }) {
  const id = uid();
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <radialGradient id={`${id}-star`} cx="0.38" cy="0.3" r="0.95">
          <stop offset="0%" stopColor="#FFE9A8" />
          <stop offset="60%" stopColor="#F6C453" />
          <stop offset="100%" stopColor="#EFA93C" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="40" ry="7" fill="#000" opacity="0.2" />
      <Sparkles points={[[22, 36, 6], [180, 30, 7], [172, 158, 5]]} />
      {pose === 'cheer' ? (
        <>
          <path d="M52 112 Q28 96 26 72" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
          <path d="M148 112 Q172 96 174 72" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" className="alive-wave-arm" />
        </>
      ) : pose === 'point' ? (
        <>
          <path d="M52 118 Q30 124 28 142" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
          <path d="M148 112 Q178 108 186 96" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
        </>
      ) : pose === 'sleep' ? (
        <>
          <path d="M52 122 Q36 136 44 152" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
          <path d="M148 122 Q164 136 156 152" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M52 118 Q30 124 28 142" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" />
          <path d="M148 112 Q170 100 168 82" fill="none" stroke="#EFA93C" strokeWidth="15" strokeLinecap="round" className="alive-wave-arm" />
        </>
      )}
      <path d={STAR_PATH} fill={`url(#${id}-star)`} stroke="#EFA93C" strokeWidth="4" strokeLinejoin="round" className={pose === 'sleep' ? undefined : 'alive-face-bounce'} />
      <ellipse cx="76" cy="66" rx="15" ry="9" fill="#fff" opacity="0.45" transform="rotate(-24 76 66)" />
      {pose === 'sleep' ? (
        <g>
          <path d="M74 102 Q82 95 90 102" fill="none" stroke="#3B1530" strokeWidth="4" strokeLinecap="round" />
          <path d="M110 102 Q118 95 126 102" fill="none" stroke="#3B1530" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="100" cy="118" rx="6" ry="7.5" fill="#3B1530" opacity="0.75" />
          <ellipse cx="66" cy="113" rx="9" ry="6" fill="#F08A4B" opacity="0.75" />
          <ellipse cx="134" cy="113" rx="9" ry="6" fill="#F08A4B" opacity="0.75" />
          <path d="M58 46 Q92 14 140 30 Q104 36 92 58 Q72 62 58 46Z" fill="#7A6BD8" />
          <circle cx="144" cy="30" r="10" fill="#F7C8C8" />
        </g>
      ) : (
        <Face cx={100} cy={104} gap={16} cheek="#F08A4B" />
      )}
      {pose === 'cheer' && <Sparkles points={[[20, 96, 6], [182, 104, 6], [100, 6, 6]]} />}
    </Svg>
  );
}

/* Guide mascot with poses: 'wave' | 'cheer' | 'point' | 'sleep' | 'think'.
   'think' reuses the wave body with a thought bubble. */
export function GuideMascot({ size = 140, className, style, pose = 'wave' }) {
  if (pose !== 'think') return <StarMascot size={size} className={className} style={style} pose={pose} />;
  return (
    <span className={className} style={{ position: 'relative', display: 'inline-block', width: size, maxWidth: '100%', aspectRatio: '1 / 1', ...style }}>
      <StarMascot size={size} pose="wave" />
      <svg
        width={size * 0.42} height={size * 0.42} viewBox="0 0 100 100" aria-hidden="true" focusable="false"
        style={{ position: 'absolute', right: 0, top: 0, maxWidth: '46%', height: 'auto' }}
      >
        <circle cx="34" cy="76" r="8" fill="#fff" opacity="0.9" />
        <circle cx="50" cy="58" r="12" fill="#fff" opacity="0.95" />
        <ellipse cx="58" cy="34" rx="34" ry="27" fill="#fff" />
        <path d="M58 20l3.4 7 7.6 1-5.5 5.3 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5-5.5-5.3 7.6-1z" fill="#F6C453" />
      </svg>
    </span>
  );
}

export function Planet({ size = 140, color = '#67D7E8', className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <radialGradient id={`${id}-ball`} cx="0.34" cy="0.28" r="0.95">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="38%" stopColor={color} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F7C8C8" />
          <stop offset="50%" stopColor="#F6C453" />
          <stop offset="100%" stopColor="#EE93A8" />
        </linearGradient>
        <clipPath id={`${id}-clip`}><circle cx="100" cy="100" r="56" /></clipPath>
      </defs>
      <Sparkles points={[[24, 40, 6], [178, 34, 5], [168, 166, 6]]} />
      {/* ring behind */}
      <ellipse cx="100" cy="112" rx="88" ry="24" fill="none" stroke={`url(#${id}-ring)`} strokeWidth="13" opacity="0.9" transform="rotate(-12 100 112)" className="alive-wiggle" />
      <circle cx="100" cy="100" r="56" fill={`url(#${id}-ball)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d="M40 84 Q100 66 160 84 L160 100 Q100 82 40 100Z" fill="#fff" opacity="0.28" />
        <path d="M40 126 Q100 110 160 126 L160 142 Q100 126 40 142Z" fill="#241447" opacity="0.16" />
        <circle cx="72" cy="70" r="9" fill="#241447" opacity="0.14" />
        <circle cx="128" cy="132" r="12" fill="#241447" opacity="0.14" />
        <circle cx="136" cy="76" r="6" fill="#fff" opacity="0.35" />
        <ellipse cx="76" cy="62" rx="18" ry="10" fill="#fff" opacity="0.5" transform="rotate(-22 76 62)" className="alive-planet-shine" />
      </g>
      {/* ring in front (lower arc only) */}
      <path d="M18 128 Q100 168 182 92" fill="none" stroke={`url(#${id}-ring)`} strokeWidth="13" strokeLinecap="round" transform="rotate(-4 100 112)" opacity="0.95" className="alive-planet-shine" />
      <Face cx={100} cy={104} gap={15} />
    </Svg>
  );
}

export function Chest({ size = 140, locked = true, className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={`${className || ''}${locked ? '' : ' alive-chest-wiggle'}`} style={style}>
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B07CC6" />
          <stop offset="100%" stopColor="#7A4FA3" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE9A8" />
          <stop offset="100%" stopColor="#F0B93C" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="58" ry="9" fill="#000" opacity="0.22" />
      {!locked && <circle cx="100" cy="78" r="66" fill={`url(#${id}-glow)`} />}
      {!locked && <Sparkles points={[[34, 44, 7], [168, 38, 8], [150, 84, 5], [48, 88, 5]]} />}
      {/* open lid, tipped back */}
      {!locked && (
        <g transform="rotate(-24 100 96)">
          <path d="M34 96 Q34 52 100 52 Q166 52 166 96Z" fill={`url(#${id}-wood)`} />
          <rect x="88" y="52" width="24" height="44" fill={`url(#${id}-gold)`} />
        </g>
      )}
      {/* treasure peeking out when open */}
      {!locked && (
        <g>
          <circle cx="66" cy="94" r="13" fill={`url(#${id}-gold)`} />
          <circle cx="100" cy="86" r="15" fill={`url(#${id}-gold)`} />
          <circle cx="134" cy="94" r="13" fill={`url(#${id}-gold)`} />
          <path d="M100 66 l4.5 9 10 1.4 -7.2 7 1.7 9.9 -9 -4.7 -9 4.7 1.7 -9.9 -7.2 -7 10 -1.4Z" fill="#F6C453" stroke="#EFA93C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="82" cy="92" r="6" fill="#67D7E8" />
          <circle cx="120" cy="92" r="6" fill="#EE93A8" />
        </g>
      )}
      {/* closed lid */}
      {locked && (
        <g>
          <path d="M34 100 Q34 50 100 50 Q166 50 166 100Z" fill={`url(#${id}-wood)`} />
          <path d="M34 100 Q34 50 100 50 Q166 50 166 100" fill="none" stroke="#fff" strokeWidth="5" opacity="0.25" />
          <rect x="88" y="50" width="24" height="50" fill={`url(#${id}-gold)`} />
        </g>
      )}
      {/* body */}
      <rect x="34" y="100" width="132" height="76" rx="18" fill={`url(#${id}-wood)`} />
      <rect x="34" y="100" width="132" height="14" rx="7" fill="#241447" opacity="0.22" />
      <rect x="88" y="100" width="24" height="76" fill={`url(#${id}-gold)`} />
      <rect x="44" y="112" width="12" height="52" rx="6" fill="#fff" opacity="0.18" />
      {/* lock / clasp */}
      <rect x="82" y="92" width="36" height="40" rx="12" fill={`url(#${id}-gold)`} stroke="#D99A26" strokeWidth="3" />
      {locked ? (
        <g>
          <circle cx="100" cy="108" r="6.5" fill="#7A4FA3" />
          <rect x="97" y="108" width="6" height="12" rx="3" fill="#7A4FA3" />
        </g>
      ) : (
        <path d="M100 122 C91 114 93 104 98.5 104 C100 104 100 106 100 107 C100 106 100 104 101.5 104 C107 104 109 114 100 122Z" fill="#EE93A8" />
      )}
      <circle cx="52" cy="162" r="4" fill="#F6C453" />
      <circle cx="148" cy="162" r="4" fill="#F6C453" />
    </Svg>
  );
}

export function UFO({ size = 160, className, style }) {
  const id = uid();
  return (
    <Svg size={size} className={`${className || ''} alive-ufo-drift`} style={style}>
      <defs>
        <linearGradient id={`${id}-saucer`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EDE9FB" />
          <stop offset="100%" stopColor="#9A92B8" />
        </linearGradient>
        <radialGradient id={`${id}-dome`} cx="0.35" cy="0.25" r="0.95">
          <stop offset="0%" stopColor="#DFF7FB" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#67D7E8" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <Sparkles points={[[24, 44, 6], [178, 60, 7], [162, 140, 5]]} />
      {/* beam */}
      <path d="M72 128 L128 128 L152 188 L48 188Z" fill={`url(#${id}-beam)`} />
      <ellipse cx="100" cy="188" rx="52" ry="8" fill="#FDE68A" opacity="0.35" />
      {/* little alien pilot */}
      <ellipse cx="100" cy="76" rx="24" ry="27" fill="#8FE3B0" />
      <path d="M100 50 Q96 36 84 32" fill="none" stroke="#5FBF83" strokeWidth="5" strokeLinecap="round" />
      <path d="M100 50 Q104 36 116 32" fill="none" stroke="#5FBF83" strokeWidth="5" strokeLinecap="round" />
      <circle cx="82" cy="31" r="6" fill="#F5C542" className="alive-antenna" />
      <circle cx="118" cy="31" r="6" fill="#F5C542" className="alive-antenna" style={{ animationDelay: '0.4s' }} />
      <g className="alive-blink">
        <ellipse cx="90" cy="76" rx="5.5" ry="8" fill="#241447" transform="rotate(-14 90 76)" />
        <ellipse cx="110" cy="76" rx="5.5" ry="8" fill="#241447" transform="rotate(14 110 76)" />
      </g>
      <circle cx="88.5" cy="72" r="1.8" fill="#fff" />
      <circle cx="111.5" cy="72" r="1.8" fill="#fff" />
      <path d="M94 90 Q100 95 106 90" fill="none" stroke="#241447" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="80" cy="87" rx="6" ry="4" fill="#F2A9B8" opacity="0.8" />
      <ellipse cx="120" cy="87" rx="6" ry="4" fill="#F2A9B8" opacity="0.8" />
      {/* glass dome */}
      <path d="M58 104 Q58 44 100 44 Q142 44 142 104Z" fill={`url(#${id}-dome)`} />
      <ellipse cx="80" cy="64" rx="12" ry="7" fill="#fff" opacity="0.6" transform="rotate(-26 80 64)" />
      {/* saucer */}
      <ellipse cx="100" cy="112" rx="82" ry="30" fill={`url(#${id}-saucer)`} />
      <ellipse cx="100" cy="104" rx="82" ry="26" fill="#F4F1FE" />
      <path d="M24 116 Q100 148 176 116 Q168 140 100 142 Q32 140 24 116Z" fill="#7C74A6" />
      <circle cx="46" cy="118" r="7" fill="#67D7E8" className="alive-blink" style={{ animationDelay: '0.0s' }} />
      <circle cx="78" cy="128" r="7" fill="#F5C542" className="alive-blink" style={{ animationDelay: '0.3s' }} />
      <circle cx="112" cy="128" r="7" fill="#EE93A8" className="alive-blink" style={{ animationDelay: '0.6s' }} />
      <circle cx="144" cy="118" r="7" fill="#8FE3B0" className="alive-blink" style={{ animationDelay: '0.8999999999999999s' }} />
      <circle cx="44" cy="115.5" r="2.2" fill="#fff" />
      <circle cx="76" cy="125.5" r="2.2" fill="#fff" />
      <circle cx="110" cy="125.5" r="2.2" fill="#fff" />
      <circle cx="142" cy="115.5" r="2.2" fill="#fff" />
    </Svg>
  );
}

/* ── Avatars ─────────────────────────────────────────────── */

export const AVATARS = [
  { id: 'astronaut', label: 'Astronaut' },
  { id: 'alien', label: 'Alien' },
  { id: 'plant', label: 'Plant pal' },
  { id: 'robot', label: 'Robot' },
  { id: 'star', label: 'Star' },
  { id: 'cat', label: 'Space cat' },
  { id: 'fox', label: 'Fox' },
  { id: 'moon', label: 'Moon' },
  { id: 'comet', label: 'Comet' },
  { id: 'jelly', label: 'Jelly' },
  { id: 'owl', label: 'Owl' },
  { id: 'bunny', label: 'Bunny' },
];

const AVATAR_BG = {
  astronaut: ['#4A3577', '#241447'],
  alien: ['#2E6B5E', '#173F38'],
  plant: ['#3E7A4E', '#1F4630'],
  robot: ['#3E5A8E', '#22345C'],
  star: ['#8E5A2E', '#57371C'],
  cat: ['#7A3E6B', '#472040'],
  fox: ['#9A4A2E', '#5E2B1C'],
  moon: ['#4A4A8E', '#2A2A5C'],
  comet: ['#2E5A7A', '#17344A'],
  jelly: ['#6B3E8E', '#3E2357'],
  owl: ['#5A4A2E', '#33291A'],
  bunny: ['#8E4A6B', '#572B40'],
};

function AvatarFace({ id }) {
  switch (id) {
    case 'alien':
      return (
        <g>
          <path d="M100 44 Q94 26 78 20" fill="none" stroke="#5FBF83" strokeWidth="7" strokeLinecap="round" />
          <path d="M100 44 Q106 26 122 20" fill="none" stroke="#5FBF83" strokeWidth="7" strokeLinecap="round" />
          <circle cx="75" cy="19" r="9" fill="#F5C542" className="alive-antenna" />
          <circle cx="125" cy="19" r="9" fill="#F5C542" className="alive-antenna" style={{ animationDelay: '0.4s' }} />
          <ellipse cx="100" cy="108" rx="52" ry="60" fill="#8FE3B0" />
          <ellipse cx="76" cy="66" rx="16" ry="9" fill="#fff" opacity="0.4" transform="rotate(-22 76 66)" />
          <ellipse cx="78" cy="106" rx="10" ry="16" fill="#241447" transform="rotate(-14 78 106)" />
          <ellipse cx="122" cy="106" rx="10" ry="16" fill="#241447" transform="rotate(14 122 106)" />
          <circle cx="75" cy="99" r="3.4" fill="#fff" />
          <circle cx="125" cy="99" r="3.4" fill="#fff" />
          <path d="M90 136 Q100 144 110 136" fill="none" stroke="#241447" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="62" cy="128" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.85" />
          <ellipse cx="138" cy="128" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.85" />
        </g>
      );
    case 'plant':
      return (
        <g>
          <path d="M100 78 Q100 54 100 42" fill="none" stroke="#3E9A5E" strokeWidth="8" strokeLinecap="round" />
          <path d="M100 52 Q70 30 52 44 Q62 72 100 62Z" fill="#5FBF83" />
          <path d="M100 46 Q128 20 148 34 Q140 64 100 56Z" fill="#8FE3B0" />
          <circle cx="100" cy="118" r="54" fill="#A8E6B8" />
          <ellipse cx="74" cy="84" rx="17" ry="10" fill="#fff" opacity="0.45" transform="rotate(-22 74 84)" />
          <Face cx={100} cy={120} gap={18} cheek="#7AC98F" />
          {/* terracotta collar */}
          <path d="M52 158 Q100 182 148 158 L142 190 Q100 204 58 190Z" fill="#E08A5B" />
          <rect x="48" y="150" width="104" height="16" rx="8" fill="#C96F45" />
        </g>
      );
    case 'robot':
      return (
        <g>
          <path d="M100 40 Q100 24 114 20" fill="none" stroke="#9A92B8" strokeWidth="7" strokeLinecap="round" />
          <circle cx="118" cy="19" r="10" fill="#F5C542" className="alive-antenna" />
          <rect x="26" y="92" width="18" height="40" rx="9" fill="#67D7E8" />
          <rect x="156" y="92" width="18" height="40" rx="9" fill="#67D7E8" />
          <rect x="38" y="42" width="124" height="124" rx="48" fill="#EDE9FB" />
          <rect x="54" y="58" width="92" height="92" rx="38" fill="#241447" />
          <circle cx="82" cy="98" r="9" fill="#67D7E8" />
          <circle cx="118" cy="98" r="9" fill="#67D7E8" />
          <circle cx="85" cy="95" r="3" fill="#fff" />
          <circle cx="121" cy="95" r="3" fill="#fff" />
          <path d="M88 120 Q100 130 112 120" fill="none" stroke="#67D7E8" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="68" cy="116" rx="8" ry="5" fill="#EE93A8" opacity="0.85" />
          <ellipse cx="132" cy="116" rx="8" ry="5" fill="#EE93A8" opacity="0.85" />
          <ellipse cx="70" cy="52" rx="18" ry="7" fill="#fff" opacity="0.6" transform="rotate(-10 70 52)" />
        </g>
      );
    case 'star':
      return (
        <g transform="translate(0 8) scale(0.94) translate(6 0)">
          <path d={STAR_PATH} fill="#F6C453" stroke="#EFA93C" strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="76" cy="66" rx="15" ry="9" fill="#fff" opacity="0.45" transform="rotate(-24 76 66)" />
          <Face cx={100} cy={104} gap={16} cheek="#F08A4B" />
        </g>
      );
    case 'cat':
      return (
        <g>
          {/* helmet bubble */}
          <circle cx="100" cy="102" r="80" fill="#67D7E8" opacity="0.22" />
          <path d="M52 78 L40 34 Q72 44 82 64Z" fill="#B8A9E8" />
          <path d="M148 78 L160 34 Q128 44 118 64Z" fill="#B8A9E8" />
          <path d="M56 70 L50 46 Q66 52 72 62Z" fill="#F2A9B8" />
          <path d="M144 70 L150 46 Q134 52 128 62Z" fill="#F2A9B8" />
          <circle cx="100" cy="112" r="58" fill="#CFC2F5" />
          <ellipse cx="72" cy="76" rx="17" ry="10" fill="#fff" opacity="0.45" transform="rotate(-22 72 76)" />
          <path d="M84 60 Q86 72 84 80 M100 56 Q102 68 100 78 M116 60 Q118 72 116 80" fill="none" stroke="#9A86D8" strokeWidth="5" strokeLinecap="round" />
          <circle cx="80" cy="108" r="6" fill="#3B1530" />
          <circle cx="120" cy="108" r="6" fill="#3B1530" />
          <circle cx="82" cy="105.5" r="2" fill="#fff" />
          <circle cx="122" cy="105.5" r="2" fill="#fff" />
          <path d="M94 122 Q100 118 106 122 Q104 130 100 130 Q96 130 94 122Z" fill="#EE93A8" />
          <path d="M100 130 Q100 137 92 137 M100 130 Q100 137 108 137" fill="none" stroke="#3B1530" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M40 116 L64 120 M42 132 L64 128 M160 116 L136 120 M158 132 L136 128" stroke="#9A92B8" strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="64" cy="126" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.8" />
          <ellipse cx="136" cy="126" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.8" />
          <circle cx="100" cy="102" r="80" fill="none" stroke="#BDEFF7" strokeWidth="5" opacity="0.8" />
          <ellipse cx="62" cy="52" rx="18" ry="9" fill="#fff" opacity="0.55" transform="rotate(-28 62 52)" />
        </g>
      );
    case 'fox':
      return (
        <g>
          <path d="M48 84 L34 26 Q74 34 88 62Z" fill="#E07B45" />
          <path d="M152 84 L166 26 Q126 34 112 62Z" fill="#E07B45" />
          <path d="M52 72 L45 42 Q66 48 76 62Z" fill="#7A3E2E" />
          <path d="M148 72 L155 42 Q134 48 124 62Z" fill="#7A3E2E" />
          <circle cx="100" cy="112" r="60" fill="#F08A4B" />
          <ellipse cx="72" cy="78" rx="17" ry="10" fill="#fff" opacity="0.4" transform="rotate(-22 72 78)" />
          {/* cream muzzle / cheeks */}
          <path d="M44 118 Q52 166 100 170 Q148 166 156 118 Q128 138 100 136 Q72 138 44 118Z" fill="#FFF1E0" />
          <circle cx="78" cy="104" r="6" fill="#3B1530" />
          <circle cx="122" cy="104" r="6" fill="#3B1530" />
          <circle cx="80" cy="101.5" r="2" fill="#fff" />
          <circle cx="124" cy="101.5" r="2" fill="#fff" />
          <ellipse cx="100" cy="132" rx="10" ry="7.5" fill="#3B1530" />
          <path d="M100 139 Q100 147 91 147 M100 139 Q100 147 109 147" fill="none" stroke="#3B1530" strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="60" cy="124" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.75" />
          <ellipse cx="140" cy="124" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.75" />
          {/* tiny star hair-clip */}
          <path d="M138 58 l3.4 7 7.6 1 -5.5 5.3 1.3 7.5 -6.8 -3.6 -6.8 3.6 1.3 -7.5 -5.5 -5.3 7.6 -1Z" fill="#F6C453" />
        </g>
      );
    case 'moon':
      return (
        <g>
          <path
            d="M138 26 Q76 40 64 100 Q76 160 138 174 Q104 196 66 178 Q24 156 24 100 Q24 44 66 22 Q104 4 138 26Z"
            fill="#F2D492"
          />
          <circle cx="62" cy="66" r="10" fill="#E3BE72" opacity="0.8" />
          <circle cx="50" cy="128" r="13" fill="#E3BE72" opacity="0.8" />
          <circle cx="84" cy="156" r="8" fill="#E3BE72" opacity="0.8" />
          <ellipse cx="58" cy="44" rx="14" ry="8" fill="#fff" opacity="0.45" transform="rotate(-24 58 44)" />
          {/* sleepy happy face */}
          <path d="M58 98 Q66 90 74 98" fill="none" stroke="#7A5A1E" strokeWidth="5" strokeLinecap="round" />
          <path d="M96 98 Q104 90 112 98" fill="none" stroke="#7A5A1E" strokeWidth="5" strokeLinecap="round" />
          <path d="M76 118 Q85 126 94 118" fill="none" stroke="#7A5A1E" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="52" cy="114" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.85" />
          <ellipse cx="118" cy="114" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.85" />
          <Sparkles points={[[152, 62, 9], [166, 118, 7], [140, 160, 6]]} />
          {/* nightcap */}
          <path d="M40 44 Q78 6 128 22 Q96 30 84 52 Q60 58 40 44Z" fill="#7A6BD8" />
          <circle cx="132" cy="22" r="11" fill="#F7C8C8" />
        </g>
      );

    case 'comet':
      return (
        <g>
          {/* tail */}
          <path d="M84 74 Q34 44 12 58 Q40 78 76 92Z" fill="#67D7E8" opacity="0.75" />
          <path d="M88 92 Q36 84 14 104 Q48 112 84 108Z" fill="#F2A9B8" opacity="0.7" />
          <path d="M92 58 Q56 26 34 30 Q58 54 84 72Z" fill="#F6C453" opacity="0.65" />
          <circle cx="118" cy="104" r="56" fill="#A8E6F0" />
          <circle cx="98" cy="82" r="12" fill="#7CC9DB" opacity="0.8" />
          <circle cx="140" cy="128" r="9" fill="#7CC9DB" opacity="0.8" />
          <ellipse cx="94" cy="70" rx="17" ry="10" fill="#fff" opacity="0.55" transform="rotate(-22 94 70)" />
          <Face cx={118} cy={106} gap={16} cheek="#EE93A8" />
          <Sparkles points={[[168, 48, 7], [176, 140, 5]]} />
        </g>
      );
    case 'jelly':
      return (
        <g>
          {/* tentacles */}
          <path d="M58 128 Q48 156 60 182 M84 136 Q76 164 88 188 M112 136 Q120 164 108 188 M138 128 Q148 156 136 182"
            fill="none" stroke="#C99BF2" strokeWidth="11" strokeLinecap="round" opacity="0.85" />
          {/* dome */}
          <path d="M40 126 Q40 44 100 44 Q160 44 160 126 Q146 112 132 126 Q118 112 104 126 Q90 112 76 126 Q60 112 40 126Z" fill="#D9B8F7" />
          <path d="M40 126 Q40 44 100 44 Q160 44 160 126 Q146 112 132 126 Q118 112 104 126 Q90 112 76 126 Q60 112 40 126Z" fill="#B07CC6" opacity="0.35" />
          <ellipse cx="72" cy="72" rx="17" ry="10" fill="#fff" opacity="0.5" transform="rotate(-22 72 72)" />
          <circle cx="128" cy="70" r="6" fill="#fff" opacity="0.5" />
          <circle cx="144" cy="96" r="4.5" fill="#fff" opacity="0.45" />
          <Face cx={100} cy={102} gap={17} cheek="#EE93A8" />
          {/* tiny star hair-clip */}
          <path d="M132 52l3 6.2 6.8.9-5 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-5-4.7 6.8-.9z" fill="#F6C453" />
        </g>
      );
    case 'owl':
      return (
        <g>
          {/* ear tufts */}
          <path d="M52 66 L40 26 Q70 36 80 54Z" fill="#8A6B45" />
          <path d="M148 66 L160 26 Q130 36 120 54Z" fill="#8A6B45" />
          <ellipse cx="100" cy="112" rx="62" ry="66" fill="#A8825C" />
          <ellipse cx="100" cy="138" rx="38" ry="36" fill="#E8D5B5" />
          <path d="M78 128 Q88 136 98 128 M102 128 Q112 136 122 128 M82 146 Q92 154 102 146 M104 146 Q112 152 120 146"
            fill="none" stroke="#C9A877" strokeWidth="4" strokeLinecap="round" />
          {/* big eyes */}
          <circle cx="76" cy="94" r="21" fill="#FFF6E3" />
          <circle cx="124" cy="94" r="21" fill="#FFF6E3" />
          <circle cx="76" cy="96" r="10" fill="#3B2A15" />
          <circle cx="124" cy="96" r="10" fill="#3B2A15" />
          <circle cx="79.5" cy="92" r="3.4" fill="#fff" />
          <circle cx="127.5" cy="92" r="3.4" fill="#fff" />
          {/* beak */}
          <path d="M90 112 Q100 106 110 112 Q104 124 100 126 Q96 124 90 112Z" fill="#F2A65A" />
          <ellipse cx="56" cy="116" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.8" />
          <ellipse cx="144" cy="116" rx="10" ry="6.5" fill="#F2A9B8" opacity="0.8" />
          {/* scarf */}
          <path d="M58 158 Q100 176 142 158 L142 172 Q100 190 58 172Z" fill="#67D7E8" />
          <rect x="122" y="166" width="16" height="26" rx="7" fill="#4FB6CC" />
        </g>
      );
    case 'bunny':
      return (
        <g>
          {/* ears */}
          <ellipse cx="70" cy="44" rx="17" ry="42" fill="#EDE9FB" transform="rotate(-12 70 44)" />
          <ellipse cx="130" cy="44" rx="17" ry="42" fill="#EDE9FB" transform="rotate(14 130 44)" />
          <ellipse cx="70" cy="48" rx="8.5" ry="30" fill="#F2A9B8" transform="rotate(-12 70 48)" />
          <ellipse cx="130" cy="48" rx="8.5" ry="30" fill="#F2A9B8" transform="rotate(14 130 48)" />
          <circle cx="100" cy="122" r="58" fill="#F7F3FF" />
          <ellipse cx="72" cy="88" rx="16" ry="9" fill="#fff" opacity="0.7" transform="rotate(-22 72 88)" />
          <circle cx="80" cy="116" r="6" fill="#3B1530" />
          <circle cx="120" cy="116" r="6" fill="#3B1530" />
          <circle cx="82" cy="113.5" r="2" fill="#fff" />
          <circle cx="122" cy="113.5" r="2" fill="#fff" />
          <path d="M93 130 Q100 125 107 130 Q105 138 100 138 Q95 138 93 130Z" fill="#EE93A8" />
          <path d="M100 138 Q100 145 92 145 M100 138 Q100 145 108 145" fill="none" stroke="#3B1530" strokeWidth="3.4" strokeLinecap="round" />
          {/* buck teeth */}
          <rect x="93" y="146" width="14" height="13" rx="4" fill="#fff" stroke="#D9D2F2" strokeWidth="2" />
          <path d="M100 147 L100 158" stroke="#D9D2F2" strokeWidth="2" />
          <ellipse cx="62" cy="134" rx="11" ry="7" fill="#F2A9B8" opacity="0.85" />
          <ellipse cx="138" cy="134" rx="11" ry="7" fill="#F2A9B8" opacity="0.85" />
          {/* star clip on ear */}
          <path d="M146 66l3 6.2 6.8.9-5 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-5-4.7 6.8-.9z" fill="#F6C453" />
        </g>
      );
    case 'astronaut':
    default:
      return (
        <g>
          <circle cx="100" cy="104" r="72" fill="#EDE9FB" />
          <circle cx="100" cy="104" r="56" fill="#241447" />
          <circle cx="100" cy="110" r="40" fill="#F7C39A" />
          <path d="M60 102 Q66 68 100 68 Q134 68 140 102 Q122 84 100 87 Q78 84 60 102Z" fill="#5B3A8E" />
          <Face cx={100} cy={114} gap={15} />
          <ellipse cx="70" cy="66" rx="18" ry="9" fill="#fff" opacity="0.4" transform="rotate(-24 70 66)" />
          <rect x="162" y="88" width="16" height="34" rx="8" fill="#F5C542" />
          <Sparkles points={[[36, 48, 6], [168, 150, 5]]} />
        </g>
      );
  }
}

export function AvatarArt({ id = 'astronaut', size = 96, className, style }) {
  const gid = uid();
  const [from, to] = AVATAR_BG[id] || AVATAR_BG.astronaut;
  return (
    <Svg size={size} className={className} style={style}>
      <defs>
        <radialGradient id={`${gid}-bg`} cx="0.35" cy="0.28" r="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </radialGradient>
        <clipPath id={`${gid}-clip`}><circle cx="100" cy="100" r="98" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="98" fill={`url(#${gid}-bg)`} />
      <g clipPath={`url(#${gid}-clip)`}>
        <circle cx="34" cy="40" r="2.6" fill="#fff" opacity="0.8" />
        <circle cx="166" cy="30" r="2.2" fill="#fff" opacity="0.7" />
        <circle cx="178" cy="88" r="2.6" fill="#fff" opacity="0.6" />
        <circle cx="24" cy="150" r="2.2" fill="#fff" opacity="0.6" />
        <circle cx="150" cy="176" r="2.6" fill="#F6C453" opacity="0.8" />
        <AvatarFace id={id} />
      </g>
      <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" />
    </Svg>
  );
}

export default Astronaut;
