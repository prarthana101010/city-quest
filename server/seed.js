import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  CITIES,
  INITIAL_PUZZLES,
  INITIAL_TREASURES,
  INITIAL_MISSIONS,
  DEMO_LEADERBOARD_PLAYERS,
} from '../src/data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DB_PATH = path.join(__dirname, 'data', 'db.json');

export function createSeedDatabase() {
  return {
    version: '1.0.0',
    seededAt: new Date().toISOString(),
    cities: CITIES,
    puzzles: INITIAL_PUZZLES,
    treasures: INITIAL_TREASURES,
    missions: INITIAL_MISSIONS,
    demoPlayers: DEMO_LEADERBOARD_PLAYERS,
    users: [
      {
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
      },
    ],
    missionCompletions: [
      {
        id: 'mc-seed-1',
        playerId: 'demo-player-1',
        username: 'CaptainSunny',
        missionId: 'mis-1',
        missionTitle: 'Park Bench Riddler',
        difficulty: 'Easy',
        completedAt: new Date().toISOString(),
      },
    ],
  };
}

export function seedDatabase(force = false) {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH) || force) {
    const data = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`[City Quest DB] Seeded database at ${DB_PATH}`);
    return data;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

if (path.resolve(process.argv[1] || '') === path.resolve(__filename)) {
  seedDatabase(true);
}
