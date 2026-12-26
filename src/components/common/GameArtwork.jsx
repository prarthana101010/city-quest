import React from 'react';
import { getAvatarById } from '../../data/avatars.js';

export function CityQuestLogo({ size = 'md', light = false }) {
  const sizes = {
    sm: { icon: 'w-9 h-9', text: 'text-xl', sub: 'text-[9px]' },
    md: { icon: 'w-11 h-11', text: 'text-2xl', sub: 'text-[10px]' },
    lg: { icon: 'w-14 h-14', text: 'text-4xl sm:text-5xl', sub: 'text-xs' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${s.icon} relative flex-shrink-0 drop-shadow-md`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <defs>
            <linearGradient id="cqLogoBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="55%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
            <linearGradient id="cqLogoGold" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="18" fill="url(#cqLogoBg)" />
          <path d="M32 10c-9.9 0-18 7.8-18 17.5 0 11.4 14 23.6 16.6 25.8a2.2 2.2 0 0 0 2.8 0C36 51.1 50 38.9 50 27.5 50 17.8 41.9 10 32 10z" fill="#FF6B6B" stroke="#FFFFFF" strokeWidth="2.8" />
          <circle cx="32" cy="27" r="10.5" fill="#FFFBF2" />
          <polygon points="32,18 35.5,27 32,36 28.5,27" fill="#2563EB" />
          <polygon points="32,18 35.5,27 32,27" fill="#F97316" />
          <circle cx="32" cy="27" r="2.8" fill="url(#cqLogoGold)" />
        </svg>
      </div>
      <div className="leading-none">
        <div className={`font-display font-bold tracking-tight ${s.text} ${light ? 'text-white' : 'text-slate-900'}`}>
          <span className={light ? 'text-yellow-300' : 'text-blue-600'}>CITY</span>{' '}
          <span className={light ? 'text-white' : 'text-orange-500'}>QUEST</span>
        </div>
        <div className={`${s.sub} font-extrabold tracking-[0.18em] uppercase ${light ? 'text-sky-100' : 'text-purple-600'} mt-0.5`}>
          Explore • Discover • Conquer
        </div>
      </div>
    </div>
  );
}

export function HeroTreasureChest({ className = 'w-64 h-64', open = true }) {
  return (
    <svg viewBox="0 0 320 280" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="chestAura" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hcWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
        <linearGradient id="hcLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <linearGradient id="hcGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="42%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="hcGemBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="hcGemTeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#99F6E4" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="hcGemCoral" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="hcGemPurple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* Bright aura glow */}
      <circle cx="160" cy="136" r="126" fill="url(#chestAura)" />

      {/* Ground shadow */}
      <ellipse cx="160" cy="242" rx="112" ry="18" fill="#1E3A8A" opacity="0.16" />

      {/* Sunburst rays when open */}
      {open && (
        <g opacity="0.5">
          <polygon points="160,136 86,20 120,10" fill="#FEF08A" />
          <polygon points="160,136 164,4 198,12" fill="#FDE047" />
          <polygon points="160,136 238,24 268,48" fill="#FEF08A" />
          <polygon points="160,136 42,68 62,42" fill="#7DD3FC" />
        </g>
      )}

      {/* Open lid behind treasure */}
      {open ? (
        <g>
          <path d="M52 126 C52 72, 92 48, 160 48 C228 48, 268 72, 268 126 L262 142 L58 142 Z" fill="url(#hcLid)" stroke="#7C2D12" strokeWidth="6" strokeLinejoin="round" />
          <path d="M62 122 C62 82, 96 64, 160 64 C224 64, 258 82, 258 122 Z" fill="#451A03" />
          <rect x="86" y="52" width="22" height="82" rx="6" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
          <rect x="212" y="52" width="22" height="82" rx="6" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
          {/* Rim */}
          <rect x="46" y="122" width="228" height="20" rx="10" fill="url(#hcGold)" stroke="#92400E" strokeWidth="5" />
        </g>
      ) : null}

      {/* Overflowing treasure pile */}
      {open && (
        <g>
          {/* Back coins */}
          <circle cx="110" cy="126" r="18" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3.5" />
          <circle cx="140" cy="116" r="20" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3.5" />
          <circle cx="176" cy="114" r="21" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3.5" />
          <circle cx="208" cy="124" r="18" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3.5" />
          {/* Gems */}
          <polygon points="122,94 140,112 122,134 104,112" fill="url(#hcGemTeal)" stroke="#0F766E" strokeWidth="3.5" />
          <polygon points="196,86 218,108 196,132 174,108" fill="url(#hcGemCoral)" stroke="#9F1239" strokeWidth="3.5" />
          <polygon points="158,72 180,98 158,126 136,98" fill="url(#hcGemBlue)" stroke="#1E40AF" strokeWidth="3.5" />
          <polygon points="158,78 172,98 158,108 144,98" fill="#E0F2FE" opacity="0.65" />
          <polygon points="88,118 102,134 88,148 74,134" fill="url(#hcGemPurple)" stroke="#5B21B6" strokeWidth="3" />
          {/* Front coins */}
          <circle cx="96" cy="138" r="14" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3" />
          <circle cx="128" cy="136" r="15" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3" />
          <circle cx="164" cy="134" r="16" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3" />
          <circle cx="196" cy="136" r="15" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3" />
          <circle cx="226" cy="139" r="13" fill="url(#hcGold)" stroke="#92400E" strokeWidth="3" />
        </g>
      )}

      {/* Chest base */}
      <rect x="48" y="138" width="224" height="102" rx="20" fill="url(#hcWood)" stroke="#7C2D12" strokeWidth="6" />
      {/* Wood plank lines */}
      <line x1="56" y1="172" x2="264" y2="172" stroke="#7C2D12" strokeWidth="3" opacity="0.45" />
      <line x1="56" y1="206" x2="264" y2="206" stroke="#7C2D12" strokeWidth="3" opacity="0.45" />

      {/* Gold vertical straps */}
      <rect x="82" y="138" width="24" height="102" rx="5" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
      <rect x="214" y="138" width="24" height="102" rx="5" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
      {/* Rivets */}
      <circle cx="94" cy="158" r="3" fill="#92400E" />
      <circle cx="94" cy="220" r="3" fill="#92400E" />
      <circle cx="226" cy="158" r="3" fill="#92400E" />
      <circle cx="226" cy="220" r="3" fill="#92400E" />

      {/* Top rim of base */}
      <rect x="42" y="132" width="236" height="22" rx="10" fill="url(#hcGold)" stroke="#92400E" strokeWidth="5" />

      {/* Closed lid option */}
      {!open && (
        <g>
          <path d="M46 134 C46 82, 92 60, 160 60 C228 60, 274 82, 274 134 Z" fill="url(#hcLid)" stroke="#7C2D12" strokeWidth="6" />
          <rect x="82" y="64" width="24" height="72" rx="5" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
          <rect x="214" y="64" width="24" height="72" rx="5" fill="url(#hcGold)" stroke="#92400E" strokeWidth="4" />
        </g>
      )}

      {/* Center Lock Emblem */}
      <rect x="134" y="124" width="52" height="54" rx="14" fill="url(#hcGold)" stroke="#92400E" strokeWidth="5" />
      <circle cx="160" cy="147" r="7.5" fill="#451A03" />
      <path d="M155 151 L165 151 L168 166 L152 166 Z" fill="#451A03" />

      {/* Floating sparkles */}
      <path d="M62 66l6 15 15 6-15 6-6 15-6-15-15-6 15-6z" fill="#FACC15" />
      <path d="M262 64l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#2DD4BF" />
      <circle cx="272" cy="126" r="6" fill="#FF6B6B" />
      <circle cx="38" cy="134" r="5" fill="#7C3AED" />
    </svg>
  );
}

export function MysteryCityBanner({ className = 'w-full h-44' }) {
  return (
    <svg viewBox="0 0 640 260" className={className} preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <linearGradient id="mcSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="48%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
        <linearGradient id="mcGrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="640" height="260" fill="url(#mcSky)" />
      {/* Sun */}
      <circle cx="535" cy="64" r="42" fill="#FEF08A" opacity="0.95" />
      <circle cx="535" cy="64" r="58" fill="#FDE047" opacity="0.28" />
      {/* Clouds */}
      <g fill="#FFFFFF" opacity="0.88">
        <ellipse cx="110" cy="64" rx="46" ry="18" />
        <circle cx="88" cy="54" r="20" />
        <circle cx="122" cy="50" r="24" />
        <ellipse cx="365" cy="52" rx="40" ry="15" />
        <circle cx="348" cy="44" r="16" />
        <circle cx="378" cy="41" r="19" />
      </g>
      {/* Rolling distant hills */}
      <path d="M0 175 Q140 110 310 160 T640 150 L640 260 L0 260 Z" fill="#6366F1" opacity="0.45" />
      {/* City buildings silhouette + colorful blocks */}
      <g>
        <rect x="46" y="128" width="54" height="90" rx="8" fill="#F97316" />
        <rect x="58" y="142" width="12" height="14" rx="3" fill="#FEF08A" />
        <rect x="78" y="142" width="12" height="14" rx="3" fill="#FEF08A" />
        <rect x="58" y="166" width="12" height="14" rx="3" fill="#FED7AA" />
        <rect x="78" y="166" width="12" height="14" rx="3" fill="#FEF08A" />

        <rect x="116" y="92" width="66" height="130" rx="8" fill="#2563EB" />
        <polygon points="116,92 149,54 182,92" fill="#FACC15" />
        <circle cx="149" cy="120" r="16" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
        <line x1="149" y1="120" x2="149" y2="109" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round" />
        <line x1="149" y1="120" x2="157" y2="123" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />

        <rect x="200" y="138" width="58" height="86" rx="8" fill="#FF6B6B" />
        <rect x="212" y="152" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.9" />
        <rect x="232" y="152" width="14" height="14" rx="3" fill="#FEF08A" />

        <rect x="380" y="122" width="62" height="98" rx="8" fill="#8B5CF6" />
        <rect x="394" y="136" width="12" height="16" rx="3" fill="#FDE047" />
        <rect x="416" y="136" width="12" height="16" rx="3" fill="#DDD6FE" />

        <rect x="458" y="102" width="70" height="120" rx="10" fill="#0EA5E9" />
        <rect x="472" y="118" width="16" height="14" rx="3" fill="#E0F2FE" />
        <rect x="498" y="118" width="16" height="14" rx="3" fill="#FEF08A" />
        <rect x="472" y="144" width="16" height="14" rx="3" fill="#FEF08A" />
        <rect x="498" y="144" width="16" height="14" rx="3" fill="#E0F2FE" />

        <rect x="546" y="134" width="52" height="88" rx="8" fill="#FB923C" />
        <rect x="558" y="150" width="12" height="14" rx="3" fill="#FEF08A" />
        <rect x="578" y="150" width="12" height="14" rx="3" fill="#FFFFFF" />
      </g>
      {/* Foreground Park Meadow */}
      <path d="M0 198 Q180 174 340 202 T640 190 L640 260 L0 260 Z" fill="url(#mcGrass)" />
      {/* Winding turquoise river */}
      <path d="M238 260 C270 226, 330 228, 360 194 L402 194 C382 232, 326 238, 304 260 Z" fill="#38BDF8" opacity="0.92" />
      {/* Floating Map Pins */}
      <g transform="translate(278, 92)">
        <path d="M24 0C10.7 0 0 10.4 0 23.2 0 38.5 18.8 54.6 22.1 57.3a3 3 0 0 0 3.8 0C29.2 54.6 48 38.5 48 23.2 48 10.4 37.3 0 24 0z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
        <text x="24" y="32" textAnchor="middle" fontSize="24" fontWeight="900" fill="#7C2D12">?</text>
      </g>
      {/* Trees */}
      <circle cx="96" cy="212" r="18" fill="#10B981" />
      <circle cx="520" cy="214" r="20" fill="#2DD4BF" />
      <circle cx="556" cy="222" r="15" fill="#10B981" />
      {/* Sparkles */}
      <path d="M214 66l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FEF08A" />
      <path d="M438 74l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#99F6E4" />
    </svg>
  );
}

export function TreasureIllustration({ artId = 'coin', locked = false, className = 'w-16 h-16' }) {
  const filterClass = locked ? 'grayscale opacity-45 brightness-75' : '';
  const items = {
    coin: (
      <>
        <circle cx="40" cy="40" r="28" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
        <circle cx="40" cy="40" r="20" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" />
        <polygon points="40,25 44,35 55,36 47,43 49,53 40,48 31,53 33,43 25,36 36,35" fill="#F97316" />
      </>
    ),
    compass: (
      <>
        <circle cx="40" cy="42" r="26" fill="#2DD4BF" stroke="#0F766E" strokeWidth="4" />
        <circle cx="40" cy="14" r="6" fill="none" stroke="#D97706" strokeWidth="4" />
        <circle cx="40" cy="42" r="19" fill="#FFFBF2" />
        <polygon points="40,26 46,42 40,58 34,42" fill="#2563EB" />
        <polygon points="40,26 46,42 40,42" fill="#FF6B6B" />
        <circle cx="40" cy="42" r="3.5" fill="#FACC15" />
      </>
    ),
    stamp: (
      <>
        <rect x="14" y="16" width="52" height="48" rx="6" fill="#FFFBF2" stroke="#10B981" strokeWidth="4" strokeDasharray="6 3" />
        <rect x="21" y="23" width="38" height="34" rx="4" fill="#34D399" />
        <path d="M24 50 L36 34 L45 45 L51 39 L56 50 Z" fill="#065F46" />
        <circle cx="49" cy="31" r="4.5" fill="#FEF08A" />
      </>
    ),
    crane: (
      <>
        <polygon points="12,42 40,22 68,36 40,56" fill="#F9A8D4" stroke="#DB2777" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="28,36 40,12 52,36" fill="#FDE047" stroke="#D97706" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="52,36 68,18 62,38" fill="#FB7185" stroke="#BE123C" strokeWidth="3" strokeLinejoin="round" />
      </>
    ),
    key: (
      <>
        <circle cx="28" cy="32" r="15" fill="#38BDF8" stroke="#1D4ED8" strokeWidth="4" />
        <circle cx="28" cy="32" r="6" fill="#FFFBF2" />
        <rect x="38" y="29" width="30" height="8" rx="3" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
        <rect x="52" y="37" width="6" height="11" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        <rect x="61" y="37" width="6" height="14" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
      </>
    ),
    spyglass: (
      <>
        <g transform="rotate(-32 40 40)">
          <rect x="12" y="30" width="22" height="20" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" />
          <rect x="32" y="32" width="20" height="16" rx="3" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3.5" />
          <rect x="50" y="34" width="18" height="12" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="3" />
          <ellipse cx="14" cy="40" rx="4" ry="9" fill="#7DD3FC" stroke="#1D4ED8" strokeWidth="2.5" />
        </g>
      </>
    ),
    gear: (
      <>
        <circle cx="40" cy="40" r="22" fill="#FB7185" stroke="#9F1239" strokeWidth="4" strokeDasharray="10 5" />
        <circle cx="40" cy="40" r="15" fill="#FF6B6B" stroke="#9F1239" strokeWidth="3" />
        <circle cx="40" cy="40" r="7" fill="#FEF08A" stroke="#B45309" strokeWidth="3" />
      </>
    ),
    lantern: (
      <>
        <line x1="40" y1="8" x2="40" y2="18" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        <rect x="26" y="18" width="28" height="8" rx="4" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
        <rect x="22" y="26" width="36" height="32" rx="14" fill="#FDE047" stroke="#EA580C" strokeWidth="3.5" />
        <rect x="28" y="58" width="24" height="8" rx="4" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
        <ellipse cx="40" cy="42" rx="8" ry="11" fill="#FFFFFF" opacity="0.7" />
      </>
    ),
    scroll: (
      <>
        <rect x="20" y="18" width="40" height="44" rx="6" fill="#DDD6FE" stroke="#6D28D9" strokeWidth="4" />
        <rect x="14" y="14" width="52" height="10" rx="5" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="3" />
        <rect x="14" y="56" width="52" height="10" rx="5" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="3" />
        <line x1="28" y1="34" x2="52" y2="34" stroke="#6D28D9" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="28" y1="44" x2="46" y2="44" stroke="#6D28D9" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    goblet: (
      <>
        <path d="M20 18 H60 V32 C60 46 49 52 40 52 C31 52 20 46 20 32 Z" fill="#FF6B6B" stroke="#9F1239" strokeWidth="4" />
        <rect x="36" y="52" width="8" height="12" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
        <rect x="26" y="62" width="28" height="7" rx="3.5" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
        <circle cx="34" cy="30" r="4" fill="#FEF08A" />
      </>
    ),
    astrolabe: (
      <>
        <circle cx="40" cy="40" r="26" fill="none" stroke="#8B5CF6" strokeWidth="5" />
        <circle cx="40" cy="40" r="16" fill="#EDE9FE" stroke="#5B21B6" strokeWidth="3.5" />
        <line x1="18" y1="60" x2="62" y2="20" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="40" cy="40" r="5" fill="#F97316" />
      </>
    ),
    gem: (
      <>
        <polygon points="40,10 64,28 54,64 26,64 16,28" fill="#A855F7" stroke="#581C87" strokeWidth="4" strokeLinejoin="round" />
        <polygon points="40,10 52,28 40,64 28,28" fill="#F472B6" opacity="0.85" />
        <polygon points="40,10 28,28 16,28" fill="#E0F2FE" opacity="0.7" />
      </>
    ),
    crown: (
      <>
        <path d="M12 56 L16 24 L30 38 L40 16 L50 38 L64 24 L68 56 Z" fill="#FACC15" stroke="#B45309" strokeWidth="4" strokeLinejoin="round" />
        <rect x="14" y="54" width="52" height="10" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" />
        <circle cx="40" cy="46" r="5" fill="#FF6B6B" />
        <circle cx="24" cy="47" r="3.5" fill="#38BDF8" />
        <circle cx="56" cy="47" r="3.5" fill="#2DD4BF" />
      </>
    ),
    phoenix: (
      <>
        <circle cx="40" cy="40" r="28" fill="#FEF08A" stroke="#EA580C" strokeWidth="4" />
        <path d="M40 16 C48 28, 60 30, 58 46 C50 40, 46 50, 40 62 C34 50, 30 40, 22 46 C20 30, 32 28, 40 16 Z" fill="#F97316" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="40" cy="39" r="6" fill="#FDE047" />
      </>
    ),
    clocktower: (
      <>
        <rect x="26" y="24" width="28" height="46" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3.5" />
        <polygon points="22,24 40,6 58,24" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="40" cy="42" r="10" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
        <line x1="40" y1="42" x2="40" y2="35" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="40" y1="42" x2="46" y2="44" stroke="#FF6B6B" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    sextant: (
      <>
        <path d="M22 60 A36 36 0 0 1 64 56 L40 16 Z" fill="#FACC15" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="40" cy="16" r="5" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="2.5" />
        <line x1="40" y1="16" x2="46" y2="58" stroke="#7C2D12" strokeWidth="3.5" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 80 80" className={`${className} ${filterClass}`} fill="none">
      {items[artId] || items.coin}
    </svg>
  );
}

export function AvatarBadge({ avatarId, size = 'md', className = '' }) {
  const av = getAvatarById(avatarId);
  const sizes = {
    xs: 'w-8 h-8 text-base border-2',
    sm: 'w-10 h-10 text-xl border-2',
    md: 'w-12 h-12 text-2xl border-[3px]',
    lg: 'w-16 h-16 text-3xl border-4',
    xl: 'w-24 h-24 text-5xl border-4',
  };
  return (
    <div
      className={`rounded-full bg-gradient-to-br ${av.bg} ${av.ring} ${sizes[size] || sizes.md} flex items-center justify-center shadow-md select-none flex-shrink-0 ${className}`}
      title={av.name}
    >
      <span className="leading-none drop-shadow-sm">{av.emoji}</span>
    </div>
  );
}

export function CoinIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 28 28" className={`${className} flex-shrink-0`} fill="none">
      <circle cx="14" cy="14" r="12" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="14" cy="14" r="8" fill="#FEF08A" />
      <text x="14" y="18" textAnchor="middle" fontSize="11" fontWeight="900" fill="#B45309">
        ¢
      </text>
    </svg>
  );
}
