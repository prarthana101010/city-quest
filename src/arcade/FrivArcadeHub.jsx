import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Heart, Search, Shuffle, Trophy, Gamepad2, Sparkles, Maximize2, Minimize2 } from 'lucide-react';
import { ARCADE_CATEGORIES, ARCADE_GAMES } from './catalog.js';
import { enterFullscreen, exitFullscreen, isFullscreenActive } from '../utils/fullscreen.js';
import {
  FlappyGame,
  BrickBreakerGame,
  SnakeGame,
  DinoDashGame,
  SpaceBlasterGame,
} from './games/CanvasArcadeGames1.jsx';
import {
  FroggerGame,
  MeteorDodgerGame,
  WhackBotGame,
  CoinCatcherGame,
  PongGame,
  FruitSlicerGame,
  PenaltyKickGame,
  StackTowerGame,
} from './games/CanvasArcadeGames2.jsx';
import {
  Game2048,
  MemoryMatchGame,
  TicTacToeGame,
  MinesweeperGame,
  SimonGame,
  BubblePopGame,
} from './games/PuzzleArcadeGames.jsx';
import {
  RiddleMasterGame,
  CityTriviaGame,
  BrainTeaserGame,
  PatternLockGame,
  QrCipherGame,
  LandmarkSpyGame,
} from './games/QuizArcadeGames.jsx';
import {
  HighwayRacerEngine,
  MotoStuntHillEngine,
  DragRaceEngine,
  DriftArenaEngine,
} from './games/RacingEngines.jsx';
import {
  EndlessRunnerEngine,
  WaveShooterEngine,
  CatchDodgeEngine,
} from './games/ActionArcadeEngines.jsx';
import {
  TimingBarSportsEngine,
  PianoRushEngine,
  ReflexGridEngine,
  SpeedQuizEngine,
} from './games/SportsPuzzleEngines.jsx';

const STORAGE_SCORES = 'cityquest_arcade_highscores_v1';
const STORAGE_FAVS = 'cityquest_arcade_favs_v1';

const readJson = (k, fb) => {
  try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fb; } catch { return fb; }
};

export default function FrivArcadeHub({ onOpenCityRun, onAwardArcadeReward, playFx }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [highScores, setHighScores] = useState(() => readJson(STORAGE_SCORES, {}));
  const [favs, setFavs] = useState(() => readJson(STORAGE_FAVS, ['city-quest-run', 'flappy-sky', 'dino-dash']));
  const [isFs, setIsFs] = useState(() => isFullscreenActive());
  const wasActiveGameRef = useRef(false);

  const activeGame = useMemo(() => ARCADE_GAMES.find((g) => g.id === activeId) || null, [activeId]);

  useEffect(() => {
    wasActiveGameRef.current = Boolean(activeGame);
  }, [activeGame]);

  useEffect(() => {
    const onFsChange = () => setIsFs(isFullscreenActive());
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      if (wasActiveGameRef.current) {
        exitFullscreen();
      }
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCADE_GAMES.filter((g) => {
      if (category === 'favs' && !favs.includes(g.id)) return false;
      if (category !== 'all' && category !== 'favs' && g.category !== category) return false;
      if (q && !g.title.toLowerCase().includes(q) && !g.desc.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, query, favs]);

  const toggleFav = (e, id) => {
    e.stopPropagation();
    const next = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
    setFavs(next);
    try { localStorage.setItem(STORAGE_FAVS, JSON.stringify(next)); } catch {}
    playFx?.('click');
  };

  const launchGame = (game) => {
    playFx?.('coin');
    enterFullscreen();
    if (game.id === 'city-quest-run') {
      onOpenCityRun?.();
      return;
    }
    setActiveId(game.id);
  };

  const closeActiveGame = () => {
    exitFullscreen();
    setActiveId(null);
  };

  const toggleFullscreen = () => {
    if (isFullscreenActive()) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  };

  const handleScore = (gameId, score) => {
    const cleanScore = Math.max(0, Math.floor(score || 0));
    if (cleanScore <= 0) return;
    const prev = highScores[gameId] || 0;
    if (cleanScore > prev) {
      const next = { ...highScores, [gameId]: cleanScore };
      setHighScores(next);
      try { localStorage.setItem(STORAGE_SCORES, JSON.stringify(next)); } catch {}
    }
    const xpEarned = Math.min(120, Math.max(15, Math.floor(cleanScore * 0.35)));
    const coinsEarned = Math.min(90, Math.max(10, Math.floor(cleanScore * 0.25)));
    onAwardArcadeReward?.({
      gameTitle: ARCADE_GAMES.find((g) => g.id === gameId)?.title || 'Arcade Game',
      score: cleanScore,
      isRecord: cleanScore > prev,
      xpEarned,
      coinsEarned,
    });
  };

  const renderGame = (id) => {
    const props = { onScore: (s) => handleScore(id, s), playFx };
    const meta = ARCADE_GAMES.find((g) => g.id === id);
    if (meta?.engine) {
      const { type, props: ep } = meta.engine;
      switch (type) {
        case 'highway': return <HighwayRacerEngine {...ep} {...props} />;
        case 'hill': return <MotoStuntHillEngine {...ep} {...props} />;
        case 'drag': return <DragRaceEngine {...ep} {...props} />;
        case 'drift': return <DriftArenaEngine {...ep} {...props} />;
        case 'runner': return <EndlessRunnerEngine {...ep} {...props} />;
        case 'shooter': return <WaveShooterEngine {...ep} {...props} />;
        case 'catch': return <CatchDodgeEngine {...ep} {...props} />;
        case 'sports': return <TimingBarSportsEngine {...ep} {...props} />;
        case 'piano': return <PianoRushEngine {...ep} {...props} />;
        case 'reflex': return <ReflexGridEngine {...ep} {...props} />;
        case 'quiz': return <SpeedQuizEngine {...ep} {...props} />;
        default: return null;
      }
    }
    switch (id) {
      case 'flappy-sky': return <FlappyGame {...props} />;
      case 'brick-breaker': return <BrickBreakerGame {...props} />;
      case 'snake-fiesta': return <SnakeGame {...props} />;
      case 'dino-dash': return <DinoDashGame {...props} />;
      case 'space-blaster': return <SpaceBlasterGame {...props} />;
      case 'traffic-frogger': return <FroggerGame {...props} />;
      case 'meteor-dodger': return <MeteorDodgerGame {...props} />;
      case 'whack-a-bot': return <WhackBotGame {...props} />;
      case 'coin-catcher': return <CoinCatcherGame {...props} />;
      case 'turbo-pong': return <PongGame {...props} />;
      case 'fruit-slicer': return <FruitSlicerGame {...props} />;
      case 'penalty-kick': return <PenaltyKickGame {...props} />;
      case 'stack-tower': return <StackTowerGame {...props} />;
      case 'game-2048': return <Game2048 {...props} />;
      case 'memory-match': return <MemoryMatchGame {...props} />;
      case 'tic-tac-toe': return <TicTacToeGame {...props} />;
      case 'minesweeper': return <MinesweeperGame {...props} />;
      case 'simon-beats': return <SimonGame {...props} />;
      case 'bubble-pop': return <BubblePopGame {...props} />;
      case 'riddle-master': return <RiddleMasterGame {...props} />;
      case 'city-trivia': return <CityTriviaGame {...props} />;
      case 'brain-teasers': return <BrainTeaserGame {...props} />;
      case 'pattern-lock': return <PatternLockGame {...props} />;
      case 'qr-cipher': return <QrCipherGame {...props} />;
      case 'landmark-spy': return <LandmarkSpyGame {...props} />;
      default: return null;
    }
  };

  // Active Game Fullscreen Stage View
  if (activeGame) {
    return (
      <div className="fixed inset-0 z-[900] w-screen h-[100dvh] overflow-y-auto flex flex-col bg-gradient-to-br from-sky-50 via-white to-purple-50">
        <div className={`sticky top-0 z-20 pt-safe bg-gradient-to-r ${activeGame.gradient} px-3 sm:px-5 py-2.5 text-white shadow-md flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={closeActiveGame}
              className="btn-game bg-white/25 hover:bg-white/35 text-white border border-white/40 py-2 px-3 text-xs rounded-xl flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">All Games</span>
            </button>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-bold leading-none drop-shadow truncate">
                {activeGame.emoji} {activeGame.title}
              </h2>
              <p className="text-[11px] font-bold text-white/90 mt-0.5 truncate">{activeGame.controls}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="inline-flex items-center gap-1 bg-white/25 px-2.5 py-1.5 rounded-full text-xs font-extrabold">
              <Trophy className="w-3.5 h-3.5 text-yellow-200" />
              {highScores[activeGame.id] || 0}
            </span>
            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-xl bg-white/25 hover:bg-white/35 border border-white/40 flex items-center justify-center text-white transition"
              title={isFs ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label={isFs ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center p-3 sm:p-6 max-w-5xl w-full mx-auto">
          <div className="game-card p-3 sm:p-6 bg-white/95 shadow-card-hover">
            {renderGame(activeGame.id)}
          </div>
        </div>

        {/* Mini Friv Strip tucked cleanly at bottom */}
        <div className="px-3 sm:px-5 pb-3 pb-safe max-w-5xl w-full mx-auto">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {ARCADE_GAMES.filter((g) => g.id !== activeGame.id).slice(0, 10).map((g) => (
              <button
                key={g.id}
                onClick={() => launchGame(g)}
                className={`flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${g.gradient} border-2 border-white shadow flex flex-col items-center justify-center hover:scale-105 transition`}
              >
                <span className="text-xl">{g.emoji}</span>
                <span className="text-[8px] font-extrabold text-white drop-shadow px-0.5 truncate w-full text-center">
                  {g.title.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main Friv-Style Mosaic Arcade Hub
  return (
    <div className="space-y-5 animate-slide-up">
      {/* Vibrant Arcade Portal Header */}
      <div className="rounded-[2rem] bg-gradient-to-r from-fuchsia-600 via-purple-600 to-blue-600 p-5 sm:p-6 text-white shadow-card-hover flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[11px] font-extrabold px-3 py-0.5 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" /> {ARCADE_GAMES.length} PLAYABLE GAMES (RACING, BIKES, CARS + MORE!)
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold flex items-center gap-2">
            <Gamepad2 className="w-8 h-8 text-yellow-300" />
            City Quest Game Arcade
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm font-bold mt-1">
            Cars, Superbikes, Drift, Hill Stunts, Action, Sports, Puzzle &amp; Quizzes — tap any tile to play full screen!
          </p>
        </div>

        <button
          onClick={() => launchGame(ARCADE_GAMES[Math.floor(Math.random() * ARCADE_GAMES.length)])}
          className="btn-yellow text-sm px-6 py-3.5 flex-shrink-0"
        >
          <Shuffle className="w-5 h-5" />
          Surprise Me!
        </button>
      </div>

      {/* Search + Category Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {ARCADE_CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`px-3.5 py-2 rounded-2xl font-display font-bold text-xs whitespace-nowrap transition flex items-center gap-1.5 ${
                  active
                    ? 'bg-gradient-to-r from-orange-400 to-rose-500 text-white shadow-md'
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-purple-300'
                }`}
              >
                <span>{c.emoji}</span>
                <span>{c.label}</span>
                <span className="text-[10px] opacity-80">
                  {c.id === 'all'
                    ? ARCADE_GAMES.length
                    : c.id === 'favs'
                    ? favs.length
                    : ARCADE_GAMES.filter((g) => g.category === c.id).length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-60">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${ARCADE_GAMES.length} games...`}
            className="w-full pl-9 pr-3 py-2 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold text-sm bg-white"
          />
        </div>
      </div>

      {/* FRIV-Style Mosaic Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
        {filtered.map((game) => {
          const isFav = favs.includes(game.id);
          const best = highScores[game.id] || 0;
          return (
            <button
              key={game.id}
              onClick={() => launchGame(game)}
              className={`group relative rounded-[1.75rem] bg-gradient-to-br ${game.gradient} p-4 text-left text-white border-4 border-white shadow-card hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between min-h-[172px] overflow-hidden`}
            >
              {/* Glossy shine */}
              <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/25" />

              <div className="relative z-10 flex items-start justify-between w-full">
                {game.badge ? (
                  <span className="text-[9px] font-extrabold tracking-wider uppercase bg-slate-900/65 text-yellow-300 px-2 py-0.5 rounded-full">
                    {game.badge}
                  </span>
                ) : (
                  <span />
                )}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => toggleFav(e, game.id)}
                  onKeyDown={(e) => e.key === 'Enter' && toggleFav(e, game.id)}
                  className="w-7 h-7 rounded-full bg-white/30 hover:bg-white/50 flex items-center justify-center transition"
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                </span>
              </div>

              <div className="relative z-10 text-center my-1">
                <div className="text-5xl drop-shadow-md group-hover:scale-110 transition-transform duration-200">
                  {game.emoji}
                </div>
              </div>

              <div className="relative z-10">
                <div className="font-display font-bold text-sm leading-tight drop-shadow truncate">
                  {game.title}
                </div>
                <div className="flex items-center justify-between text-[10px] font-extrabold text-white/90 mt-1">
                  <span className="truncate max-w-[68%]">{game.controls.split('•')[0]}</span>
                  {best > 0 && <span className="bg-white/25 px-1.5 py-0.5 rounded-full">🏆{best}</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="game-card p-10 text-center text-slate-500 font-bold">
          No games matched "{query}". Try clearing your search!
        </div>
      )}
    </div>
  );
}
