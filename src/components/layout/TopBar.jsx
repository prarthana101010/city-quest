import React from 'react';
import { Volume2, VolumeX, ShieldCheck, Star } from 'lucide-react';
import { CityQuestLogo, AvatarBadge, CoinIcon } from '../common/GameArtwork.jsx';
import { getLevelFromXp } from '../../data/seedData.js';

export default function TopBar({ player, soundEnabled, onToggleSound, onNavigate, onOpenAdmin, backendConnected }) {
  const lvl = getLevelFromXp(player?.xp || 0);

  return (
    <header className="sticky top-0 z-40 pt-safe bg-white/85 backdrop-blur-md border-b-2 border-sky-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <button onClick={() => onNavigate('dashboard')} className="text-left focus:outline-none">
          <div className="hidden sm:block">
            <CityQuestLogo size="sm" />
          </div>
          <div className="sm:hidden flex items-center gap-2">
            <AvatarBadge avatarId={player?.avatarId} size="sm" />
            <div className="leading-tight">
              <div className="font-display font-bold text-sm text-slate-900 truncate max-w-[110px]">
                {player?.username}
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-purple-600">
                <Star className="w-3 h-3 fill-yellow-400 text-amber-500" />
                Lv.{lvl.level}
              </div>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Coins Pill */}
          <div className="flex items-center gap-1.5 bg-amber-50 border-2 border-amber-300 rounded-full pl-1.5 pr-3 py-1 shadow-sm">
            <CoinIcon className="w-5 h-5" />
            <span className="font-display font-bold text-sm text-amber-900">
              {(player?.coins || 0).toLocaleString()}
            </span>
          </div>

          {/* Level Pill (desktop) */}
          <div className="hidden md:flex items-center gap-1.5 bg-purple-50 border-2 border-purple-200 rounded-full px-3 py-1">
            <Star className="w-4 h-4 fill-yellow-400 text-amber-500" />
            <span className="font-display font-bold text-sm text-purple-700">Lv.{lvl.level}</span>
            <span className="text-xs font-extrabold text-purple-400">({player?.xp || 0} XP)</span>
          </div>

          {/* API status dot */}
          <span
            title={backendConnected ? 'Connected to Express API' : 'Offline/Local Demo Storage Active'}
            className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
              backendConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-sky-50 text-sky-700 border border-sky-200'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-emerald-500' : 'bg-sky-400'}`} />
            {backendConnected ? 'API Live' : 'Local Save'}
          </span>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            aria-label="Toggle sound effects"
            className="w-9 h-9 rounded-full bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 flex items-center justify-center text-blue-600 transition"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Admin Portal */}
          <button
            onClick={onOpenAdmin}
            aria-label="Admin Portal"
            title="Admin Dashboard"
            className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 flex items-center justify-center text-purple-600 transition"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>

          {/* Desktop Profile Avatar */}
          <button
            onClick={() => onNavigate('profile')}
            className="hidden sm:flex items-center gap-2 pl-1 pr-3 py-0.5 rounded-full bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 transition"
          >
            <AvatarBadge avatarId={player?.avatarId} size="xs" />
            <span className="font-display font-bold text-sm text-slate-800 max-w-[100px] truncate">
              {player?.username}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
