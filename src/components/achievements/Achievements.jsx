import React from 'react';
import { Award, Lock, CheckCircle2 } from 'lucide-react';
import ProgressBar from '../common/ProgressBar.jsx';
import { getAchievementProgress } from '../../data/achievements.js';

const EMOJI_MAP = {
  chest: '🎁',
  brain: '🧠',
  map: '🗺️',
  trophy: '🏆',
  gem: '💎',
  crown: '👑',
  sparkles: '✨',
  coin: '🪙',
};

export default function Achievements({ player, treasures }) {
  const list = getAchievementProgress(player, treasures);
  const unlockedCount = list.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="rounded-[2rem] bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-500 p-5 sm:p-6 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Award className="w-7 h-7 text-yellow-300" /> Collectible Badges
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm font-bold mt-1">
            Unlock dazzling explorer achievements and earn extra XP bonuses along your journey!
          </p>
        </div>
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center flex-shrink-0">
          <div className="font-display text-2xl font-bold text-yellow-300">
            {unlockedCount} / {list.length}
          </div>
          <div className="text-[11px] font-extrabold">Unlocked</div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((ach) => (
          <div
            key={ach.id}
            className={`game-card p-5 border-2 transition ${
              ach.unlocked
                ? 'border-yellow-300 bg-gradient-to-br from-amber-50/70 to-white shadow-card'
                : 'border-slate-200 bg-white opacity-90'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-md ${
                  ach.unlocked ? `bg-gradient-to-br ${ach.gradient}` : 'bg-slate-200 grayscale'
                }`}
              >
                {EMOJI_MAP[ach.icon] || '🏅'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  {ach.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" /> In Progress
                    </span>
                  )}
                  <span className="text-[11px] font-extrabold text-purple-600">+{ach.xpBonus} XP</span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 mt-1">{ach.title}</h3>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{ach.description}</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-[11px] font-extrabold text-slate-500 mb-1">
                <span>Progress</span>
                <span>
                  {Math.min(ach.value, ach.target)} / {ach.target}
                </span>
              </div>
              <ProgressBar
                value={ach.value}
                max={ach.target}
                gradient={ach.unlocked ? ach.gradient : 'from-blue-400 to-purple-500'}
                height="h-2.5"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
