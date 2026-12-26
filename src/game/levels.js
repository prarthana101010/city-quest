// World definitions for CITY QUEST: Live 2D Action Treasure Hunt
// All coordinates are in world pixels (camera scrolls smoothly across the map).

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1120;

export const CITY_THEMES = {
  'san-francisco': {
    id: 'san-francisco',
    name: 'Sunny Park',
    cityLabel: 'San Francisco',
    grass: '#7EE081',
    grassAlt: '#6AD170',
    path: '#FDECC8',
    road: '#64748B',
    roadLine: '#FDE047',
    water: '#38BDF8',
    waterWave: '#BAE6FD',
    bridge: '#D97706',
    treeTop: ['#22C55E', '#16A34A', '#4ADE80'],
    buildingColors: ['#FF6B6B', '#3B82F6', '#F97316', '#8B5CF6', '#14B8A6'],
    roofTint: '#FFFBF2',
    accent: '#2563EB',
    skyGlow: '#FEF9C3',
    ambientEmoji: '🌼',
  },
  london: {
    id: 'london',
    name: 'Clockwork Piazza',
    cityLabel: 'London',
    grass: '#68D391',
    grassAlt: '#56C280',
    path: '#E2E8F0',
    road: '#475569',
    roadLine: '#FACC15',
    water: '#0EA5E9',
    waterWave: '#7DD3FC',
    bridge: '#B45309',
    treeTop: ['#10B981', '#059669', '#34D399'],
    buildingColors: ['#EF4444', '#6366F1', '#F59E0B', '#EC4899', '#0EA5E9'],
    roofTint: '#F8FAFC',
    accent: '#7C3AED',
    skyGlow: '#E0E7FF',
    ambientEmoji: '🍀',
  },
  tokyo: {
    id: 'tokyo',
    name: 'Lantern Gardens',
    cityLabel: 'Tokyo',
    grass: '#86EFAC',
    grassAlt: '#6EE7B7',
    path: '#FFEDD5',
    road: '#52525B',
    roadLine: '#FDE047',
    water: '#2DD4BF',
    waterWave: '#CCFBF1',
    bridge: '#E11D48',
    treeTop: ['#F9A8D4', '#F472B6', '#FBCFE8'], // Sakura blossoms!
    buildingColors: ['#FB7185', '#F97316', '#A855F7', '#06B6D4', '#FACC15'],
    roofTint: '#FFF7ED',
    accent: '#F97316',
    skyGlow: '#FCE7F3',
    ambientEmoji: '🌸',
  },
  'new-york': {
    id: 'new-york',
    name: 'Skyline Harbor',
    cityLabel: 'New York',
    grass: '#5EEAD4',
    grassAlt: '#4FD1C5',
    path: '#FEF3C7',
    road: '#4B5563',
    roadLine: '#FACC15',
    water: '#2563EB',
    waterWave: '#93C5FD',
    bridge: '#EA580C',
    treeTop: ['#34D399', '#10B981', '#6EE7B7'],
    buildingColors: ['#2563EB', '#F97316', '#14B8A6', '#F43F5E', '#8B5CF6'],
    roofTint: '#F0F9FF',
    accent: '#14B8A6',
    skyGlow: '#DBEAFE',
    ambientEmoji: '✨',
  },
};

const rng = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

// Shared layout generator creating fun open streets, parks, river + bridges, fountains & buildings
export function buildPlayableLevel({
  cityId = 'san-francisco',
  difficulty = 'Easy',
  title = 'Sunny Park Treasure Run',
  missionId = null,
  treasureId = null,
  xpReward = 150,
  coinReward = 120,
  isMystery = false,
  seed = 101,
}) {
  const theme = CITY_THEMES[cityId] || CITY_THEMES['san-francisco'];
  const rand = rng(seed);

  const isHard = difficulty === 'Hard';
  const isMedium = difficulty === 'Medium';

  const chestCount = isMystery ? 5 : isHard ? 5 : isMedium ? 4 : 3;
  const requiredKeys = isMystery ? 2 : isHard ? 2 : isMedium ? 1 : 1;
  const botCount = isMystery ? 5 : isHard ? 6 : isMedium ? 4 : 2;
  const scooterCount = isHard ? 4 : isMedium ? 3 : 2;
  const timeLimit = isMystery ? 95 : isHard ? 120 : isMedium ? 105 : 95;

  // Scenic horizontal river splitting middle-south with 3 wide wooden bridges
  const river = { x: 0, y: 510, w: WORLD_WIDTH, h: 100 };
  const bridges = [
    { x: 250, y: 494, w: 120, h: 132 },
    { x: 740, y: 494, w: 136, h: 132 },
    { x: 1230, y: 494, w: 120, h: 132 },
  ];

  // Sunny wide asphalt roads (north & south avenues) with crosswalks
  const roads = [
    { x: 0, y: 255, w: WORLD_WIDTH, h: 86, dir: 'h' },
    { x: 0, y: 805, w: WORLD_WIDTH, h: 86, dir: 'h' },
  ];

  // Decorative plaza walkways
  const plazas = [
    { x: 660, y: 70, w: 280, h: 155, name: 'Central Plaza' },
    { x: 640, y: 640, w: 320, h: 135, name: 'Fountain Square' },
  ];

  // Solid colorful buildings (player slides around them cleanly)
  const buildings = [
    { x: 70, y: 62, w: 150, h: 120, color: theme.buildingColors[0], label: 'CAFE' },
    { x: 350, y: 68, w: 145, h: 112, color: theme.buildingColors[1], label: 'SHOP' },
    { x: 1080, y: 62, w: 150, h: 120, color: theme.buildingColors[2], label: 'MUSEUM' },
    { x: 1360, y: 68, w: 155, h: 115, color: theme.buildingColors[3], label: 'BOOK' },
    { x: 85, y: 928, w: 165, h: 125, color: theme.buildingColors[4], label: 'MARKET' },
    { x: 420, y: 938, w: 150, h: 112, color: theme.buildingColors[0], label: 'BAKERY' },
    { x: 1040, y: 934, w: 155, h: 118, color: theme.buildingColors[1], label: 'ARCADE' },
    { x: 1345, y: 928, w: 165, h: 122, color: theme.buildingColors[2], label: 'TOWER' },
  ];

  // Centerpark fountain (solid circular obstacle)
  const fountains = [
    { x: 800, y: 148, r: 38 },
    { x: 800, y: 708, r: 42 },
  ];

  // Lush decorative trees (small solid trunk radius)
  const trees = [
    { x: 280, y: 140, r: 28 },
    { x: 560, y: 145, r: 26 },
    { x: 995, y: 150, r: 28 },
    { x: 1285, y: 142, r: 26 },
    { x: 155, y: 420, r: 30 },
    { x: 515, y: 418, r: 28 },
    { x: 1020, y: 420, r: 28 },
    { x: 1445, y: 418, r: 30 },
    { x: 170, y: 700, r: 28 },
    { x: 465, y: 695, r: 26 },
    { x: 1135, y: 698, r: 28 },
    { x: 1455, y: 700, r: 30 },
    { x: 325, y: 995, r: 26 },
    { x: 705, y: 985, r: 28 },
    { x: 905, y: 985, r: 26 },
    { x: 1265, y: 995, r: 28 },
  ];

  // Safe candidate spots for chests, keys, coins, power-ups
  const chestSpots = [
    { x: 140, y: 400 },
    { x: 1470, y: 415 },
    { x: 160, y: 710 },
    { x: 1465, y: 700 },
    { x: 800, y: 985 },
    { x: 300, y: 195 },
    { x: 1285, y: 205 },
    { x: 560, y: 710 },
    { x: 1045, y: 705 },
  ];

  // Deterministic shuffle with seed
  for (let i = chestSpots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [chestSpots[i], chestSpots[j]] = [chestSpots[j], chestSpots[i]];
  }

  const rarities = isMystery
    ? ['Rare', 'Epic', 'Epic', 'Legendary', 'Rare']
    : isHard
    ? ['Rare', 'Rare', 'Epic', 'Epic', 'Legendary']
    : isMedium
    ? ['Common', 'Rare', 'Rare', 'Epic']
    : ['Common', 'Common', 'Rare'];

  const chests = chestSpots.slice(0, chestCount).map((pt, i) => ({
    id: `chest-${i}`,
    x: pt.x,
    y: pt.y,
    rarity: rarities[i % rarities.length],
    locked: i >= chestCount - requiredKeys, // Last N chests require a golden key!
    opened: false,
    openAnim: 0,
    points: rarities[i % rarities.length] === 'Legendary' ? 400 : rarities[i % rarities.length] === 'Epic' ? 250 : rarities[i % rarities.length] === 'Rare' ? 160 : 100,
  }));

  // Golden Keys scattered across opposite sides
  const keyPool = [
    { x: 465, y: 420 },
    { x: 1120, y: 415 },
    { x: 340, y: 720 },
    { x: 1280, y: 720 },
    { x: 605, y: 165 },
    { x: 1000, y: 970 },
  ];
  const keys = keyPool.slice(0, requiredKeys).map((pt, i) => ({
    id: `key-${i}`,
    x: pt.x,
    y: pt.y,
    collected: false,
  }));

  // Power-ups (Boots, Magnet, Shield, Heart)
  const powerUps = [
    { id: 'pu-1', type: 'magnet', x: 560, y: 425, collected: false },
    { id: 'pu-2', type: 'boots', x: 1030, y: 155, collected: false },
    { id: 'pu-3', type: 'shield', x: 520, y: 695, collected: false },
    { id: 'pu-4', type: 'heart', x: 1185, y: 695, collected: false },
  ];

  // Sparkling collectible gold coins forming satisfying trails along roads, bridges & plazas
  const coins = [];
  let cid = 0;
  const addCoin = (x, y) => coins.push({ id: `c-${cid++}`, x, y, collected: false, phase: cid * 0.4 });

  // Bridge trails
  bridges.forEach((b) => {
    addCoin(b.x + b.w / 2, b.y + 24);
    addCoin(b.x + b.w / 2, b.y + b.h / 2);
    addCoin(b.x + b.w / 2, b.y + b.h - 24);
  });
  // Horizontal park trails
  for (let x = 220; x <= 1380; x += 145) {
    addCoin(x, 388);
    addCoin(x, 668);
  }
  // Fountain ring coins
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
    addCoin(800 + Math.cos(a) * 74, 148 + Math.sin(a) * 70);
  }
  // Upper plaza arc
  for (let x = 670; x <= 930; x += 65) {
    addCoin(x, 960);
  }

  // Playful Patrol Bots guarding parks (smooth back-and-forth routes)
  const botTemplates = [
    { x: 350, y: 430, axis: 'x', range: 150, speed: 95 },
    { x: 1210, y: 430, axis: 'x', range: 155, speed: 105 },
    { x: 375, y: 715, axis: 'x', range: 140, speed: 110 },
    { x: 1205, y: 715, axis: 'x', range: 150, speed: 115 },
    { x: 640, y: 155, axis: 'y', range: 52, speed: 90 },
    { x: 960, y: 965, axis: 'x', range: 135, speed: 125 },
  ];
  const bots = botTemplates.slice(0, botCount).map((b, i) => ({
    id: `bot-${i}`,
    startX: b.x,
    startY: b.y,
    x: b.x,
    y: b.y,
    axis: b.axis,
    range: b.range,
    speed: b.speed * (isHard ? 1.25 : isMedium ? 1.08 : 0.9),
    dir: i % 2 === 0 ? 1 : -1,
    r: 18,
  }));

  // Colorful Delivery Scooters zooming across road lanes
  const scooters = [];
  for (let i = 0; i < scooterCount; i++) {
    const roadIdx = i % roads.length;
    const road = roads[roadIdx];
    const goingRight = i % 2 === 0;
    scooters.push({
      id: `sc-${i}`,
      x: 150 + i * 380,
      y: goingRight ? road.y + 62 : road.y + 24,
      speed: (goingRight ? 1 : -1) * (190 + i * 28) * (isHard ? 1.25 : isMedium ? 1.05 : 0.85),
      color: ['#FF6B6B', '#FACC15', '#38BDF8', '#A855F7'][i % 4],
      w: 48,
      h: 24,
    });
  }

  return {
    id: missionId || `zone-${cityId}-${difficulty}-${seed}`,
    title,
    cityId,
    difficulty,
    missionId,
    treasureId,
    xpReward,
    coinReward,
    isMystery,
    theme,
    worldW: WORLD_WIDTH,
    worldH: WORLD_HEIGHT,
    spawn: { x: 800, y: 425 },
    timeLimit,
    river,
    bridges,
    roads,
    plazas,
    buildings,
    fountains,
    trees,
    chests,
    keys,
    powerUps,
    coins,
    bots,
    scooters,
  };
}
