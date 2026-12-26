export const ACHIEVEMENTS = [
  {
    id: 'first-treasure',
    title: 'First Treasure Hunter',
    description: 'Collect your very first city treasure.',
    gradient: 'from-yellow-300 via-amber-400 to-orange-500',
    icon: 'chest',
    target: 1,
    metric: 'treasures',
    xpBonus: 50,
  },
  {
    id: 'puzzle-master',
    title: 'Puzzle Master',
    description: 'Solve 5 brain-bending city challenges.',
    gradient: 'from-violet-400 via-purple-500 to-fuchsia-500',
    icon: 'brain',
    target: 5,
    metric: 'puzzles',
    xpBonus: 120,
  },
  {
    id: 'city-explorer',
    title: 'City Explorer',
    description: 'Explore or complete quests across 2+ cities.',
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    icon: 'map',
    target: 2,
    metric: 'cities',
    xpBonus: 100,
  },
  {
    id: 'mission-champion',
    title: 'Mission Champion',
    description: 'Complete 3 adventure missions.',
    gradient: 'from-teal-400 via-emerald-400 to-cyan-500',
    icon: 'trophy',
    target: 3,
    metric: 'missions',
    xpBonus: 150,
  },
  {
    id: 'ten-treasures',
    title: '10 Treasures Collected',
    description: 'Build a dazzling vault of 10 unique treasures.',
    gradient: 'from-rose-400 via-pink-500 to-orange-400',
    icon: 'gem',
    target: 10,
    metric: 'treasures',
    xpBonus: 250,
  },
  {
    id: 'legendary-hunter',
    title: 'Legendary Hunter',
    description: 'Discover a Legendary rarity treasure.',
    gradient: 'from-amber-300 via-yellow-400 to-rose-500',
    icon: 'crown',
    target: 1,
    metric: 'legendary',
    xpBonus: 300,
  },
  {
    id: 'mystery-sleuth',
    title: 'Mystery Sleuth',
    description: 'Complete a random Mystery City Mode quest.',
    gradient: 'from-cyan-400 via-teal-500 to-purple-500',
    icon: 'sparkles',
    target: 1,
    metric: 'mystery',
    xpBonus: 125,
  },
  {
    id: 'coin-collector',
    title: 'Golden Hoarder',
    description: 'Earn 500 or more total adventure coins.',
    gradient: 'from-yellow-400 via-orange-400 to-amber-500',
    icon: 'coin',
    target: 500,
    metric: 'coinsEarned',
    xpBonus: 100,
  },
];

export const getAchievementProgress = (player, treasures = []) => {
  const collectedIds = player?.collectedTreasures || [];
  const legendaryCount = collectedIds.filter((id) => {
    const t = treasures.find((item) => item.id === id);
    return t?.rarity === 'Legendary';
  }).length;

  const stats = {
    treasures: collectedIds.length,
    puzzles: (player?.solvedPuzzles || []).length,
    cities: (player?.visitedCities || ['san-francisco']).length,
    missions: (player?.completedMissions || []).length,
    legendary: legendaryCount,
    mystery: player?.mysteryCompleted || 0,
    coinsEarned: player?.totalCoinsEarned || player?.coins || 0,
  };

  return ACHIEVEMENTS.map((ach) => {
    const value = stats[ach.metric] || 0;
    const unlocked = (player?.unlockedAchievements || []).includes(ach.id) || value >= ach.target;
    const pct = Math.min(100, Math.round((value / ach.target) * 100));
    return { ...ach, value, unlocked, pct };
  });
};
