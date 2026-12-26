import React, { useState } from 'react';
import { Compass, CheckCircle2, Clock, MapPin, Play, Layers } from 'lucide-react';
import { TreasureIllustration } from '../common/GameArtwork.jsx';
import { RARITY_CONFIG } from '../../data/seedData.js';

export default function MissionsView({ missions, treasures, cities, player, onStartMission }) {
  const [difficulty, setDifficulty] = useState('All');
  const completedSet = new Set(player?.completedMissions || []);

  const filtered = missions.filter((m) =>
    difficulty === 'All' ? true : m.difficulty === difficulty
  );

  const tabs = [
    { id: 'All', label: 'All Quests', color: 'bg-slate-900 text-white' },
    { id: 'Easy', label: 'Easy', color: 'bg-emerald-500 text-white' },
    { id: 'Medium', label: 'Medium', color: 'bg-blue-600 text-white' },
    { id: 'Hard', label: 'Hard', color: 'bg-purple-600 text-white' },
  ];

  const getDiffStyles = (d) => {
    if (d === 'Easy') return { badge: 'bg-emerald-100 text-emerald-700', bar: 'from-emerald-400 to-teal-500', btn: 'btn-teal' };
    if (d === 'Medium') return { badge: 'bg-blue-100 text-blue-700', bar: 'from-sky-400 to-blue-600', btn: 'btn-blue' };
    return { badge: 'bg-purple-100 text-purple-700', bar: 'from-violet-500 to-fuchsia-500', btn: 'btn-purple' };
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Banner */}
      <div className="rounded-[2rem] bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300 p-5 sm:p-6 text-slate-900 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Compass className="w-7 h-7" /> Adventure Missions
          </h1>
          <p className="text-sm font-bold text-slate-800/80 mt-1">
            Every mission is a real playable street arena! Easy, Medium, or Hard — more chests, keys, patrol bots &amp; scooters!
          </p>
        </div>
        <div className="bg-white/75 rounded-2xl px-4 py-2.5 text-center flex-shrink-0">
          <div className="font-display text-2xl font-bold text-orange-600">
            {completedSet.size}/{missions.length}
          </div>
          <div className="text-[11px] font-extrabold text-slate-600">Completed</div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = difficulty === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setDifficulty(tab.id)}
              className={`px-5 py-2.5 rounded-2xl font-display font-bold text-sm transition ${
                active ? `${tab.color} shadow-md` : 'bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-xs opacity-75">
                ({tab.id === 'All' ? missions.length : missions.filter((m) => m.difficulty === tab.id).length})
              </span>
            </button>
          );
        })}
      </div>

      {/* Missions Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((m) => {
          const done = completedSet.has(m.id);
          const tr = treasures.find((t) => t.id === m.treasureId);
          const city = cities.find((c) => c.id === m.cityId);
          const ds = getDiffStyles(m.difficulty);
          const rarity = RARITY_CONFIG[tr?.rarity || 'Common'];

          return (
            <div key={m.id} className="game-card-interactive overflow-hidden flex flex-col">
              <div className={`h-2 bg-gradient-to-r ${ds.bar}`} />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`w-14 h-14 rounded-2xl ${rarity.bg} border-2 ${rarity.border} flex items-center justify-center flex-shrink-0`}>
                      <TreasureIllustration artId={tr?.artId || 'coin'} className="w-11 h-11" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${ds.badge}`}>
                        {m.difficulty}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-[11px] font-extrabold text-slate-400">Ready</span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 mt-3">{m.title}</h3>
                  <p className="text-xs font-semibold text-slate-600 mt-1 leading-relaxed">{m.description}</p>

                  <div className="flex flex-wrap gap-2 mt-3 text-[11px] font-bold text-slate-500">
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full">
                      <Layers className="w-3 h-3 text-orange-500" /> {m.difficulty === 'Hard' ? '5 Chests • 2 Keys' : m.difficulty === 'Medium' ? '4 Chests • 1 Key' : '3 Chests • 1 Key'}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3 text-blue-500" /> {m.difficulty === 'Hard' ? '120s' : m.difficulty === 'Medium' ? '105s' : '95s'}
                    </span>
                    {city && (
                      <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full">
                        <MapPin className="w-3 h-3 text-rose-500" /> {city.name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-extrabold text-amber-600">
                      +{m.xpReward} XP • +{m.coinReward} Coins
                    </div>
                    {tr && (
                      <div className={`text-[10px] font-extrabold ${rarity.text}`}>
                        {tr.name} ({tr.rarity})
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onStartMission(m, 'puzzle')}
                      className={`${ds.btn} text-xs px-3 py-2.5 rounded-xl`}
                    >
                      🧩 {done ? 'Replay Quiz' : 'Solve Riddle'}
                    </button>
                    <button
                      onClick={() => onStartMission(m, 'action')}
                      className="btn-orange text-xs px-3 py-2.5 rounded-xl"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Action Run
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
