import {
  loadLocalGameData,
  saveLocalGameData,
  loadLocalUsers,
  saveLocalUsers,
  loadCompletions,
  saveCompletions,
} from './storage.js';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function tryFetch(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.error || `API ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

export const api = {
  async bootstrap() {
    try {
      const remote = await tryFetch('/bootstrap');
      saveLocalGameData(remote);
      return { ...remote, backendConnected: true };
    } catch {
      return { ...loadLocalGameData(), backendConnected: false };
    }
  },

  async signup({ username, email, password, avatarId }) {
    try {
      const res = await tryFetch('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ username, email, password, avatarId }),
      });
      return res;
    } catch (err) {
      if (err.status === 400 || err.status === 409) throw err;
      // Local fallback mode
      const users = loadLocalUsers();
      const cleanName = String(username || '').trim();
      const cleanEmail = String(email || `${cleanName.toLowerCase()}@cityquest.app`).trim().toLowerCase();
      if (cleanName.length < 2) throw new Error('Username must be at least 2 characters.');
      if (users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase())) {
        throw new Error('Username is already taken. Try another explorer name!');
      }
      const newUser = {
        id: `plr-${Date.now()}`,
        username: cleanName,
        email: cleanEmail,
        password: String(password || 'play'),
        avatarId: avatarId || 'explorer',
        xp: 0,
        dailyXp: 0,
        weeklyXp: 0,
        coins: 100,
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
      saveLocalUsers([...users, newUser]);
      const { password: _pw, ...safe } = newUser;
      return { user: safe, token: `local-${newUser.id}` };
    }
  },

  async login({ identifier, password }) {
    try {
      const res = await tryFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      return res;
    } catch (err) {
      if (err.status === 401) throw err;
      const users = loadLocalUsers();
      const key = String(identifier || '').trim().toLowerCase();
      const found = users.find(
        (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
      );
      if (!found || (password && found.password !== String(password))) {
        throw new Error('Invalid explorer credentials. Try demo@cityquest.app / play');
      }
      const { password: _pw, ...safe } = found;
      return { user: safe, token: `local-${found.id}` };
    }
  },

  async adminLogin({ username, password }) {
    try {
      return await tryFetch('/auth/admin-login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    } catch (err) {
      if (err.status === 401) throw err;
      const key = String(username || '').trim().toLowerCase();
      if ((key === 'admin' || key === 'admin@cityquest.app') && password === 'questadmin2026') {
        return {
          admin: { username: 'QuestMaster Admin', email: 'admin@cityquest.app', role: 'admin' },
          token: 'local-admin-token',
        };
      }
      throw new Error('Invalid admin credentials. Use admin / questadmin2026');
    }
  },

  async syncPlayer(player, newMissionRecord = null) {
    // Always persist locally first for instant reliability
    const users = loadLocalUsers();
    const idx = users.findIndex((u) => u.id === player.id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...player };
    } else {
      users.push({ ...player, password: 'play' });
    }
    saveLocalUsers(users);

    if (newMissionRecord) {
      const comps = loadCompletions();
      saveCompletions([newMissionRecord, ...comps].slice(0, 40));
    }

    try {
      await tryFetch(`/players/${player.id}`, {
        method: 'PUT',
        body: JSON.stringify(player),
      });
    } catch {
      // Offline / static demo mode continues smoothly
    }
  },

  async fetchLeaderboard(scope = 'global', currentPlayer = null, demoPlayers = []) {
    try {
      const res = await tryFetch(`/leaderboard?scope=${encodeURIComponent(scope)}`);
      return res.players;
    } catch {
      const users = loadLocalUsers();
      const merged = [
        ...demoPlayers.map((p) => ({ ...p, isDemo: true })),
        ...users.map((u) => ({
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
      if (currentPlayer && !merged.some((m) => m.id === currentPlayer.id)) {
        merged.push({
          id: currentPlayer.id,
          username: currentPlayer.username,
          avatarId: currentPlayer.avatarId,
          xp: currentPlayer.xp || 0,
          dailyXp: currentPlayer.dailyXp || 0,
          weeklyXp: currentPlayer.weeklyXp || 0,
          treasures: (currentPlayer.collectedTreasures || []).length,
          missions: (currentPlayer.completedMissions || []).length,
          isFriend: true,
          city: currentPlayer.visitedCities?.[0] || 'San Francisco',
          isDemo: false,
        });
      }
      const sortKey = scope === 'daily' ? 'dailyXp' : scope === 'weekly' ? 'weeklyXp' : 'xp';
      return merged
        .filter((p) => (scope === 'friends' ? p.isFriend : true))
        .sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0))
        .map((p, i) => ({ ...p, rank: i + 1, score: p[sortKey] || 0 }));
    }
  },

  async saveMission(mission, isEdit = false) {
    try {
      const res = await tryFetch(
        isEdit ? `/admin/missions/${mission.id}` : '/admin/missions',
        { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(mission) }
      );
      return res.mission;
    } catch {
      return mission;
    }
  },

  async deleteMission(id) {
    try {
      await tryFetch(`/admin/missions/${id}`, { method: 'DELETE' });
    } catch {
      // Handled in local state
    }
  },

  async savePuzzle(puzzle) {
    try {
      const res = await tryFetch('/admin/puzzles', {
        method: 'POST',
        body: JSON.stringify(puzzle),
      });
      return res.puzzle;
    } catch {
      return puzzle;
    }
  },

  async saveTreasure(treasure, isEdit = false) {
    try {
      const res = await tryFetch(
        isEdit ? `/admin/treasures/${treasure.id}` : '/admin/treasures',
        { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(treasure) }
      );
      return res.treasure;
    } catch {
      return treasure;
    }
  },

  async deleteTreasure(id) {
    try {
      await tryFetch(`/admin/treasures/${id}`, { method: 'DELETE' });
    } catch {
      // Handled in local state
    }
  },

  async fetchAnalytics(localData) {
    try {
      return await tryFetch('/admin/analytics');
    } catch {
      const users = loadLocalUsers();
      const comps = loadCompletions();
      const demo = localData?.demoPlayers || [];
      return {
        totalPlayers: users.length + demo.length,
        registeredPlayers: users,
        totalMissions: localData?.missions?.length || 0,
        totalPuzzles: localData?.puzzles?.length || 0,
        totalTreasures: localData?.treasures?.length || 0,
        totalTreasuresFound:
          users.reduce((s, u) => s + (u.collectedTreasures?.length || 0), 0) +
          demo.reduce((s, p) => s + (p.treasures || 0), 0),
        totalCompletions:
          users.reduce((s, u) => s + (u.completedMissions?.length || 0), 0) +
          demo.reduce((s, p) => s + (p.missions || 0), 0),
        recentCompletions: comps.slice(0, 15),
      };
    }
  },
};
