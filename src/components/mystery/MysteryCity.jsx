import React, { useState } from 'react';
import { Sparkles, Shuffle, MapPin, ShieldCheck, CheckCircle2, Play, Gift } from 'lucide-react';
import { MysteryCityBanner } from '../common/GameArtwork.jsx';
import ProgressBar from '../common/ProgressBar.jsx';
import { MYSTERY_CLUE_TEMPLATES } from '../../data/seedData.js';

export default function MysteryCity({
  cities,
  selectedCityId,
  onSelectCity,
  puzzles,
  treasures,
  player,
  onLaunchMysteryChallenge,
}) {
  const city = cities.find((c) => c.id === selectedCityId) || cities[0];
  const [seed, setSeed] = useState(1);

  const generateMysteryQuests = () => {
    const spots = city.safeSpots || [];
    const pool = [...puzzles];
    return spots.slice(0, 4).map((spot, idx) => {
      const pIdx = (idx * 3 + seed * 2 + city.name.length) % pool.length;
      const tIdx = (idx + seed + city.name.length) % treasures.length;
      const cIdx = (idx + seed) % MYSTERY_CLUE_TEMPLATES.length;
      const puzzle = pool[pIdx];
      const treasure = treasures[tIdx];
      return {
        id: `myst-${city.id}-${seed}-${idx}`,
        spot,
        puzzle,
        treasure,
        clue: MYSTERY_CLUE_TEMPLATES[cIdx].replace('{spot}', spot.name),
        bonusXp: 90 + idx * 30,
        bonusCoins: 75 + idx * 25,
      };
    });
  };

  const quests = generateMysteryQuests();
  const cityVisited = (player?.visitedCities || []).includes(city.id);
  const progressCount = Math.min(4, (player?.mysteryCompleted || 0) % 5);

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Hero Banner */}
      <div className="game-card overflow-hidden border-purple-200">
        <div className="relative">
          <MysteryCityBanner className="w-full h-44 sm:h-52" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent flex flex-col justify-end p-5 text-white">
            <div className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[11px] font-extrabold px-3 py-1 rounded-full w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5" /> MYSTERY CITY MODE • DEMO NO-GPS
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight">
              Secret Hunts in {city.name}
            </h1>
            <p className="text-sky-100 text-xs sm:text-sm font-bold mt-0.5">
              Randomly generated clues at verified safe public parks, squares & waterfronts!
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-50 via-white to-sky-50 space-y-4">
          {/* City Picker */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {cities.map((c) => {
                const active = c.id === city.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectCity(c.id);
                      setSeed((s) => s + 1);
                    }}
                    className={`px-4 py-2 rounded-2xl font-display font-bold text-xs transition ${
                      active
                        ? `bg-gradient-to-r ${c.gradient} text-white shadow-md`
                        : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-purple-300'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setSeed((s) => s + 1)}
              className="btn-purple text-xs py-2.5 px-4"
            >
              <Shuffle className="w-4 h-4" /> Generate New Hunts
            </button>
          </div>

          {/* City Exploration Progress */}
          <div className="bg-white rounded-2xl p-3.5 border-2 border-purple-100">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
              <span className="text-purple-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {city.name} Exploration Progress {cityVisited ? '(Unlocked)' : '(New City!)'}
              </span>
              <span className="text-slate-600">
                Total Mystery Hunts Solved: {player?.mysteryCompleted || 0}
              </span>
            </div>
            <ProgressBar
              value={progressCount}
              max={4}
              gradient="from-purple-500 via-fuchsia-500 to-orange-400"
            />
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="flex items-center gap-2.5 bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-4 py-3 text-emerald-800 text-xs font-bold">
        <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
        Every Mystery Spot is a publicly accessible park, fountain, or plaza. Complete them virtually from anywhere using Demo Mode — no GPS required!
      </div>

      {/* Generated Mystery Missions */}
      <div className="grid sm:grid-cols-2 gap-4">
        {quests.map((q, i) => (
          <div key={q.id} className="game-card-interactive p-5 flex flex-col justify-between border-purple-100">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-[11px] font-extrabold px-3 py-1 rounded-full">
                  ❓ Mystery #{i + 1}
                </span>
                <span className="text-[11px] font-extrabold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  {q.spot.type}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
                {q.spot.name}
              </h3>

              <div className="bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl p-3 mt-2.5 text-xs font-bold text-amber-900 leading-relaxed">
                “{q.clue}”
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full">
                  <Gift className="w-3.5 h-3.5" /> Bonus +{q.bonusXp} XP & +{q.bonusCoins}¢
                </span>
                <span className="inline-flex items-center gap-1 bg-sky-50 text-blue-700 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {q.puzzle.difficulty} Challenge
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                onClick={() => onLaunchMysteryChallenge(q, city.id, 'puzzle')}
                className="btn-purple text-xs py-3 px-3"
              >
                📜 Solve Clue
              </button>
              <button
                onClick={() => onLaunchMysteryChallenge(q, city.id, 'action')}
                className="btn-orange text-xs py-3 px-3"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Action Hunt
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
