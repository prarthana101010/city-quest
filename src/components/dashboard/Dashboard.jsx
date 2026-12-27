import React from 'react';
import {
  Compass,
  Sparkles,
  Trophy,
  Gem,
  CheckCircle2,
  Flame,
  ArrowRight,
  Map,
  Star,
  Award,
} from 'lucide-react';
import { AvatarBadge, CoinIcon, TreasureIllustration } from '../common/GameArtwork.jsx';
import ProgressBar from '../common/ProgressBar.jsx';
import { getLevelFromXp, RARITY_CONFIG } from '../../data/seedData.js';
import { getAchievementProgress } from '../../data/achievements.js';

export default function Dashboard({
  player,
  missions,
  treasures,
  onNavigate,
  onStartMission,
  onQuickExplore,
}) {
  const lvl = getLevelFromXp(player?.xp || 0);
  const completedSet = new Set(player?.completedMissions || []);
  const dailyMission = missions.find((m) => m.isDaily) || missions[0];
  const featuredMissions = missions.filter((m) => m.featured).slice(0, 3);
  const achievementList = getAchievementProgress(player, treasures);
  const recentUnlocked = achievementList.filter((a) => a.unlocked).slice(0, 3);
  const collectedCount = (player?.collectedTreasures || []).length;

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Vibrant Hero Welcome Card */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-purple-600 to-teal-500 p-5 sm:p-7 text-white shadow-card-hover">
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-10 -top-12 w-48 h-48 rounded-full bg-yellow-300/25 blur-xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-12 w-44 h-44 rounded-full bg-rose-400/25 blur-xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarBadge avatarId={player?.avatarId} size="lg" className="ring-4 ring-white/40" />
            <div>
              <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-0.5 rounded-full text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
                Level {lvl.level} Explorer
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold mt-1 leading-tight">
                Hey, {player?.username}!
              </h1>
              <p className="text-sky-100 text-xs sm:text-sm font-bold">
                Run with Arrow Keys / WASD, dash with Space, dodge bots &amp; collect treasure chests!
              </p>
            </div>
          </div>

          <button
            onClick={onQuickExplore}
            className="btn-yellow text-base sm:text-lg px-7 py-4 rounded-2xl w-full sm:w-auto flex-shrink-0"
          >
            <Compass className="w-6 h-6" />
            OPEN 100 GAMES
          </button>
        </div>

        {/* XP Progress Bar */}
        <div className="relative z-10 mt-5 bg-white/15 backdrop-blur-sm rounded-2xl p-3.5 border border-white/20">
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              XP Progress to Level {lvl.level + 1}
            </span>
            <span className="text-yellow-200">
              {lvl.currentXp} / {lvl.nextLevelXp} XP ({lvl.progressPct}%)
            </span>
          </div>
          <ProgressBar
            value={lvl.currentXp}
            max={lvl.nextLevelXp}
            track="bg-slate-900/25"
            gradient="from-yellow-300 via-amber-400 to-orange-400"
            height="h-4"
          />
        </div>
      </section>

      {/* Friv-Style 100 Games Arcade Promo Banner */}
      <section className="rounded-[2rem] bg-gradient-to-r from-fuchsia-600 via-purple-600 to-blue-600 p-5 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
            🎮 Friv-Style Portal
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold mt-1">
            100 Playable Games (Racing, Bikes, Cars &amp; More)!
          </h2>
          <p className="text-xs sm:text-sm font-bold text-purple-100">
            Superbikes, GT Highway, F1, Drift, Hill Stunts, Drag Races, Action, Sports, Puzzle &amp; Quizzes — all full screen!
          </p>
        </div>
        <button
          onClick={() => onNavigate('arcade')}
          className="btn-yellow text-sm px-6 py-3.5 flex-shrink-0"
        >
          Open Arcade Hub <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Colorful Stats Grid */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          onClick={() => onNavigate('treasures')}
          className="rounded-3xl bg-gradient-to-br from-amber-300 to-orange-400 p-3.5 sm:p-4 text-left text-slate-900 shadow-card hover:-translate-y-1 transition"
        >
          <div className="flex items-center justify-between">
            <CoinIcon className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="text-[10px] font-extrabold uppercase bg-white/40 px-2 py-0.5 rounded-full">Gold</span>
          </div>
          <div className="font-display text-xl sm:text-3xl font-bold mt-2">
            {(player?.coins || 0).toLocaleString()}
          </div>
          <div className="text-[11px] sm:text-xs font-extrabold opacity-80">Total Coins</div>
        </button>

        <button
          onClick={() => onNavigate('treasures')}
          className="rounded-3xl bg-gradient-to-br from-rose-400 to-pink-500 p-3.5 sm:p-4 text-left text-white shadow-card hover:-translate-y-1 transition"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/25 flex items-center justify-center">
              <Gem className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-extrabold uppercase bg-white/25 px-2 py-0.5 rounded-full">Vault</span>
          </div>
          <div className="font-display text-xl sm:text-3xl font-bold mt-2">
            {collectedCount}/{treasures.length}
          </div>
          <div className="text-[11px] sm:text-xs font-extrabold text-white/90">Treasures</div>
        </button>

        <button
          onClick={() => onNavigate('missions')}
          className="rounded-3xl bg-gradient-to-br from-teal-400 to-emerald-500 p-3.5 sm:p-4 text-left text-white shadow-card hover:-translate-y-1 transition"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/25 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-extrabold uppercase bg-white/25 px-2 py-0.5 rounded-full">Done</span>
          </div>
          <div className="font-display text-xl sm:text-3xl font-bold mt-2">
            {completedSet.size}/{missions.length}
          </div>
          <div className="text-[11px] sm:text-xs font-extrabold text-white/90">Missions</div>
        </button>
      </section>

      {/* Daily Challenge + Mystery Mode Banner */}
      <section className="grid md:grid-cols-2 gap-4">
        {dailyMission && (
          <div className="game-card p-5 bg-gradient-to-br from-yellow-50 to-orange-50 border-amber-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 bg-orange-500 text-white text-xs font-extrabold px-3 py-1 rounded-full">
                  <Flame className="w-3.5 h-3.5 fill-yellow-300" /> Daily Challenge
                </span>
                <span className="text-xs font-extrabold text-amber-700">
                  +{dailyMission.xpReward} XP • +{dailyMission.coinReward} Coins
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">{dailyMission.title}</h3>
              <p className="text-sm font-semibold text-slate-600 mt-1">{dailyMission.description}</p>
            </div>
            <button
              onClick={() => onStartMission(dailyMission)}
              className="btn-orange mt-4 w-full text-sm py-3"
            >
              {completedSet.has(dailyMission.id) ? 'Replay Daily Challenge' : 'Accept Daily Challenge'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="game-card p-5 bg-gradient-to-br from-purple-600 via-violet-600 to-fuchsia-500 text-white border-purple-400 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 bg-white/20 text-yellow-200 text-xs font-extrabold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" /> Special Mode
              </span>
              <span className="text-xs font-extrabold text-purple-100">Works Without GPS</span>
            </div>
            <h3 className="font-display text-xl font-bold">Mystery City Mode</h3>
            <p className="text-sm font-semibold text-purple-100 mt-1">
              Pick any world city for randomly generated secret hunts, hidden clues & bonus rewards!
            </p>
          </div>
          <button
            onClick={() => onNavigate('mystery')}
            className="btn-yellow mt-4 w-full text-sm py-3"
          >
            <Map className="w-4 h-4" />
            Launch Mystery Hunt
          </button>
        </div>
      </section>

      {/* Featured Missions */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Featured Missions</h2>
          <button
            onClick={() => onNavigate('missions')}
            className="text-sm font-extrabold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            See All <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredMissions.map((m) => {
            const done = completedSet.has(m.id);
            const tr = treasures.find((t) => t.id === m.treasureId);
            const rarity = RARITY_CONFIG[tr?.rarity || 'Common'];
            const diffColor =
              m.difficulty === 'Easy'
                ? 'bg-emerald-100 text-emerald-700'
                : m.difficulty === 'Medium'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-purple-100 text-purple-700';

            return (
              <div key={m.id} className="game-card-interactive p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`w-14 h-14 rounded-2xl ${rarity.bg} border-2 ${rarity.border} flex items-center justify-center`}>
                      <TreasureIllustration artId={tr?.artId || 'coin'} className="w-11 h-11" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${diffColor}`}>
                        {m.difficulty}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-3">{m.title}</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-1 line-clamp-2">{m.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs font-extrabold text-amber-600">
                    +{m.xpReward} XP • +{m.coinReward}¢
                  </div>
                  <button
                    onClick={() => onStartMission(m)}
                    className="btn-blue text-xs px-3.5 py-2 rounded-xl"
                  >
                    {done ? 'Replay' : 'Play'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Achievements + Quick Links */}
      <section className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 game-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" /> Recent Achievements
            </h2>
            <button
              onClick={() => onNavigate('achievements')}
              className="text-xs font-extrabold text-purple-600 hover:underline"
            >
              View All ({achievementList.filter((a) => a.unlocked).length}/{achievementList.length})
            </button>
          </div>
          {recentUnlocked.length > 0 ? (
            <div className="grid sm:grid-cols-3 gap-3">
              {recentUnlocked.map((ach) => (
                <div
                  key={ach.id}
                  className={`rounded-2xl bg-gradient-to-br ${ach.gradient} p-3.5 text-white shadow-sm`}
                >
                  <div className="text-2xl mb-1">🏅</div>
                  <div className="font-display font-bold text-sm leading-tight">{ach.title}</div>
                  <div className="text-[11px] font-bold text-white/90 mt-0.5">+{ach.xpBonus} XP Bonus</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-sky-50 border-2 border-dashed border-sky-200 rounded-2xl p-4 text-center">
              <p className="font-bold text-sm text-sky-800">
                Complete your first mission or puzzle to unlock shiny collector badges!
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => onNavigate('leaderboard')}
          className="game-card-interactive p-5 bg-gradient-to-br from-sky-50 to-indigo-50 border-sky-200 flex flex-col justify-between text-left"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center shadow-sm">
              <Trophy className="w-6 h-6 text-slate-900" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-3">Live Leaderboard</h3>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Compete Daily, Weekly, Global & with Friends for the top explorer crown!
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold text-blue-600">
            Check Rankings <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>
    </div>
  );
}
