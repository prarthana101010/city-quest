import React, { useState } from 'react';
import { Gem, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { TreasureIllustration } from '../common/GameArtwork.jsx';
import { RARITY_CONFIG } from '../../data/seedData.js';
import ProgressBar from '../common/ProgressBar.jsx';

export default function TreasureVault({ treasures, player, onOpenTreasureChallenge }) {
  const [rarityFilter, setRarityFilter] = useState('All');
  const collectedSet = new Set(player?.collectedTreasures || []);

  const filtered = treasures.filter((t) =>
    rarityFilter === 'All' ? true : t.rarity === rarityFilter
  );

  const rarities = ['All', 'Common', 'Rare', 'Epic', 'Legendary'];

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header Banner */}
      <div className="rounded-[2rem] bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 p-5 sm:p-6 text-white shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <Gem className="w-7 h-7 text-yellow-300" /> Treasure Vault
            </h1>
            <p className="text-pink-100 text-xs sm:text-sm font-bold mt-1">
              Discover Common, Rare, Epic & Legendary artifacts across the world! Each treasure can be collected once.
            </p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center flex-shrink-0">
            <div className="font-display text-2xl font-bold text-yellow-300">
              {collectedSet.size} / {treasures.length}
            </div>
            <div className="text-[11px] font-extrabold text-white/90">Collected</div>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar
            value={collectedSet.size}
            max={treasures.length}
            track="bg-slate-900/25"
            gradient="from-yellow-300 via-amber-300 to-teal-300"
          />
        </div>
      </div>

      {/* Rarity Filters */}
      <div className="flex flex-wrap gap-2">
        {rarities.map((r) => {
          const active = rarityFilter === r;
          return (
            <button
              key={r}
              onClick={() => setRarityFilter(r)}
              className={`px-4 py-2 rounded-2xl font-display font-bold text-xs transition ${
                active
                  ? r === 'All'
                    ? 'bg-slate-900 text-white shadow-md'
                    : `bg-gradient-to-r ${RARITY_CONFIG[r].gradient} text-white shadow-md`
                  : 'bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => {
          const collected = collectedSet.has(t.id);
          const cfg = RARITY_CONFIG[t.rarity] || RARITY_CONFIG.Common;
          return (
            <div
              key={t.id}
              className={`game-card-interactive p-5 border-2 ${collected ? cfg.border : 'border-slate-200'} ${collected ? cfg.bg : 'bg-white'} flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${cfg.badge}`}>
                    {t.rarity}
                  </span>
                  {collected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-white px-2.5 py-0.5 rounded-full shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Owned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>

                <div className="flex justify-center my-4">
                  <div
                    className={`w-24 h-24 rounded-3xl flex items-center justify-center ${
                      collected ? 'bg-white shadow-md' : 'bg-slate-100'
                    }`}
                    style={collected ? { boxShadow: `0 12px 24px -8px ${cfg.glow}` } : undefined}
                  >
                    <TreasureIllustration artId={t.artId} locked={!collected} className="w-20 h-20" />
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900 text-center">{t.name}</h3>
                <p className="text-xs font-semibold text-slate-600 text-center mt-1">{t.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-amber-700">
                  +{t.xp} XP • +{t.coins}¢
                </div>
                <button
                  onClick={() => onOpenTreasureChallenge(t)}
                  className={`${collected ? 'btn-teal' : 'btn-orange'} text-xs px-3.5 py-2 rounded-xl`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {collected ? 'Inspect' : 'Unlock'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
