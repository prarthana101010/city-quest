import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { DB_PATH, seedDatabase } from './seed.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Ensure database exists on boot
let db = seedDatabase(false);

const readDb = () => {
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    return db;
  } catch {
    db = seedDatabase(true);
    return db;
  }
};

const writeDb = (nextDb) => {
  db = nextDb;
  fs.writeFileSync(DB_PATH, JSON.stringify(nextDb, null, 2), 'utf-8');
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'city-quest-api', timestamp: new Date().toISOString() });
});

app.get('/api/bootstrap', (_req, res) => {
  const data = readDb();
  res.json({
    cities: data.cities,
    missions: data.missions,
    puzzles: data.puzzles,
    treasures: data.treasures,
    demoPlayers: data.demoPlayers,
  });
});

// Demo Auth: Sign up
app.post('/api/auth/signup', (req, res) => {
  const { username, email, password, avatarId = 'explorer' } = req.body || {};
  const cleanUser = String(username || '').trim();
  const cleanEmail = String(email || `${cleanUser.toLowerCase()}@cityquest.app`).trim().toLowerCase();

  if (cleanUser.length < 2) {
    return res.status(400).json({ error: 'Username must be at least 2 characters.' });
  }

  const data = readDb();
  const existing = data.users.find(
    (u) => u.username.toLowerCase() === cleanUser.toLowerCase() || u.email.toLowerCase() === cleanEmail
  );
  if (existing) {
    return res.status(409).json({ error: 'An explorer with that username or email already exists.' });
  }

  const newUser = {
    id: `plr-${Date.now()}`,
    username: cleanUser,
    email: cleanEmail,
    password: String(password || 'play'),
    avatarId,
    xp: 0,
    dailyXp: 0,
    weeklyXp: 0,
    coins: 100, // Friendly starter bonus!
    totalCoinsEarned: 100,
    collectedTreasures: [],
    completedMissions: [],
    solvedPuzzles: [],
    unlockedAchievements: [],
    visitedCities: ['san-francisco'],
    mysteryCompleted: 0,
    role: 'player',
    createdAt: new Date().toISOString(),
  };

  data.users.push(newUser);
  writeDb(data);
  res.status(201).json({ user: sanitizeUser(newUser), token: `demo-token-${newUser.id}` });
});

// Demo Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { identifier, email, username, password } = req.body || {};
  const key = String(identifier || email || username || '').trim().toLowerCase();
  const data = readDb();
  const user = data.users.find(
    (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
  );

  if (!user || (password && user.password !== String(password))) {
    return res.status(401).json({ error: 'Invalid explorer username/email or password.' });
  }

  res.json({ user: sanitizeUser(user), token: `demo-token-${user.id}` });
});

// Demo Admin Login
app.post('/api/auth/admin-login', (req, res) => {
  const { username, password } = req.body || {};
  const userKey = String(username || '').trim().toLowerCase();
  const isValid =
    (userKey === 'admin' || userKey === 'admin@cityquest.app') &&
    String(password || '') === 'questadmin2026';

  if (!isValid) {
    return res.status(401).json({ error: 'Invalid admin credentials.' });
  }
  res.json({
    admin: { username: 'QuestMaster Admin', email: 'admin@cityquest.app', role: 'admin' },
    token: 'demo-admin-token',
  });
});

// Update player progress & profile
app.put('/api/players/:id', (req, res) => {
  const { id } = req.params;
  const patch = req.body || {};
  const data = readDb();
  const idx = data.users.findIndex((u) => u.id === id);

  if (idx === -1) {
    // Allow seamless sync for locally created players
    const created = {
      id,
      username: patch.username || 'Explorer',
      email: patch.email || `${id}@cityquest.app`,
      password: 'play',
      avatarId: patch.avatarId || 'explorer',
      xp: Number(patch.xp || 0),
      dailyXp: Number(patch.dailyXp || 0),
      weeklyXp: Number(patch.weeklyXp || 0),
      coins: Number(patch.coins || 0),
      totalCoinsEarned: Number(patch.totalCoinsEarned || 0),
      collectedTreasures: Array.isArray(patch.collectedTreasures) ? patch.collectedTreasures : [],
      completedMissions: Array.isArray(patch.completedMissions) ? patch.completedMissions : [],
      solvedPuzzles: Array.isArray(patch.solvedPuzzles) ? patch.solvedPuzzles : [],
      unlockedAchievements: Array.isArray(patch.unlockedAchievements) ? patch.unlockedAchievements : [],
      visitedCities: Array.isArray(patch.visitedCities) ? patch.visitedCities : ['san-francisco'],
      mysteryCompleted: Number(patch.mysteryCompleted || 0),
      role: 'player',
      createdAt: new Date().toISOString(),
    };
    data.users.push(created);
    writeDb(data);
    return res.json({ user: sanitizeUser(created) });
  }

  const prev = data.users[idx];
  const prevMissions = new Set(prev.completedMissions || []);
  const updated = {
    ...prev,
    username: patch.username ?? prev.username,
    avatarId: patch.avatarId ?? prev.avatarId,
    xp: patch.xp ?? prev.xp,
    dailyXp: patch.dailyXp ?? prev.dailyXp,
    weeklyXp: patch.weeklyXp ?? prev.weeklyXp,
    coins: patch.coins ?? prev.coins,
    totalCoinsEarned: patch.totalCoinsEarned ?? prev.totalCoinsEarned,
    collectedTreasures: patch.collectedTreasures ?? prev.collectedTreasures,
    completedMissions: patch.completedMissions ?? prev.completedMissions,
    solvedPuzzles: patch.solvedPuzzles ?? prev.solvedPuzzles,
    unlockedAchievements: patch.unlockedAchievements ?? prev.unlockedAchievements,
    visitedCities: patch.visitedCities ?? prev.visitedCities,
    mysteryCompleted: patch.mysteryCompleted ?? prev.mysteryCompleted,
    updatedAt: new Date().toISOString(),
  };

  data.users[idx] = updated;

  // Record any new mission completion for admin analytics
  (updated.completedMissions || []).forEach((missionId) => {
    if (!prevMissions.has(missionId)) {
      const m = data.missions.find((item) => item.id === missionId);
      data.missionCompletions.unshift({
        id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        playerId: updated.id,
        username: updated.username,
        missionId,
        missionTitle: m?.title || missionId,
        difficulty: m?.difficulty || 'Easy',
        completedAt: new Date().toISOString(),
      });
    }
  });

  writeDb(data);
  res.json({ user: sanitizeUser(updated) });
});

// Leaderboard endpoint
app.get('/api/leaderboard', (req, res) => {
  const scope = String(req.query.scope || 'global').toLowerCase();
  const data = readDb();

  const merged = [
    ...data.demoPlayers.map((p) => ({ ...p, isDemo: true })),
    ...data.users.map((u) => ({
      id: u.id,
      username: u.username,
      avatarId: u.avatarId,
      xp: u.xp || 0,
      dailyXp: u.dailyXp || 0,
      weeklyXp: u.weeklyXp || 0,
      treasures: (u.collectedTreasures || []).length,
      missions: (u.completedMissions || []).length,
      isFriend: true,
      city: u.visitedCities?.[0] || 'San Francisco',
      isDemo: false,
    })),
  ];

  const filtered = scope === 'friends' ? merged.filter((p) => p.isFriend) : merged;
  const sortField = scope === 'daily' ? 'dailyXp' : scope === 'weekly' ? 'weeklyXp' : 'xp';

  const ranked = filtered
    .sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0))
    .map((entry, idx) => ({ ...entry, rank: idx + 1, score: entry[sortField] || 0 }));

  res.json({ scope, players: ranked });
});

// Admin: Missions CRUD
app.post('/api/admin/missions', (req, res) => {
  const data = readDb();
  const mission = {
    ...req.body,
    id: req.body?.id || `mis-${Date.now()}`,
    puzzleIds: Array.isArray(req.body?.puzzleIds) ? req.body.puzzleIds : [],
    xpReward: Number(req.body?.xpReward || 100),
    coinReward: Number(req.body?.coinReward || 80),
  };
  data.missions.unshift(mission);
  writeDb(data);
  res.status(201).json({ mission });
});

app.put('/api/admin/missions/:id', (req, res) => {
  const data = readDb();
  const idx = data.missions.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Mission not found' });
  data.missions[idx] = { ...data.missions[idx], ...req.body, id: req.params.id };
  writeDb(data);
  res.json({ mission: data.missions[idx] });
});

app.delete('/api/admin/missions/:id', (req, res) => {
  const data = readDb();
  data.missions = data.missions.filter((m) => m.id !== req.params.id);
  writeDb(data);
  res.json({ deleted: true, id: req.params.id });
});

// Admin: Puzzles CRUD
app.post('/api/admin/puzzles', (req, res) => {
  const data = readDb();
  const puzzle = {
    ...req.body,
    id: req.body?.id || `puz-${Date.now()}`,
    xp: Number(req.body?.xp || 75),
    coins: Number(req.body?.coins || 55),
  };
  data.puzzles.unshift(puzzle);
  writeDb(data);
  res.status(201).json({ puzzle });
});

app.delete('/api/admin/puzzles/:id', (req, res) => {
  const data = readDb();
  data.puzzles = data.puzzles.filter((p) => p.id !== req.params.id);
  writeDb(data);
  res.json({ deleted: true, id: req.params.id });
});

// Admin: Treasures CRUD
app.post('/api/admin/treasures', (req, res) => {
  const data = readDb();
  const treasure = {
    ...req.body,
    id: req.body?.id || `tr-${Date.now()}`,
    xp: Number(req.body?.xp || 100),
    coins: Number(req.body?.coins || 85),
    lat: Number(req.body?.lat || 37.7749),
    lng: Number(req.body?.lng || -122.4194),
  };
  data.treasures.unshift(treasure);
  writeDb(data);
  res.status(201).json({ treasure });
});

app.put('/api/admin/treasures/:id', (req, res) => {
  const data = readDb();
  const idx = data.treasures.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Treasure not found' });
  data.treasures[idx] = { ...data.treasures[idx], ...req.body, id: req.params.id };
  writeDb(data);
  res.json({ treasure: data.treasures[idx] });
});

app.delete('/api/admin/treasures/:id', (req, res) => {
  const data = readDb();
  data.treasures = data.treasures.filter((t) => t.id !== req.params.id);
  writeDb(data);
  res.json({ deleted: true, id: req.params.id });
});

// Admin: Analytics
app.get('/api/admin/analytics', (_req, res) => {
  const data = readDb();
  const allPlayers = data.users.length + data.demoPlayers.length;
  const totalTreasuresFound =
    data.users.reduce((sum, u) => sum + (u.collectedTreasures?.length || 0), 0) +
    data.demoPlayers.reduce((sum, p) => sum + (p.treasures || 0), 0);
  const totalCompletions =
    data.users.reduce((sum, u) => sum + (u.completedMissions?.length || 0), 0) +
    data.demoPlayers.reduce((sum, p) => sum + (p.missions || 0), 0);

  res.json({
    totalPlayers: allPlayers,
    registeredPlayers: data.users.map(sanitizeUser),
    totalMissions: data.missions.length,
    totalPuzzles: data.puzzles.length,
    totalTreasures: data.treasures.length,
    totalTreasuresFound,
    totalCompletions,
    recentCompletions: data.missionCompletions.slice(0, 15),
  });
});

app.listen(PORT, () => {
  console.log(`\n🧭 CITY QUEST API Server running at http://localhost:${PORT}`);
  console.log(`   Demo player: demo@cityquest.app / play`);
  console.log(`   Demo admin:  admin / questadmin2026\n`);
});
