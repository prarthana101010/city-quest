import React, { useEffect, useState } from 'react';
import { Trophy, Award, User } from 'lucide-react';
import SplashScreen from './components/splash/SplashScreen.jsx';
import AuthScreen from './components/auth/AuthScreen.jsx';
import TopBar from './components/layout/TopBar.jsx';
import { BottomNav, SideNav } from './components/layout/BottomNav.jsx';
import Dashboard from './components/dashboard/Dashboard.jsx';
import CityMap from './components/map/CityMap.jsx';
import MissionsView from './components/missions/MissionsView.jsx';
import MysteryCity from './components/mystery/MysteryCity.jsx';
import TreasureVault from './components/treasures/TreasureVault.jsx';
import TreasureRevealModal from './components/treasures/TreasureRevealModal.jsx';
import PuzzleModal from './components/puzzles/PuzzleModal.jsx';
import CityQuestGame from './game/CityQuestGame.jsx';
import FrivArcadeHub from './arcade/FrivArcadeHub.jsx';
import Leaderboard from './components/leaderboard/Leaderboard.jsx';
import Achievements from './components/achievements/Achievements.jsx';
import Profile from './components/profile/Profile.jsx';
import AdminLogin from './components/admin/AdminLogin.jsx';
import AdminDashboard from './components/admin/AdminDashboard.jsx';
import LoadingScreen from './components/common/LoadingScreen.jsx';
import ToastStack from './components/common/ToastStack.jsx';
import { api } from './services/api.js';
import {
  loadLocalGameData,
  saveLocalGameData,
  loadCurrentUser,
  saveCurrentUser,
  loadAdminSession,
  saveAdminSession,
  loadSoundPref,
  saveSoundPref,
} from './services/storage.js';
import { getAchievementProgress } from './data/achievements.js';
import { getLevelFromXp } from './data/seedData.js';
import { playSound } from './utils/sound.js';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  const [gameData, setGameData] = useState(() => loadLocalGameData());
  const [player, setPlayer] = useState(() => loadCurrentUser());
  const [admin, setAdmin] = useState(() => loadAdminSession());
  const [soundEnabled, setSoundEnabled] = useState(() => loadSoundPref());

  // Screen routing: splash | auth | game | admin
  const [screen, setScreen] = useState(() => (loadCurrentUser() ? 'game' : 'splash'));
  const [authMode, setAuthMode] = useState('signup');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCityId, setSelectedCityId] = useState('san-francisco');

  // Interactive modals & active playable 2D arena config
  const [gameConfig, setGameConfig] = useState(null);
  const [puzzleSession, setPuzzleSession] = useState(null);
  const [revealReward, setRevealReward] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const playFx = (kind) => playSound(kind, soundEnabled);

  useEffect(() => {
    let mounted = true;
    api.bootstrap().then((data) => {
      if (!mounted) return;
      setGameData({
        cities: data.cities,
        missions: data.missions,
        puzzles: data.puzzles,
        treasures: data.treasures,
        demoPlayers: data.demoPlayers,
      });
      setBackendConnected(Boolean(data.backendConnected));
      setTimeout(() => {
        if (mounted) setBooting(false);
      }, 650);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persistGameData = (next) => {
    setGameData(next);
    saveLocalGameData(next);
  };

  const applyPlayerRewards = ({ xpDelta = 0, coinsDelta = 0, addTreasure = null, addMission = null, addPuzzle = null, addCity = null, mysteryInc = 0 }) => {
    if (!player) return null;

    const prevLevel = getLevelFromXp(player.xp || 0).level;
    const collected = new Set(player.collectedTreasures || []);
    const completed = new Set(player.completedMissions || []);
    const solved = new Set(player.solvedPuzzles || []);
    const visited = new Set(player.visitedCities || ['san-francisco']);
    const unlockedAch = new Set(player.unlockedAchievements || []);

    const alreadyHasTreasure = addTreasure ? collected.has(addTreasure) : false;
    if (addTreasure) collected.add(addTreasure);
    if (addMission) completed.add(addMission);
    if (addPuzzle) solved.add(addPuzzle);
    if (addCity) visited.add(addCity);

    let nextXp = (player.xp || 0) + xpDelta;
    let nextCoins = (player.coins || 0) + coinsDelta;
    let totalCoinsEarned = (player.totalCoinsEarned || player.coins || 0) + coinsDelta;
    let nextDailyXp = (player.dailyXp || 0) + xpDelta;
    let nextWeeklyXp = (player.weeklyXp || 0) + xpDelta;

    const updated = {
      ...player,
      xp: nextXp,
      dailyXp: nextDailyXp,
      weeklyXp: nextWeeklyXp,
      coins: nextCoins,
      totalCoinsEarned,
      collectedTreasures: Array.from(collected),
      completedMissions: Array.from(completed),
      solvedPuzzles: Array.from(solved),
      visitedCities: Array.from(visited),
      mysteryCompleted: (player.mysteryCompleted || 0) + mysteryInc,
    };

    // Evaluate newly unlocked achievements
    const evalList = getAchievementProgress(updated, gameData.treasures);
    evalList.forEach((ach) => {
      if (ach.unlocked && !unlockedAch.has(ach.id)) {
        unlockedAch.add(ach.id);
        updated.xp += ach.xpBonus;
        updated.dailyXp += ach.xpBonus;
        updated.weeklyXp += ach.xpBonus;
        addToast({
          type: 'achievement',
          title: `Badge Unlocked: ${ach.title}!`,
          message: `+${ach.xpBonus} Bonus XP awarded`,
        });
      }
    });
    updated.unlockedAchievements = Array.from(unlockedAch);

    const nextLevel = getLevelFromXp(updated.xp).level;
    if (nextLevel > prevLevel) {
      addToast({
        type: 'reward',
        title: `LEVEL UP! Level ${nextLevel}!`,
        message: 'You are becoming a City Quest legend!',
      });
    }

    setPlayer(updated);
    saveCurrentUser(updated);

    const missionRecord = addMission
      ? (() => {
          const m = gameData.missions.find((x) => x.id === addMission);
          return m
            ? {
                id: `mc-${Date.now()}`,
                playerId: updated.id,
                username: updated.username,
                missionId: m.id,
                missionTitle: m.title,
                difficulty: m.difficulty,
                completedAt: new Date().toISOString(),
              }
            : null;
        })()
      : null;

    api.syncPlayer(updated, missionRecord);
    return { alreadyHasTreasure };
  };

  // Auth handlers
  const handleSignup = async (payload) => {
    const res = await api.signup(payload);
    setPlayer(res.user);
    saveCurrentUser(res.user);
    setScreen('game');
    setActiveTab('dashboard');
    playFx('treasure');
    addToast({ type: 'reward', title: `Welcome, ${res.user.username}!`, message: 'You received 100 bonus starter coins!' });
  };

  const handleLogin = async (payload) => {
    const res = await api.login(payload);
    setPlayer(res.user);
    saveCurrentUser(res.user);
    setScreen('game');
    setActiveTab('dashboard');
    playFx('correct');
    addToast({ type: 'success', title: `Welcome back, ${res.user.username}!`, message: 'Your progress is loaded.' });
  };

  const handleLogout = () => {
    setPlayer(null);
    saveCurrentUser(null);
    setScreen('splash');
    setActiveTab('dashboard');
    playFx('click');
  };

  const handleUpdateProfile = (patch) => {
    if (!player) return;
    const updated = { ...player, ...patch };
    setPlayer(updated);
    saveCurrentUser(updated);
    api.syncPlayer(updated);
    playFx('coin');
    addToast({ type: 'success', title: 'Profile Updated!', message: 'Looking sharp, explorer!' });
  };

  // Gameplay launchers (ALL launch the real-time playable keyboard/touch 2D game!)
  const handleInstantPlay = async () => {
    let activeUser = player;
    if (!activeUser) {
      try {
        const res = await api.login({ identifier: 'demo@cityquest.app', password: 'play' });
        activeUser = res.user;
      } catch {
        const res = await api.signup({
          username: `Scout${Math.floor(Math.random() * 900 + 100)}`,
          email: `play${Date.now()}@cityquest.app`,
          password: 'play',
          avatarId: 'explorer',
        });
        activeUser = res.user;
      }
      setPlayer(activeUser);
      saveCurrentUser(activeUser);
    }
    setGameConfig({
      cityId: selectedCityId,
      difficulty: 'Easy',
      title: 'Sunny Park Treasure Run',
      missionId: null,
      treasureId: null,
      xpReward: 150,
      coinReward: 120,
      isMystery: false,
      seed: Date.now() % 99999,
    });
    setScreen('game');
    setActiveTab('arcade');
    playFx('coin');
  };

  const handleAwardArcadeReward = ({ gameTitle, score, isRecord, xpEarned, coinsEarned }) => {
    applyPlayerRewards({ xpDelta: xpEarned, coinsDelta: coinsEarned });
    addToast({
      type: 'reward',
      title: isRecord ? `NEW RECORD in ${gameTitle}!` : `${gameTitle} Complete!`,
      message: `Score ${score} • +${xpEarned} XP & +${coinsEarned}¢`,
    });
  };

  const handlePuzzleSolved = (puzzle) => {
    applyPlayerRewards({
      xpDelta: puzzle.xp || 50,
      coinsDelta: puzzle.coins || 40,
      addPuzzle: puzzle.id,
    });
  };

  // Start Mission: default opens its Q&A/Riddle PuzzleModal; passing mode='action' launches the playable 2D arena!
  const handleStartMission = (mission, mode = 'puzzle') => {
    setSelectedCityId(mission.cityId || selectedCityId);

    if (mode === 'action') {
      setGameConfig({
        cityId: mission.cityId || 'san-francisco',
        difficulty: mission.difficulty || 'Easy',
        title: mission.title,
        missionId: mission.id,
        treasureId: mission.treasureId,
        xpReward: mission.xpReward || 150,
        coinReward: mission.coinReward || 120,
        isMystery: false,
        seed: Date.now() % 99999,
      });
      setActiveTab('play');
      playFx('click');
      return;
    }

    const missionPuzzles = (mission.puzzleIds || [])
      .map((id) => gameData.puzzles.find((p) => p.id === id))
      .filter(Boolean);
    const activePuzzles = missionPuzzles.length ? missionPuzzles : [gameData.puzzles[0]];
    const rewardTreasure = gameData.treasures.find((t) => t.id === mission.treasureId) || gameData.treasures[0];

    setPuzzleSession({
      title: mission.title,
      subtitle: `${mission.difficulty} Mission • ${mission.landmark}`,
      puzzles: activePuzzles,
      onCompleteAll: () => {
        setPuzzleSession(null);
        const alreadyOwned = (player?.collectedTreasures || []).includes(rewardTreasure.id);
        const alreadyDoneMission = (player?.completedMissions || []).includes(mission.id);
        const xpAwarded = alreadyOwned && alreadyDoneMission ? 0 : mission.xpReward;
        const coinsAwarded = alreadyOwned && alreadyDoneMission ? 0 : mission.coinReward;

        applyPlayerRewards({
          xpDelta: xpAwarded,
          coinsDelta: coinsAwarded,
          addTreasure: rewardTreasure.id,
          addMission: mission.id,
          addCity: mission.cityId,
        });

        playFx('treasure');
        setRevealReward({
          treasure: rewardTreasure,
          alreadyOwned,
          xpAwarded,
          coinsAwarded,
          missionTitle: mission.title,
        });
      },
    });
  };

  // Treasure Vault / Map Treasure: opens its Riddle/Pattern/Trivia/QR Challenge to unlock!
  const handleOpenTreasureChallenge = (treasure) => {
    const alreadyOwned = (player?.collectedTreasures || []).includes(treasure.id);
    if (alreadyOwned) {
      playFx('click');
      setRevealReward({
        treasure,
        alreadyOwned: true,
        xpAwarded: 0,
        coinsAwarded: 0,
        missionTitle: treasure.landmark,
      });
      return;
    }

    const linkedPuzzle = gameData.puzzles.find((p) => p.id === treasure.puzzleId) || gameData.puzzles[0];
    setPuzzleSession({
      title: `Unlock ${treasure.name}`,
      subtitle: `${treasure.rarity} Treasure • ${treasure.landmark}`,
      puzzles: [linkedPuzzle],
      onCompleteAll: () => {
        setPuzzleSession(null);
        applyPlayerRewards({
          xpDelta: treasure.xp,
          coinsDelta: treasure.coins,
          addTreasure: treasure.id,
          addCity: treasure.cityId,
        });
        playFx('treasure');
        setRevealReward({
          treasure,
          alreadyOwned: false,
          xpAwarded: treasure.xp,
          coinsAwarded: treasure.coins,
          missionTitle: treasure.landmark,
        });
      },
    });
  };

  // Mystery City: mode='puzzle' opens clue puzzle; mode='action' launches Mystery 2D Arena
  const handleLaunchMysteryChallenge = (quest, cityId, mode = 'puzzle') => {
    setSelectedCityId(cityId || selectedCityId);
    if (mode === 'action') {
      setGameConfig({
        cityId: cityId || 'san-francisco',
        difficulty: 'Medium',
        title: `Mystery: ${quest.spot.name}`,
        missionId: null,
        treasureId: quest.treasure?.id || null,
        xpReward: quest.bonusXp || 180,
        coinReward: quest.bonusCoins || 150,
        isMystery: true,
        seed: Math.floor(Math.random() * 99999),
      });
      setActiveTab('play');
      playFx('click');
      return;
    }

    setPuzzleSession({
      title: `Mystery: ${quest.spot.name}`,
      subtitle: 'Mystery City Mode • Bonus Reward',
      puzzles: [quest.puzzle],
      onCompleteAll: () => {
        setPuzzleSession(null);
        const alreadyOwned = (player?.collectedTreasures || []).includes(quest.treasure.id);
        applyPlayerRewards({
          xpDelta: quest.bonusXp,
          coinsDelta: quest.bonusCoins,
          addTreasure: quest.treasure.id,
          addCity: cityId,
          mysteryInc: 1,
        });
        playFx('treasure');
        setRevealReward({
          treasure: quest.treasure,
          alreadyOwned,
          xpAwarded: quest.bonusXp,
          coinsAwarded: quest.bonusCoins,
          missionTitle: `Mystery Bonus at ${quest.spot.name}`,
        });
      },
    });
  };

  const handleGameComplete = ({ xpEarned, coinsEarned, chestsOpened, missionId, treasureId, cityId, isMystery, title }) => {
    const rewardTreasure = treasureId
      ? gameData.treasures.find((t) => t.id === treasureId)
      : gameData.treasures.find((t) => !(player?.collectedTreasures || []).includes(t.id)) || gameData.treasures[0];

    applyPlayerRewards({
      xpDelta: xpEarned,
      coinsDelta: coinsEarned,
      addTreasure: rewardTreasure?.id || null,
      addMission: missionId || null,
      addPuzzle: `stage-${cityId}-${chestsOpened}`,
      addCity: cityId,
      mysteryInc: isMystery ? 1 : 0,
    });

    addToast({
      type: 'reward',
      title: `${title || 'Stage'} Cleared!`,
      message: `+${xpEarned} XP & +${coinsEarned} Coins earned!`,
    });
  };

  // Admin handlers
  const handleAdminLogin = async (creds) => {
    const res = await api.adminLogin(creds);
    setAdmin(res.admin);
    saveAdminSession(res.admin);
    playFx('correct');
  };

  const handleAdminLogout = () => {
    setAdmin(null);
    saveAdminSession(null);
    setScreen(player ? 'game' : 'splash');
  };

  const handleAddMission = async (mission) => {
    const saved = await api.saveMission(mission, false);
    persistGameData({ ...gameData, missions: [saved, ...gameData.missions] });
    addToast({ type: 'success', title: 'Mission Created!', message: saved.title });
  };

  const handleEditMission = async (mission) => {
    const saved = await api.saveMission(mission, true);
    persistGameData({
      ...gameData,
      missions: gameData.missions.map((m) => (m.id === saved.id ? saved : m)),
    });
    addToast({ type: 'success', title: 'Mission Updated!', message: saved.title });
  };

  const handleDeleteMission = async (id) => {
    await api.deleteMission(id);
    persistGameData({
      ...gameData,
      missions: gameData.missions.filter((m) => m.id !== id),
    });
    addToast({ type: 'info', title: 'Mission Deleted' });
  };

  const handleAddPuzzle = async (puzzle) => {
    const saved = await api.savePuzzle(puzzle);
    persistGameData({ ...gameData, puzzles: [saved, ...gameData.puzzles] });
    addToast({ type: 'success', title: 'Puzzle Added!', message: saved.title });
  };

  const handleAddTreasure = async (treasure) => {
    const saved = await api.saveTreasure(treasure, false);
    persistGameData({ ...gameData, treasures: [saved, ...gameData.treasures] });
    addToast({ type: 'success', title: 'Treasure Placed!', message: saved.name });
  };

  const handleEditTreasure = async (treasure) => {
    const saved = await api.saveTreasure(treasure, true);
    persistGameData({
      ...gameData,
      treasures: gameData.treasures.map((t) => (t.id === saved.id ? saved : t)),
    });
    addToast({ type: 'success', title: 'Treasure Updated!', message: saved.name });
  };

  const handleDeleteTreasure = async (id) => {
    await api.deleteTreasure(id);
    persistGameData({
      ...gameData,
      treasures: gameData.treasures.filter((t) => t.id !== id),
    });
    addToast({ type: 'info', title: 'Treasure Removed' });
  };

  if (booting) {
    return <LoadingScreen message="Loading maps, treasures & secret clues..." />;
  }

  return (
    <>
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {screen === 'splash' && (
        <SplashScreen
          onInstantPlay={handleInstantPlay}
          onGetStarted={() => { setAuthMode('signup'); setScreen('auth'); }}
          onLogin={() => { setAuthMode('login'); setScreen('auth'); }}
          onOpenAdmin={() => setScreen('admin')}
        />
      )}

      {screen === 'auth' && (
        <AuthScreen
          initialMode={authMode}
          onBack={() => setScreen('splash')}
          onSignup={handleSignup}
          onLogin={handleLogin}
        />
      )}

      {screen === 'admin' && !admin && (
        <AdminLogin
          onLogin={handleAdminLogin}
          onBack={() => setScreen(player ? 'game' : 'splash')}
        />
      )}

      {screen === 'admin' && admin && (
        <AdminDashboard
          admin={admin}
          cities={gameData.cities}
          missions={gameData.missions}
          puzzles={gameData.puzzles}
          treasures={gameData.treasures}
          demoPlayers={gameData.demoPlayers}
          onAddMission={handleAddMission}
          onEditMission={handleEditMission}
          onDeleteMission={handleDeleteMission}
          onAddPuzzle={handleAddPuzzle}
          onAddTreasure={handleAddTreasure}
          onEditTreasure={handleEditTreasure}
          onDeleteTreasure={handleDeleteTreasure}
          onExit={() => setScreen(player ? 'game' : 'splash')}
          onLogout={handleAdminLogout}
        />
      )}

      {screen === 'game' && player && (
        <div className="min-h-screen bg-adventure-pattern pb-24 lg:pb-10">
          <TopBar
            player={player}
            soundEnabled={soundEnabled}
            onToggleSound={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              saveSoundPref(next);
            }}
            onNavigate={(tab) => { playFx('click'); setActiveTab(tab); }}
            onOpenAdmin={() => setScreen('admin')}
            backendConnected={backendConnected}
          />

          <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 flex gap-6">
            <SideNav
              activeTab={activeTab}
              onNavigate={(tab) => { playFx('click'); setActiveTab(tab); }}
            />

            <main className="flex-1 min-w-0 space-y-4">
              {/* Mobile quick access strip for secondary sections */}
              <div className="flex lg:hidden gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {[
                  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
                  { id: 'achievements', label: 'Badges', icon: Award },
                  { id: 'profile', label: 'Profile', icon: User },
                ].map((q) => {
                  const Icon = q.icon;
                  const active = activeTab === q.id;
                  return (
                    <button
                      key={q.id}
                      onClick={() => { playFx('click'); setActiveTab(q.id); }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition ${
                        active
                          ? 'bg-purple-600 text-white border-purple-700'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {q.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === 'arcade' && (
                <FrivArcadeHub
                  onOpenCityRun={() => {
                    setGameConfig({
                      cityId: selectedCityId,
                      difficulty: 'Easy',
                      title: 'Sunny Park Treasure Run',
                      xpReward: 150,
                      coinReward: 120,
                      isMystery: false,
                      seed: Date.now() % 99999,
                    });
                    setActiveTab('play');
                  }}
                  onAwardArcadeReward={handleAwardArcadeReward}
                  playFx={playFx}
                />
              )}

              {activeTab === 'dashboard' && (
                <Dashboard
                  player={player}
                  missions={gameData.missions}
                  treasures={gameData.treasures}
                  onNavigate={(tab) => { playFx('click'); setActiveTab(tab); }}
                  onStartMission={handleStartMission}
                  onQuickExplore={() => {
                    playFx('coin');
                    setActiveTab('arcade');
                  }}
                />
              )}

              {activeTab === 'play' && (
                <CityQuestGame
                  config={
                    gameConfig || {
                      cityId: selectedCityId,
                      difficulty: 'Easy',
                      title: 'Sunny Park Treasure Run',
                      xpReward: 150,
                      coinReward: 120,
                      isMystery: false,
                      seed: 101,
                    }
                  }
                  playerAvatarId={player.avatarId}
                  playerName={player.username}
                  soundEnabled={soundEnabled}
                  onToggleSound={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    saveSoundPref(next);
                  }}
                  onSelectCity={setSelectedCityId}
                  onExit={() => setActiveTab('dashboard')}
                  onComplete={handleGameComplete}
                  playFx={playFx}
                />
              )}

              {activeTab === 'map' && (
                <CityMap
                  cities={gameData.cities}
                  selectedCityId={selectedCityId}
                  onSelectCity={setSelectedCityId}
                  treasures={gameData.treasures}
                  missions={gameData.missions}
                  player={player}
                  onOpenTreasureChallenge={handleOpenTreasureChallenge}
                  onStartMission={handleStartMission}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'missions' && (
                <MissionsView
                  missions={gameData.missions}
                  treasures={gameData.treasures}
                  cities={gameData.cities}
                  player={player}
                  onStartMission={handleStartMission}
                />
              )}

              {activeTab === 'mystery' && (
                <MysteryCity
                  cities={gameData.cities}
                  selectedCityId={selectedCityId}
                  onSelectCity={setSelectedCityId}
                  puzzles={gameData.puzzles}
                  treasures={gameData.treasures}
                  player={player}
                  onLaunchMysteryChallenge={handleLaunchMysteryChallenge}
                />
              )}

              {activeTab === 'treasures' && (
                <TreasureVault
                  treasures={gameData.treasures}
                  player={player}
                  onOpenTreasureChallenge={handleOpenTreasureChallenge}
                />
              )}

              {activeTab === 'leaderboard' && (
                <Leaderboard player={player} demoPlayers={gameData.demoPlayers} />
              )}

              {activeTab === 'achievements' && (
                <Achievements player={player} treasures={gameData.treasures} />
              )}

              {activeTab === 'profile' && (
                <Profile
                  player={player}
                  treasures={gameData.treasures}
                  missions={gameData.missions}
                  onUpdateProfile={handleUpdateProfile}
                  onLogout={handleLogout}
                  onNavigate={setActiveTab}
                />
              )}
            </main>
          </div>

          <BottomNav
            activeTab={activeTab}
            onNavigate={(tab) => { playFx('click'); setActiveTab(tab); }}
          />
        </div>
      )}

      <PuzzleModal
        open={Boolean(puzzleSession)}
        session={puzzleSession}
        onClose={() => setPuzzleSession(null)}
        onPuzzleSolved={handlePuzzleSolved}
        playFx={playFx}
      />

      <TreasureRevealModal
        open={Boolean(revealReward)}
        reward={revealReward}
        onClose={() => setRevealReward(null)}
      />
    </>
  );
}
