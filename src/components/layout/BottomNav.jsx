import React from 'react';
import { Home, Map, Compass, Gem, Trophy, Sparkles, Award, User, Gamepad2, LayoutGrid } from 'lucide-react';

const PRIMARY_ITEMS = [
  { id: 'arcade', label: 'Arcade', icon: LayoutGrid, color: 'text-fuchsia-600', activeBg: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white' },
  { id: 'play', label: 'PLAY', icon: Gamepad2, color: 'text-orange-500', activeBg: 'bg-gradient-to-br from-orange-400 to-rose-500 text-white' },
  { id: 'dashboard', label: 'Home', icon: Home, color: 'text-blue-600', activeBg: 'bg-blue-500 text-white' },
  { id: 'missions', label: 'Quests', icon: Compass, color: 'text-teal-600', activeBg: 'bg-teal-500 text-white' },
  { id: 'treasures', label: 'Vault', icon: Gem, color: 'text-rose-500', activeBg: 'bg-rose-500 text-white' },
];

const SIDEBAR_ITEMS = [
  { id: 'arcade', label: '100 Games Arcade', icon: LayoutGrid, color: 'text-fuchsia-600', activeBg: 'bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white' },
  { id: 'play', label: 'City Treasure Run', icon: Gamepad2, color: 'text-orange-500', activeBg: 'bg-gradient-to-r from-orange-400 to-rose-500 text-white' },
  { id: 'dashboard', label: 'Home', icon: Home, color: 'text-blue-600', activeBg: 'bg-blue-500 text-white' },
  { id: 'map', label: 'City Map', icon: Map, color: 'text-teal-600', activeBg: 'bg-teal-500 text-white' },
  { id: 'missions', label: 'Quests', icon: Compass, color: 'text-blue-500', activeBg: 'bg-blue-600 text-white' },
  { id: 'mystery', label: 'Mystery Arena', icon: Sparkles, color: 'text-purple-600', activeBg: 'bg-purple-600 text-white' },
  { id: 'treasures', label: 'Vault', icon: Gem, color: 'text-rose-500', activeBg: 'bg-rose-500 text-white' },
  { id: 'leaderboard', label: 'Ranks', icon: Trophy, color: 'text-amber-500', activeBg: 'bg-amber-400 text-slate-900' },
  { id: 'achievements', label: 'Badges', icon: Award, color: 'text-indigo-600', activeBg: 'bg-indigo-500 text-white' },
  { id: 'profile', label: 'Profile', icon: User, color: 'text-sky-600', activeBg: 'bg-sky-500 text-white' },
];

export function SideNav({ activeTab, onNavigate }) {
  return (
    <aside className="hidden lg:flex flex-col w-60 flex-shrink-0 gap-2 sticky top-20 self-start">
      <div className="game-card p-3 flex flex-col gap-1.5">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-display font-bold text-sm transition-all ${
                active
                  ? `${item.activeBg} shadow-md scale-[1.02]`
                  : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? '' : item.color}`} />
              <span>{item.label}</span>
              {item.id === 'arcade' && !active && (
                <span className="ml-auto text-[10px] font-extrabold bg-fuchsia-100 text-fuchsia-700 px-2 py-0.5 rounded-full">
                  100
                </span>
              )}
              {item.id === 'play' && !active && (
                <span className="ml-auto text-[10px] font-extrabold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                  LIVE
                </span>
              )}
              {item.id === 'mystery' && !active && (
                <span className="ml-auto text-[10px] font-extrabold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                  NEW
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-purple-600 to-rose-500 p-4 text-white shadow-card">
        <div className="font-display font-bold text-sm">Controls ⌨️</div>
        <p className="text-xs text-white/90 font-semibold mt-1 leading-relaxed">
          Move with <b>WASD / Arrow Keys</b>, press <b>SPACE</b> to Dash past bots & scooters, and grab <b>🔑 Keys</b> to unlock chests!
        </p>
      </div>
    </aside>
  );
}

export function BottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t-2 border-sky-100 shadow-[0_-8px_24px_-8px_rgba(37,99,235,0.18)] pb-safe">
      <div className="grid grid-cols-5 px-1 pt-1.5 pb-1">
        {PRIMARY_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const isPlay = item.id === 'play';
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 py-1 group"
            >
              <div
                className={`${isPlay ? 'w-12 h-9 -mt-2 shadow-lg ring-2 ring-white bg-gradient-to-br from-orange-400 to-rose-500 text-white' : 'w-11 h-8'} rounded-2xl flex items-center justify-center transition-all ${
                  active && !isPlay ? `${item.activeBg} shadow-md -translate-y-0.5` : isPlay ? (active ? 'scale-110' : '') : `${item.color} group-hover:bg-slate-100`
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-extrabold ${active || isPlay ? 'text-slate-900' : 'text-slate-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
