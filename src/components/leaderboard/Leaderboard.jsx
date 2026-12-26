import React, { useEffect, useState } from 'react';
import { Trophy, Crown, Users, Calendar, Flame, Globe2 } from 'lucide-react';
import { AvatarBadge } from '../common/GameArtwork.jsx';
import { api } from '../../services/api.js';

const TABS = [
  { id: 'daily', label: 'Daily', icon: Flame },
  { id: 'weekly', label: 'Weekly', icon: Calendar },
  { id: 'global', label: 'Global', icon: Globe2 },
  { id: 'friends', label: 'Friends', icon: Users },
];

export default function Leaderboard({ player, demoPlayers }) {
  const [scope, setScope] = useState('global');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.fetchLeaderboard(scope, player, demoPlayers).then((list) => {
      if (active) {
        setPlayers(list);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [scope, player?.xp, player?.username, player?.avatarId, demoPlayers]);

  const topThree = players.slice(0, 3);
  const myEntry = players.find((p) => p.id === player?.id);

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="rounded-[2rem] bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 p-5 sm:p-6 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Trophy className="w-7 h-7 text-yellow-200" /> Explorer Leaderboard
          </h1>
          <p className="text-amber-50 text-xs sm:text-sm font-bold mt-1">
            Collect treasures & finish missions to climb to the #1 golden podium!
          </p>
        </div>
        {myEntry && (
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center flex-shrink-0">
            <div className="font-display text-2xl font-bold text-yellow-200">#{myEntry.rank}</div>
            <div className="text-[11px] font-extrabold">Your Rank</div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border-2 border-slate-100 shadow-sm">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = scope === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setScope(t.id)}
              className={`py-2.5 px-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Podium Top 3 */}
      {!loading && topThree.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-4">
          {[topThree[1], topThree[0], topThree[2]].map((entry, idx) => {
            if (!entry) return <div key={idx} />;
            const isFirst = idx === 1;
            const heights = ['h-28', 'h-36', 'h-24'];
            const gradients = [
              'from-slate-300 to-slate-400',
              'from-yellow-300 via-amber-400 to-orange-400',
              'from-orange-300 to-amber-500',
            ];
            return (
              <div key={entry.id} className="flex flex-col items-center">
                {isFirst && <Crown className="w-7 h-7 text-amber-500 fill-yellow-300 mb-1 animate-bounce" />}
                <AvatarBadge
                  avatarId={entry.avatarId}
                  size={isFirst ? 'lg' : 'md'}
                  className={entry.id === player?.id ? 'ring-4 ring-blue-500' : 'ring-4 ring-white'}
                />
                <div className="font-display font-bold text-xs sm:text-sm text-slate-900 mt-1.5 truncate max-w-full">
                  {entry.username}
                </div>
                <div className="text-[11px] font-extrabold text-purple-600">{entry.score.toLocaleString()} XP</div>
                <div
                  className={`w-full ${heights[idx]} mt-2 rounded-t-3xl bg-gradient-to-b ${gradients[idx]} flex flex-col items-center justify-center text-white shadow-md`}
                >
                  <span className="font-display text-2xl sm:text-3xl font-bold drop-shadow">#{entry.rank}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="game-card overflow-hidden">
        <div className="divide-y divide-slate-100">
          {players.map((entry) => {
            const isMe = entry.id === player?.id;
            return (
              <div
                key={entry.id}
                className={`px-4 py-3.5 flex items-center gap-3 transition ${
                  isMe ? 'bg-blue-50/90 border-l-4 border-blue-600' : 'hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-display font-bold text-sm flex-shrink-0 ${
                    entry.rank === 1
                      ? 'bg-yellow-300 text-amber-900'
                      : entry.rank === 2
                      ? 'bg-slate-200 text-slate-700'
                      : entry.rank === 3
                      ? 'bg-orange-200 text-orange-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {entry.rank}
                </div>
                <AvatarBadge avatarId={entry.avatarId} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-sm text-slate-900 truncate flex items-center gap-1.5">
                    {entry.username}
                    {isMe && (
                      <span className="text-[10px] font-extrabold bg-blue-600 text-white px-2 py-0.5 rounded-full">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-slate-400">
                    {entry.treasures} treasures • {entry.missions} quests • {entry.city}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display font-bold text-sm sm:text-base text-purple-700">
                    {entry.score.toLocaleString()} XP
                  </div>
                  <div className="text-[10px] font-extrabold uppercase text-slate-400">{scope}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
