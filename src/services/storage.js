import {
  CITIES,
  INITIAL_PUZZLES,
  INITIAL_TREASURES,
  INITIAL_MISSIONS,
  DEMO_LEADERBOARD_PLAYERS,
} from '../data/seedData.js';

const KEYS = {
  GAME_DATA: 'cityquest_game_data_v1',
  USERS: 'cityquest_users_v1',
  CURRENT_USER: 'cityquest_current_user_v1',
  ADMIN_SESSION: 'cityquest_admin_session_v1',
  SOUND: 'cityquest_sound_v1',
  COMPLETIONS: 'cityquest_completions_v1',
};

const safeRead = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWrite = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota warnings
  }
};

export const getDefaultDemoUser = () => ({
  id: 'demo-player-1',
  username: 'CaptainSunny',
  email: 'demo@cityquest.app',
  password: 'play',
  avatarId: 'explorer',
  xp: 480,
  dailyXp: 210,
  weeklyXp: 480,
  coins: 360,
  totalCoinsEarned: 360,
  collectedTreasures: ['tr-1'],
  completedMissions: ['mis-1'],
  solvedPuzzles: ['puz-1'],
  unlockedAchievements: ['first-treasure'],
  visitedCities: ['san-francisco'],
  mysteryCompleted: 0,
  role: 'player',
  createdAt: new Date().toISOString(),
});

export const loadLocalGameData = () => {
  const existing = safeRead(KEYS.GAME_DATA, null);
  if (existing && existing.missions && existing.treasures && existing.puzzles) {
    return existing;
  }
  const seed = {
    cities: CITIES,
    missions: INITIAL_MISSIONS,
    puzzles: INITIAL_PUZZLES,
    treasures: INITIAL_TREASURES,
    demoPlayers: DEMO_LEADERBOARD_PLAYERS,
  };
  safeWrite(KEYS.GAME_DATA, seed);
  return seed;
};

export const saveLocalGameData = (data) => safeWrite(KEYS.GAME_DATA, data);

export const loadLocalUsers = () => {
  const users = safeRead(KEYS.USERS, null);
  if (Array.isArray(users) && users.length > 0) return users;
  const initial = [getDefaultDemoUser()];
  safeWrite(KEYS.USERS, initial);
  return initial;
};

export const saveLocalUsers = (users) => safeWrite(KEYS.USERS, users);

export const loadCurrentUser = () => safeRead(KEYS.CURRENT_USER, null);
export const saveCurrentUser = (user) => {
  if (!user) {
    localStorage.removeItem(KEYS.CURRENT_USER);
  } else {
    safeWrite(KEYS.CURRENT_USER, user);
  }
};

export const loadAdminSession = () => safeRead(KEYS.ADMIN_SESSION, null);
export const saveAdminSession = (session) => {
  if (!session) {
    localStorage.removeItem(KEYS.ADMIN_SESSION);
  } else {
    safeWrite(KEYS.ADMIN_SESSION, session);
  }
};

export const loadSoundPref = () => safeRead(KEYS.SOUND, true);
export const saveSoundPref = (enabled) => safeWrite(KEYS.SOUND, enabled);

export const loadCompletions = () =>
  safeRead(KEYS.COMPLETIONS, [
    {
      id: 'mc-seed-1',
      playerId: 'demo-player-1',
      username: 'CaptainSunny',
      missionId: 'mis-1',
      missionTitle: 'Park Bench Riddler',
      difficulty: 'Easy',
      completedAt: new Date().toISOString(),
    },
  ]);

export const saveCompletions = (list) => safeWrite(KEYS.COMPLETIONS, list);
