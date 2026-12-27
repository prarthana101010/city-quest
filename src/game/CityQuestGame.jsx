import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  Trophy,
  Heart,
  KeyRound,
  Sparkles,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { buildPlayableLevel, CITY_THEMES } from './levels.js';
import { getAvatarById } from '../data/avatars.js';
import ConfettiBurst from '../components/common/ConfettiBurst.jsx';
import { enterFullscreen, exitFullscreen, isFullscreenActive } from '../utils/fullscreen.js';

const RARITY_GLOW = {
  Common: '#14B8A6',
  Rare: '#3B82F6',
  Epic: '#A855F7',
  Legendary: '#FACC15',
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const circleRectHit = (cx, cy, cr, rx, ry, rw, rh) => {
  const nearX = clamp(cx, rx, rx + rw);
  const nearY = clamp(cy, ry, ry + rh);
  const dx = cx - nearX;
  const dy = cy - nearY;
  return dx * dx + dy * dy < cr * cr;
};

const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

export default function CityQuestGame({
  config, // { cityId, difficulty, title, missionId, treasureId, xpReward, coinReward, isMystery, seed }
  playerAvatarId = 'explorer',
  playerName = 'Explorer',
  soundEnabled = true,
  onToggleSound,
  onExit,
  onSelectCity,
  onComplete, // ({ xpEarned, coinsEarned, score, chestsOpened, stars, missionId, treasureId, cityId, isMystery })
  playFx,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef(null);
  const keysRef = useRef({});
  const touchDirRef = useRef({ x: 0, y: 0 });
  const lastTimeRef = useRef(0);
  const hudTickRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  const playFxRef = useRef(playFx);
  const avatarRef = useRef(getAvatarById(playerAvatarId));

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    playFxRef.current = playFx;
  }, [playFx]);
  useEffect(() => {
    avatarRef.current = getAvatarById(playerAvatarId);
  }, [playerAvatarId]);

  const [cityId, setCityId] = useState(config?.cityId || 'san-francisco');
  const [difficulty, setDifficulty] = useState(config?.difficulty || 'Easy');
  const [phase, setPhase] = useState('ready'); // ready | playing | paused | victory | gameover
  const [isFs, setIsFs] = useState(() => isFullscreenActive());
  const [hud, setHud] = useState({
    score: 0,
    coins: 0,
    keys: 0,
    chestsOpened: 0,
    chestsTotal: 3,
    lives: 3,
    timeLeft: 95,
    combo: 1,
    dashPct: 100,
    magnetSec: 0,
    bootsSec: 0,
    shield: false,
    stars: 3,
    xpEarned: 0,
    coinsEarned: 0,
  });

  const avatar = getAvatarById(playerAvatarId);

  const initLevel = useCallback(
    (targetCity = cityId, targetDiff = difficulty, nextSeed = null) => {
      const level = buildPlayableLevel({
        cityId: targetCity,
        difficulty: targetDiff,
        title: config?.title || `${CITY_THEMES[targetCity]?.name || 'Sunny Park'} Quest`,
        missionId: config?.missionId || null,
        treasureId: config?.treasureId || null,
        xpReward: config?.xpReward || (targetDiff === 'Hard' ? 320 : targetDiff === 'Medium' ? 210 : 140),
        coinReward: config?.coinReward || (targetDiff === 'Hard' ? 260 : targetDiff === 'Medium' ? 170 : 110),
        isMystery: Boolean(config?.isMystery),
        seed: nextSeed ?? config?.seed ?? Date.now() % 100000,
      });

      stateRef.current = {
        level,
        player: {
          x: level.spawn.x,
          y: level.spawn.y,
          r: 18,
          vx: 0,
          vy: 0,
          facingX: 0,
          facingY: 1,
          walkT: 0,
          lives: 3,
          invuln: 0,
          dashTime: 0,
          dashCooldown: 0,
          dashDirX: 1,
          dashDirY: 0,
          magnetTime: 0,
          bootsTime: 0,
          shield: false,
          keys: 0,
          coins: 0,
        },
        cam: { x: level.spawn.x - 400, y: level.spawn.y - 260 },
        score: 0,
        combo: 1,
        comboTimer: 0,
        timeLeft: level.timeLimit,
        elapsed: 0,
        shake: 0,
        particles: [],
        popups: [],
        status: 'ready',
        reported: false,
      };

      setHud({
        score: 0,
        coins: 0,
        keys: 0,
        chestsOpened: 0,
        chestsTotal: level.chests.length,
        lives: 3,
        timeLeft: level.timeLimit,
        combo: 1,
        dashPct: 100,
        magnetSec: 0,
        bootsSec: 0,
        shield: false,
        stars: 3,
        xpEarned: 0,
        coinsEarned: 0,
      });
    },
    [cityId, difficulty, config]
  );

  useEffect(() => {
    initLevel(cityId, difficulty);
    setPhase('ready');
  }, [config?.missionId, config?.isMystery, config?.seed]);

  const spawnParticles = (st, x, y, color, count = 12, speed = 150) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.8);
      st.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.85,
        r: 3 + Math.random() * 4.5,
        color,
      });
    }
  };

  const addPopup = (st, x, y, text, color = '#FACC15', size = 18) => {
    st.popups.push({ x, y, text, color, size, life: 1.0, maxLife: 1.0 });
  };

  const triggerDash = useCallback(() => {
    const st = stateRef.current;
    if (!st || st.status !== 'playing') return;
    const p = st.player;
    if (p.dashCooldown > 0) return;

    const k = keysRef.current;
    let dx = touchDirRef.current.x;
    let dy = touchDirRef.current.y;
    if (k.ArrowLeft || k.KeyA) dx -= 1;
    if (k.ArrowRight || k.KeyD) dx += 1;
    if (k.ArrowUp || k.KeyW) dy -= 1;
    if (k.ArrowDown || k.KeyS) dy += 1;
    const mag = Math.hypot(dx, dy);
    if (mag > 0.01) {
      p.dashDirX = dx / mag;
      p.dashDirY = dy / mag;
    } else {
      const fmag = Math.hypot(p.facingX, p.facingY) || 1;
      p.dashDirX = p.facingX / fmag;
      p.dashDirY = p.facingY / fmag;
    }
    p.dashTime = 0.2;
    p.dashCooldown = 1.15;
    p.invuln = Math.max(p.invuln, 0.24);
    spawnParticles(st, p.x, p.y, '#38BDF8', 14, 170);
    addPopup(st, p.x, p.y - 26, 'DASH!', '#38BDF8', 15);
    playFxRef.current?.('click');
  }, [playFx]);

  const startGame = () => {
    if (!stateRef.current) initLevel(cityId, difficulty);
    stateRef.current.status = 'playing';
    setPhase('playing');
    enterFullscreen();
    playFxRef.current?.('coin');
  };

  const handleExit = useCallback(() => {
    exitFullscreen();
    onExit?.();
  }, [onExit]);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreenActive()) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, []);

  useEffect(() => {
    // Enter native immersive status-bar-free mode when mounting game screen
    enterFullscreen();
    const onFsChange = () => setIsFs(isFullscreenActive());
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      exitFullscreen();
    };
  }, []);

  const togglePause = useCallback(() => {
    const st = stateRef.current;
    if (!st) return;
    if (st.status === 'playing') {
      st.status = 'paused';
      setPhase('paused');
    } else if (st.status === 'paused') {
      st.status = 'playing';
      setPhase('playing');
      lastTimeRef.current = performance.now();
    }
  }, []);

  const restartGame = (newCity = cityId, newDiff = difficulty, freshSeed = true) => {
    setCityId(newCity);
    setDifficulty(newDiff);
    if (onSelectCity && newCity !== cityId) onSelectCity(newCity);
    initLevel(newCity, newDiff, freshSeed ? Math.floor(Math.random() * 99999) : 101);
    stateRef.current.status = 'playing';
    setPhase('playing');
    lastTimeRef.current = performance.now();
    playFxRef.current?.('click');
  };

  // Keyboard listener
  useEffect(() => {
    const onDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (stateRef.current?.status === 'ready') {
          startGame();
        } else {
          triggerDash();
        }
      } else if (e.code === 'KeyP') {
        togglePause();
      } else if (e.code === 'KeyM') {
        onToggleSound?.();
      } else if (e.code === 'KeyR' && (stateRef.current?.status === 'victory' || stateRef.current?.status === 'gameover')) {
        restartGame();
      }
    };

    const onUp = (e) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onDown, { passive: false });
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [triggerDash, togglePause, onToggleSound]);

  // Collision check against solid world objects (water except bridges, buildings, fountains, tree trunks)
  const isBlocked = (level, x, y, r) => {
    if (x - r < 18 || x + r > level.worldW - 18 || y - r < 18 || y + r > level.worldH - 18) {
      return true;
    }
    // River check (walkable only across bridges)
    const onBridge = level.bridges.some(
      (b) => x > b.x + 8 && x < b.x + b.w - 8 && y > b.y && y < b.y + b.h
    );
    if (!onBridge && circleRectHit(x, y, r, level.river.x, level.river.y + 8, level.river.w, level.river.h - 16)) {
      return true;
    }
    // Buildings
    for (const b of level.buildings) {
      if (circleRectHit(x, y, r, b.x, b.y, b.w, b.h)) return true;
    }
    // Fountains
    for (const f of level.fountains) {
      if (dist(x, y, f.x, f.y) < r + f.r - 4) return true;
    }
    // Tree trunks (smaller than canopy so walking under foliage feels great!)
    for (const t of level.trees) {
      if (dist(x, y, t.x, t.y + 8) < r + 10) return true;
    }
    return false;
  };

  // Main 60fps simulation + renderer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      if (!wrapRef.current || !canvas) return;
      const rect = wrapRef.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(320, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    document.addEventListener('fullscreenchange', resize);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && wrapRef.current) {
      ro = new ResizeObserver(resize);
      ro.observe(wrapRef.current);
    }

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - (lastTimeRef.current || now)) / 1000));
      lastTimeRef.current = now;

      const st = stateRef.current;
      const rect = wrapRef.current?.getBoundingClientRect();
      const viewW = rect?.width || 800;
      const viewH = rect?.height || 520;

      if (st) {
        if (st.status === 'playing') {
          update(st, dt, viewW, viewH);
        } else {
          // Gentle ambient camera idle look on ready screen
          const targetCamX = clamp(st.player.x - viewW / 2, 0, Math.max(0, st.level.worldW - viewW));
          const targetCamY = clamp(st.player.y - viewH / 2, 0, Math.max(0, st.level.worldH - viewH));
          st.cam.x += (targetCamX - st.cam.x) * 0.1;
          st.cam.y += (targetCamY - st.cam.y) * 0.1;
          st.elapsed += dt;
        }
        render(ctx, st, viewW, viewH, avatarRef.current);

        hudTickRef.current += dt;
        if (hudTickRef.current > 0.08 && (st.status === 'playing' || st.status === 'ready')) {
          hudTickRef.current = 0;
          const opened = st.level.chests.filter((c) => c.opened).length;
          setHud((prev) => ({
            ...prev,
            score: Math.floor(st.score),
            coins: st.player.coins,
            keys: st.player.keys,
            chestsOpened: opened,
            chestsTotal: st.level.chests.length,
            lives: st.player.lives,
            timeLeft: Math.ceil(st.timeLeft),
            combo: st.combo,
            dashPct: Math.round(clamp(1 - st.player.dashCooldown / 1.15, 0, 1) * 100),
            magnetSec: Math.ceil(st.player.magnetTime),
            bootsSec: Math.ceil(st.player.bootsTime),
            shield: st.player.shield,
          }));
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    const damagePlayer = (st, sourceX, sourceY, label) => {
      const p = st.player;
      if (p.invuln > 0) return;
      if (p.shield) {
        p.shield = false;
        p.invuln = 1.1;
        spawnParticles(st, p.x, p.y, '#38BDF8', 18, 210);
        addPopup(st, p.x, p.y - 28, 'SHIELD SAVED!', '#38BDF8', 17);
        st.shake = 0.2;
        playFxRef.current?.('coin');
        return;
      }
      p.lives -= 1;
      p.invuln = 1.5;
      st.combo = 1;
      st.comboTimer = 0;
      st.shake = 0.35;
      spawnParticles(st, p.x, p.y, '#FF6B6B', 20, 220);
      addPopup(st, p.x, p.y - 30, label || 'OUCH!', '#FF6B6B', 20);
      playFxRef.current?.('wrong');

      // Friendly knockback away from hazard
      const ang = Math.atan2(p.y - sourceY, p.x - sourceX);
      const kx = p.x + Math.cos(ang) * 32;
      const ky = p.y + Math.sin(ang) * 32;
      if (!isBlocked(st.level, kx, ky, p.r)) {
        p.x = kx;
        p.y = ky;
      }

      if (p.lives <= 0) {
        st.status = 'gameover';
        setPhase('gameover');
        setHud((h) => ({ ...h, lives: 0, score: Math.floor(st.score) }));
      }
    };

    const update = (st, dt, viewW, viewH) => {
      const { level, player: p } = st;
      st.elapsed += dt;
      st.timeLeft = Math.max(0, st.timeLeft - dt);
      if (st.timeLeft <= 0) {
        st.status = 'gameover';
        setPhase('gameover');
        return;
      }

      if (p.invuln > 0) p.invuln -= dt;
      if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
      if (p.magnetTime > 0) p.magnetTime = Math.max(0, p.magnetTime - dt);
      if (p.bootsTime > 0) p.bootsTime = Math.max(0, p.bootsTime - dt);
      if (st.shake > 0) st.shake = Math.max(0, st.shake - dt);
      if (st.comboTimer > 0) {
        st.comboTimer -= dt;
        if (st.comboTimer <= 0) st.combo = 1;
      }

      // Movement vector (Keyboard + Touch D-pad)
      const k = keysRef.current;
      let mx = touchDirRef.current.x;
      let my = touchDirRef.current.y;
      if (k.ArrowLeft || k.KeyA) mx -= 1;
      if (k.ArrowRight || k.KeyD) mx += 1;
      if (k.ArrowUp || k.KeyW) my -= 1;
      if (k.ArrowDown || k.KeyS) my += 1;

      const baseSpeed = p.bootsTime > 0 ? 335 : 245;

      if (p.dashTime > 0) {
        p.dashTime -= dt;
        p.vx = p.dashDirX * 560;
        p.vy = p.dashDirY * 560;
        if (Math.random() < 0.7) {
          spawnParticles(st, p.x, p.y + 8, '#7DD3FC', 2, 60);
        }
      } else {
        const mag = Math.hypot(mx, my);
        if (mag > 0.01) {
          mx /= mag;
          my /= mag;
          p.facingX = mx;
          p.facingY = my;
          p.vx = mx * baseSpeed;
          p.vy = my * baseSpeed;
          p.walkT += dt * (p.bootsTime > 0 ? 15 : 11);
          if (Math.random() < 0.14) {
            st.particles.push({
              x: p.x + (Math.random() - 0.5) * 10,
              y: p.y + 14,
              vx: -mx * 20,
              vy: -my * 20,
              life: 0.25,
              maxLife: 0.25,
              r: 3.5,
              color: p.bootsTime > 0 ? '#FACC15' : '#FFFFFF',
            });
          }
        } else {
          p.vx = 0;
          p.vy = 0;
        }
      }

      // Slide cleanly along X then Y
      const nx = p.x + p.vx * dt;
      if (!isBlocked(level, nx, p.y, p.r)) p.x = nx;
      const ny = p.y + p.vy * dt;
      if (!isBlocked(level, p.x, ny, p.r)) p.y = ny;

      // Smooth camera follow
      const tCamX = clamp(p.x - viewW / 2, 0, Math.max(0, level.worldW - viewW));
      const tCamY = clamp(p.y - viewH / 2, 0, Math.max(0, level.worldH - viewH));
      st.cam.x += (tCamX - st.cam.x) * Math.min(1, dt * 8);
      st.cam.y += (tCamY - st.cam.y) * Math.min(1, dt * 8);

      // Coins pickup (with magnetic pull!)
      const pullRadius = p.magnetTime > 0 ? 190 : 54;
      for (const c of level.coins) {
        if (c.collected) continue;
        const d = dist(p.x, p.y, c.x, c.y);
        if (d < pullRadius) {
          const pullSpeed = p.magnetTime > 0 ? 440 : 180;
          c.x += ((p.x - c.x) / (d || 1)) * pullSpeed * dt;
          c.y += ((p.y - c.y) / (d || 1)) * pullSpeed * dt;
        }
        if (d < p.r + 14) {
          c.collected = true;
          p.coins += 1;
          st.combo = Math.min(5, st.combo + (st.comboTimer > 0 ? 1 : 0));
          st.comboTimer = 2.6;
          const pts = 15 * st.combo;
          st.score += pts;
          spawnParticles(st, c.x, c.y, '#FACC15', 7, 110);
          addPopup(st, c.x, c.y - 12, st.combo >= 3 ? `+${pts} x${st.combo}!` : `+${pts}`, '#FDE047', 14);
          playFxRef.current?.('coin');
        }
      }

      // Keys pickup
      for (const keyItem of level.keys) {
        if (keyItem.collected) continue;
        if (dist(p.x, p.y, keyItem.x, keyItem.y) < p.r + 22) {
          keyItem.collected = true;
          p.keys += 1;
          st.score += 120;
          spawnParticles(st, keyItem.x, keyItem.y, '#FDE047', 16, 170);
          addPopup(st, keyItem.x, keyItem.y - 20, 'KEY FOUND! 🔑', '#FDE047', 17);
          playFxRef.current?.('correct');
        }
      }

      // Power-ups pickup
      for (const pu of level.powerUps) {
        if (pu.collected) continue;
        if (dist(p.x, p.y, pu.x, pu.y) < p.r + 20) {
          pu.collected = true;
          st.score += 60;
          if (pu.type === 'magnet') {
            p.magnetTime = 7.5;
            addPopup(st, pu.x, pu.y - 18, 'MAGNET! 🧲', '#EC4899', 17);
            spawnParticles(st, pu.x, pu.y, '#EC4899', 14, 150);
          } else if (pu.type === 'boots') {
            p.bootsTime = 6.5;
            addPopup(st, pu.x, pu.y - 18, 'TURBO SPEED! ⚡', '#FACC15', 17);
            spawnParticles(st, pu.x, pu.y, '#FACC15', 14, 150);
          } else if (pu.type === 'shield') {
            p.shield = true;
            addPopup(st, pu.x, pu.y - 18, 'SHIELD ON! 🛡️', '#38BDF8', 17);
            spawnParticles(st, pu.x, pu.y, '#38BDF8', 14, 150);
          } else if (pu.type === 'heart') {
            p.lives = Math.min(3, p.lives + 1);
            addPopup(st, pu.x, pu.y - 18, '+1 HEART! ❤️', '#FB7185', 17);
            spawnParticles(st, pu.x, pu.y, '#FB7185', 14, 150);
          }
          playFxRef.current?.('correct');
        }
      }

      // Treasure Chests unlocking
      let openedCount = 0;
      for (const ch of level.chests) {
        if (ch.opened) {
          ch.openAnim = Math.min(1, ch.openAnim + dt * 4);
          openedCount += 1;
          continue;
        }
        const d = dist(p.x, p.y, ch.x, ch.y);
        const interactRange = k.KeyE || k.Enter ? 66 : 44;
        if (d < interactRange) {
          if (ch.locked) {
            if (p.keys > 0) {
              p.keys -= 1;
              ch.locked = false;
              ch.opened = true;
              openedCount += 1;
              st.score += ch.points + 80;
              st.shake = 0.2;
              spawnParticles(st, ch.x, ch.y, RARITY_GLOW[ch.rarity] || '#FACC15', 26, 230);
              addPopup(st, ch.x, ch.y - 26, `UNLOCKED ${ch.rarity.toUpperCase()}!`, '#FEF08A', 18);
              playFxRef.current?.('treasure');
            } else if (!ch.warnCooldown || st.elapsed > ch.warnCooldown) {
              ch.warnCooldown = st.elapsed + 1.4;
              addPopup(st, ch.x, ch.y - 28, 'NEED A 🔑 KEY!', '#FB923C', 15);
              playFxRef.current?.('wrong');
            }
          } else {
            ch.opened = true;
            openedCount += 1;
            st.score += ch.points;
            st.shake = 0.14;
            spawnParticles(st, ch.x, ch.y, RARITY_GLOW[ch.rarity] || '#FACC15', 22, 200);
            addPopup(st, ch.x, ch.y - 24, `+${ch.points} ${ch.rarity}!`, '#FEF08A', 17);
            playFxRef.current?.('treasure');
          }
        }
      }

      // Check Victory!
      if (openedCount >= level.chests.length && !st.reported) {
        st.reported = true;
        st.status = 'victory';
        const timeBonus = Math.floor(st.timeLeft * 5);
        st.score += timeBonus;
        const stars = p.lives >= 3 && st.timeLeft > level.timeLimit * 0.35 ? 3 : p.lives >= 2 ? 2 : 1;
        const xpEarned = level.xpReward + stars * 40 + (level.isMystery ? 60 : 0);
        const coinsEarned = level.coinReward + p.coins * 3 + stars * 20;

        setPhase('victory');
        setHud((h) => ({
          ...h,
          chestsOpened: openedCount,
          score: Math.floor(st.score),
          stars,
          xpEarned,
          coinsEarned,
        }));
        playFxRef.current?.('treasure');
        onCompleteRef.current?.({
          xpEarned,
          coinsEarned,
          score: Math.floor(st.score),
          chestsOpened: openedCount,
          stars,
          missionId: level.missionId,
          treasureId: level.treasureId,
          cityId: level.cityId,
          isMystery: level.isMystery,
          title: level.title,
        });
      }

      // Patrol Bots movement & collision
      for (const b of level.bots) {
        if (b.axis === 'x') {
          b.x += b.dir * b.speed * dt;
          if (Math.abs(b.x - b.startX) > b.range) b.dir *= -1;
        } else {
          b.y += b.dir * b.speed * dt;
          if (Math.abs(b.y - b.startY) > b.range) b.dir *= -1;
        }
        if (dist(p.x, p.y, b.x, b.y) < p.r + b.r - 3) {
          damagePlayer(st, b.x, b.y, 'ZAPPED! -1❤️');
        }
      }

      // Scooters traffic movement & collision
      for (const s of level.scooters) {
        s.x += s.speed * dt;
        if (s.speed > 0 && s.x > level.worldW + 60) s.x = -60;
        if (s.speed < 0 && s.x < -60) s.x = level.worldW + 60;
        if (circleRectHit(p.x, p.y, p.r - 2, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h)) {
          damagePlayer(st, s.x, s.y, 'BEEP! -1❤️');
        }
      }

      // Particles update
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const pt = st.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        pt.life -= dt;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }

      // Floating text popups
      for (let i = st.popups.length - 1; i >= 0; i--) {
        const pop = st.popups[i];
        pop.y -= 42 * dt;
        pop.life -= dt;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }
    };

    const render = (ctx, st, viewW, viewH, heroAvatar) => {
      const { level, player: p, cam } = st;
      const th = level.theme;
      const t = st.elapsed;

      ctx.save();
      // Subtle screen shake
      const sx = st.shake > 0 ? (Math.random() - 0.5) * 12 : 0;
      const sy = st.shake > 0 ? (Math.random() - 0.5) * 12 : 0;
      ctx.translate(-Math.round(cam.x + sx), -Math.round(cam.y + sy));

      // Sunny checkered park grass
      ctx.fillStyle = th.grass;
      ctx.fillRect(0, 0, level.worldW, level.worldH);
      ctx.fillStyle = th.grassAlt;
      const tile = 80;
      for (let x = 0; x < level.worldW; x += tile) {
        for (let y = 0; y < level.worldH; y += tile) {
          if (((x / tile) + (y / tile)) % 2 === 0) {
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }

      // Plazas
      for (const pl of level.plazas) {
        ctx.fillStyle = th.path;
        ctx.beginPath();
        ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Asphalt roads with crosswalks
      for (const r of level.roads) {
        ctx.fillStyle = th.road;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        // Sidewalk borders
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(r.x, r.y - 6, r.w, 6);
        ctx.fillRect(r.x, r.y + r.h, r.w, 6);
        // Dashed lane markings
        ctx.fillStyle = th.roadLine;
        for (let x = 20; x < r.w; x += 64) {
          ctx.fillRect(x, r.y + r.h / 2 - 3, 34, 6);
        }
        // Bright crosswalk stripes matching bridges
        ctx.fillStyle = '#FFFFFF';
        [310, 808, 1290].forEach((cx) => {
          for (let wy = r.y + 8; wy < r.y + r.h - 6; wy += 16) {
            ctx.fillRect(cx - 26, wy, 52, 8);
          }
        });
      }

      // Winding animated river
      ctx.fillStyle = th.water;
      ctx.fillRect(level.river.x, level.river.y, level.river.w, level.river.h);
      ctx.fillStyle = th.waterWave;
      for (let x = -40; x < level.worldW + 40; x += 90) {
        const waveX = x + ((t * 36) % 90);
        ctx.fillRect(waveX, level.river.y + 24, 40, 5);
        ctx.fillRect(waveX + 30, level.river.y + 66, 36, 5);
      }

      // Wooden bridges
      for (const b of level.bridges) {
        ctx.fillStyle = 'rgba(15,23,42,0.2)';
        ctx.fillRect(b.x + 6, b.y + 10, b.w, b.h - 10);
        ctx.fillStyle = th.bridge;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 10);
        ctx.fill();
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Planks
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 2;
        for (let py = b.y + 16; py < b.y + b.h - 8; py += 16) {
          ctx.beginPath();
          ctx.moveTo(b.x + 8, py);
          ctx.lineTo(b.x + b.w - 8, py);
          ctx.stroke();
        }
      }

      // Fountains
      for (const f of level.fountains) {
        ctx.fillStyle = 'rgba(15,23,42,0.16)';
        ctx.beginPath();
        ctx.arc(f.x + 4, f.y + 6, f.r + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r - 8, 0, Math.PI * 2);
        ctx.fill();
        // Animated splash ripple
        const rip = 10 + ((t * 22) % (f.r - 16));
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, rip, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 7 + Math.sin(t * 8) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Coins
      for (const c of level.coins) {
        if (c.collected) continue;
        const bob = Math.sin(t * 4.5 + c.phase) * 3;
        const spinW = 6 + Math.abs(Math.cos(t * 4 + c.phase)) * 4;
        ctx.fillStyle = 'rgba(15,23,42,0.16)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 11, 7, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + bob, spinW, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.ellipse(c.x - 1, c.y + bob - 2, spinW * 0.4, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Power-Ups
      for (const pu of level.powerUps) {
        if (pu.collected) continue;
        const bob = Math.sin(t * 4 + pu.x) * 4;
        const bgMap = { magnet: '#EC4899', boots: '#F59E0B', shield: '#0EA5E9', heart: '#F43F5E' };
        const iconMap = { magnet: '🧲', boots: '⚡', shield: '🛡️', heart: '❤️' };
        ctx.fillStyle = bgMap[pu.type] || '#A855F7';
        ctx.beginPath();
        ctx.arc(pu.x, pu.y + bob, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(iconMap[pu.type], pu.x, pu.y + bob + 1);
      }

      // Golden Keys
      for (const keyItem of level.keys) {
        if (keyItem.collected) continue;
        const bob = Math.sin(t * 5 + keyItem.x) * 5;
        // Pulsing beacon
        ctx.fillStyle = 'rgba(250,204,21,0.32)';
        ctx.beginPath();
        ctx.arc(keyItem.x, keyItem.y, 26 + Math.sin(t * 6) * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔑', keyItem.x, keyItem.y + bob);
      }

      // Treasure Chests
      for (const ch of level.chests) {
        const glowColor = RARITY_GLOW[ch.rarity] || '#FACC15';
        const bob = ch.opened ? 0 : Math.sin(t * 3.8 + ch.x) * 3;
        if (!ch.opened) {
          ctx.fillStyle = glowColor;
          ctx.globalAlpha = 0.28 + Math.sin(t * 5) * 0.12;
          ctx.beginPath();
          ctx.arc(ch.x, ch.y, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        // Shadow
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.beginPath();
        ctx.ellipse(ch.x, ch.y + 18, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Chest Body
        ctx.fillStyle = ch.opened ? '#D97706' : '#C2410C';
        ctx.strokeStyle = '#7C2D12';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ch.x - 20, ch.y - 10 + bob, 40, 26, 7);
        ctx.fill();
        ctx.stroke();
        // Lid
        ctx.fillStyle = ch.opened ? '#FEF08A' : '#FB923C';
        ctx.beginPath();
        ctx.roundRect(ch.x - 22, ch.y - (ch.opened ? 26 : 16) + bob, 44, ch.opened ? 16 : 14, 7);
        ctx.fill();
        ctx.stroke();
        // Gold band / lock
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(ch.x - 6, ch.y - 4 + bob, 12, 13);
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 2;
        ctx.strokeRect(ch.x - 6, ch.y - 4 + bob, 12, 13);
        // Status badge above chest
        if (!ch.opened && ch.locked) {
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.roundRect(ch.x - 26, ch.y - 42 + bob, 52, 18, 9);
          ctx.fill();
          ctx.font = 'bold 10px sans-serif';
          ctx.fillStyle = '#FDE047';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔑 LOCKED', ch.x, ch.y - 33 + bob);
        } else if (ch.opened) {
          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✨', ch.x, ch.y - 30);
        }
      }

      // Buildings
      for (const b of level.buildings) {
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.beginPath();
        ctx.roundRect(b.x + 8, b.y + 12, b.w, b.h, 16);
        ctx.fill();
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 16);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Roof panel
        ctx.fillStyle = th.roofTint;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.roundRect(b.x + 12, b.y + 12, b.w - 24, b.h - 46, 10);
        ctx.fill();
        ctx.globalAlpha = 1;
        // Windows
        ctx.fillStyle = '#FEF9C3';
        for (let wx = b.x + 20; wx < b.x + b.w - 28; wx += 36) {
          ctx.fillRect(wx, b.y + b.h - 24, 18, 12);
        }
        // Label
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 42);
      }

      // Scooters on roads
      for (const s of level.scooters) {
        ctx.save();
        ctx.translate(s.x, s.y);
        if (s.speed < 0) ctx.scale(-1, 1);
        ctx.fillStyle = 'rgba(15,23,42,0.24)';
        ctx.beginPath();
        ctx.roundRect(-s.w / 2, -s.h / 2 + 5, s.w, s.h, 8);
        ctx.fill();
        ctx.fillStyle = s.color;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, 8);
        ctx.fill();
        ctx.stroke();
        // Windshield & headlight
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(4, -8, 10, 16);
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(s.w / 2 - 2, -5, 3, 0, Math.PI * 2);
        ctx.arc(s.w / 2 - 2, 5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Patrol Bots
      for (const b of level.bots) {
        // Danger ring
        ctx.fillStyle = 'rgba(244,63,94,0.22)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 9 + Math.sin(t * 7) * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E11D48';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👾', b.x, b.y + 1);
      }

      // Player Explorer Character
      const blink = p.invuln > 0 && Math.floor(t * 16) % 2 === 0;
      if (!blink) {
        const bounce = Math.abs(Math.sin(p.walkT)) * 4;
        // Power-up auras
        if (p.magnetTime > 0) {
          ctx.strokeStyle = 'rgba(236,72,153,0.45)';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 44 + Math.sin(t * 8) * 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (p.shield) {
          ctx.fillStyle = 'rgba(56,189,248,0.22)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y - bounce * 0.5, p.r + 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Shadow
        ctx.fillStyle = 'rgba(15,23,42,0.25)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 17, 16, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body circle
        ctx.fillStyle = p.bootsTime > 0 ? '#FACC15' : '#2563EB';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y - bounce, p.r + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Avatar emoji face
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(heroAvatar.emoji, p.x, p.y - bounce + 1);
      }

      // Lush tree canopies on top so hero can dash under branches
      for (const tr of level.trees) {
        const sway = Math.sin(t * 1.8 + tr.x * 0.02) * 2.5;
        ctx.fillStyle = 'rgba(15,23,42,0.14)';
        ctx.beginPath();
        ctx.arc(tr.x + 4, tr.y + 12, tr.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.treeTop[1];
        ctx.beginPath();
        ctx.arc(tr.x + sway, tr.y, tr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.treeTop[0];
        ctx.beginPath();
        ctx.arc(tr.x - 6 + sway, tr.y - 6, tr.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = th.treeTop[2];
        ctx.beginPath();
        ctx.arc(tr.x - 9 + sway, tr.y - 10, tr.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Directional Guide Arrow pointing to nearest objective (key if locked chest only, else chest)
      const unopened = level.chests.filter((c) => !c.opened);
      if (unopened.length > 0 && st.status === 'playing') {
        const needsKey = p.keys === 0 && unopened.every((c) => c.locked);
        const uncollectedKeys = level.keys.filter((kk) => !kk.collected);
        const targets = needsKey && uncollectedKeys.length > 0 ? uncollectedKeys : unopened;
        let nearest = targets[0];
        let bestD = Infinity;
        for (const tg of targets) {
          const d = dist(p.x, p.y, tg.x, tg.y);
          if (d < bestD) {
            bestD = d;
            nearest = tg;
          }
        }
        if (nearest && bestD > 90) {
          const ang = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const ax = p.x + Math.cos(ang) * 44;
          const ay = p.y + Math.sin(ang) * 44;
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = needsKey ? '#FDE047' : '#FF6B6B';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(-7, -7);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-7, 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Particles
      for (const pt of st.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating Text Popups
      for (const pop of st.popups) {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.font = `900 ${pop.size}px Fredoka, Nunito, sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 4;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Corner Radar Mini-Map (screen space, tucked cleanly under floating HUD)
      const mmW = viewW < 500 ? 96 : 144;
      const mmH = Math.round(mmW * (level.worldH / level.worldW));
      const mmX = viewW - mmW - 12;
      const mmY = viewW < 640 ? 98 : 66;
      const scX = mmW / level.worldW;
      const scY = mmH / level.worldH;

      ctx.save();
      ctx.fillStyle = 'rgba(15,23,42,0.7)';
      ctx.beginPath();
      ctx.roundRect(mmX - 4, mmY - 4, mmW + 8, mmH + 8, 12);
      ctx.fill();
      ctx.fillStyle = th.grass;
      ctx.beginPath();
      ctx.roundRect(mmX, mmY, mmW, mmH, 8);
      ctx.fill();
      // River strip
      ctx.fillStyle = th.water;
      ctx.fillRect(mmX, mmY + level.river.y * scY, mmW, level.river.h * scY);
      // Bridges
      ctx.fillStyle = '#D97706';
      level.bridges.forEach((b) => ctx.fillRect(mmX + b.x * scX, mmY + b.y * scY, b.w * scX, b.h * scY));
      // Unopened Chests
      level.chests.forEach((ch) => {
        if (ch.opened) return;
        ctx.fillStyle = ch.locked ? '#FB923C' : '#FACC15';
        ctx.beginPath();
        ctx.arc(mmX + ch.x * scX, mmY + ch.y * scY, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      // Keys
      level.keys.forEach((kk) => {
        if (kk.collected) return;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(mmX + kk.x * scX, mmY + kk.y * scY, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      // Hazards
      level.bots.forEach((b) => {
        ctx.fillStyle = '#F43F5E';
        ctx.beginPath();
        ctx.arc(mmX + b.x * scX, mmY + b.y * scY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // Player dot
      ctx.fillStyle = '#3B82F6';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mmX + p.x * scX, mmY + p.y * scY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      document.removeEventListener('fullscreenchange', resize);
      if (ro) ro.disconnect();
    };
  }, []);

  // Touch D-Pad helpers
  const setPadDir = (dx, dy) => {
    touchDirRef.current = { x: dx, y: dy };
  };

  const theme = CITY_THEMES[cityId] || CITY_THEMES['san-francisco'];

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-[900] w-screen h-[100dvh] overflow-hidden bg-emerald-900 select-none touch-none"
    >
      {phase === 'victory' && <ConfettiBurst active count={38} />}

      {/* Edge-to-Edge Fullscreen HTML5 Canvas Arena */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Compact Floating Top HUD & Controls Overlay */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 pt-safe px-2.5 sm:px-4 pt-2 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          {/* Left: Back + Title + City/Difficulty */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/55 backdrop-blur-md border border-white/25 rounded-2xl px-2 py-1.5 text-white shadow-lg">
            {onExit && (
              <button
                onClick={handleExit}
                className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 flex items-center justify-center text-white transition"
                title="Exit Game"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <select
              value={cityId}
              onChange={(e) => restartGame(e.target.value, difficulty, true)}
              className="text-xs font-extrabold bg-white/15 hover:bg-white/25 border border-white/25 rounded-lg px-1.5 py-1 text-white focus:outline-none [&>option]:text-slate-900"
            >
              {Object.values(CITY_THEMES).map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.ambientEmoji} {ct.cityLabel}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => restartGame(cityId, e.target.value, true)}
              className="text-xs font-extrabold bg-white/15 hover:bg-white/25 border border-white/25 rounded-lg px-1.5 py-1 text-yellow-200 focus:outline-none [&>option]:text-slate-900"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {/* Right: Action Buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-900/55 backdrop-blur-md border border-white/25 rounded-2xl px-2 py-1.5 shadow-lg">
            <button
              onClick={toggleFullscreen}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/35 text-white flex items-center justify-center transition"
              title={isFs ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label={isFs ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={togglePause}
              disabled={phase !== 'playing' && phase !== 'paused'}
              className="w-8 h-8 rounded-xl bg-blue-500/80 hover:bg-blue-500 text-white flex items-center justify-center disabled:opacity-40 transition"
              title="Pause (P)"
            >
              {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              onClick={onToggleSound}
              className="w-8 h-8 rounded-xl bg-amber-400/90 hover:bg-amber-400 text-slate-900 flex items-center justify-center transition"
              title="Sound (M)"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Compact Live Stats Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="bg-slate-900/55 backdrop-blur-md border border-white/20 rounded-full px-2.5 py-1 flex items-center gap-0.5 shadow">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${i < hud.lives ? 'fill-rose-500 text-rose-400' : 'text-white/30'}`}
              />
            ))}
          </div>
          <div className="bg-slate-900/55 backdrop-blur-md border border-amber-300/40 rounded-full px-2.5 py-1 font-display font-bold text-xs text-amber-200 shadow">
            🎁 {hud.chestsOpened}/{hud.chestsTotal}
          </div>
          <div className="bg-slate-900/55 backdrop-blur-md border border-yellow-300/40 rounded-full px-2.5 py-1 font-display font-bold text-xs text-yellow-200 flex items-center gap-1 shadow">
            <KeyRound className="w-3.5 h-3.5" /> {hud.keys}
          </div>
          <div className="bg-slate-900/55 backdrop-blur-md border border-sky-300/40 rounded-full px-2.5 py-1 font-display font-bold text-xs text-sky-200 shadow">
            ⏱ {hud.timeLeft}s
          </div>
          <div className="bg-slate-900/55 backdrop-blur-md border border-purple-300/40 rounded-full px-2.5 py-1 font-display font-bold text-xs text-purple-200 shadow">
            ⭐ {hud.score} {hud.combo > 1 && <span className="text-yellow-300">x{hud.combo}</span>}
          </div>
          <div className="bg-slate-900/55 backdrop-blur-md border border-teal-300/40 rounded-full px-2.5 py-1 font-display font-bold text-[11px] text-teal-200 flex items-center gap-1 shadow">
            <Zap className="w-3 h-3" /> {hud.dashPct >= 100 ? 'READY' : `${hud.dashPct}%`}
          </div>
          {hud.magnetSec > 0 && (
            <span className="bg-pink-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full animate-pulse shadow">
              🧲 {hud.magnetSec}s
            </span>
          )}
          {hud.bootsSec > 0 && (
            <span className="bg-amber-400 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-full animate-pulse shadow">
              ⚡ {hud.bootsSec}s
            </span>
          )}
          {hud.shield && (
            <span className="bg-sky-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
              🛡️ Shield
            </span>
          )}
        </div>
      </div>

      {/* On-Screen Mobile Touch Controls */}
      {phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-3 bottom-3 pb-safe flex items-end justify-between sm:opacity-80 z-20">
          {/* D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 bg-slate-900/30 backdrop-blur-sm p-2 rounded-3xl">
            <div />
            <button
              onPointerDown={() => setPadDir(0, -1)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="w-12 h-12 rounded-2xl bg-white/85 active:bg-yellow-300 flex items-center justify-center shadow"
            >
              <ChevronUp className="w-6 h-6 text-slate-800" />
            </button>
            <div />
            <button
              onPointerDown={() => setPadDir(-1, 0)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="w-12 h-12 rounded-2xl bg-white/85 active:bg-yellow-300 flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-6 h-6 text-slate-800" />
            </button>
            <button
              onPointerDown={() => setPadDir(0, 1)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="w-12 h-12 rounded-2xl bg-white/85 active:bg-yellow-300 flex items-center justify-center shadow"
            >
              <ChevronDown className="w-6 h-6 text-slate-800" />
            </button>
            <button
              onPointerDown={() => setPadDir(1, 0)}
              onPointerUp={() => setPadDir(0, 0)}
              onPointerLeave={() => setPadDir(0, 0)}
              onPointerCancel={() => setPadDir(0, 0)}
              className="w-12 h-12 rounded-2xl bg-white/85 active:bg-yellow-300 flex items-center justify-center shadow"
            >
              <ChevronRight className="w-6 h-6 text-slate-800" />
            </button>
          </div>

          {/* Dash Action Button */}
          <button
            onPointerDown={triggerDash}
            className={`pointer-events-auto w-20 h-20 rounded-full font-display font-bold text-sm flex flex-col items-center justify-center shadow-xl border-4 border-white transition ${
              hud.dashPct >= 100
                ? 'bg-gradient-to-br from-orange-400 to-rose-500 text-white active:scale-95'
                : 'bg-slate-400/80 text-white'
            }`}
          >
            <Zap className="w-6 h-6 fill-yellow-300 text-yellow-200" />
            DASH
          </button>
        </div>
      )}

      {/* READY Overlay */}
      {phase === 'ready' && (
        <div className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop">
            <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
              <Compass className="w-4 h-4" /> LIVE ACTION TREASURE HUNT
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {config?.title || theme.name}
            </h2>
            <p className="text-xs font-bold text-slate-600 mt-1.5">
              Run around {theme.cityLabel}, grab <b>🔑 Keys</b>, dodge patrol bots & scooters, collect coins, and open all <b>{hud.chestsTotal} Treasure Chests</b>!
            </p>

            <div className="grid grid-cols-3 gap-2 my-4 text-[11px] font-extrabold">
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-2 text-blue-700">
                <div className="text-base">⌨️</div>
                WASD / Arrows
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-2 text-orange-700">
                <div className="text-base">⚡</div>
                Space = Dash
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-2 text-purple-700">
                <div className="text-base">🎁</div>
                {hud.chestsTotal} Chests
              </div>
            </div>

            <button onClick={startGame} className="btn-orange w-full text-lg py-3.5">
              <Play className="w-5 h-5 fill-white" />
              START GAME
            </button>
            <p className="text-[11px] font-bold text-slate-400 mt-2">
              Playing as {avatar.emoji} {playerName} • P: Pause • M: Sound
            </p>
          </div>
        </div>
      )}

      {/* PAUSED Overlay */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-30 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-6 max-w-xs w-full text-center shadow-2xl border-4 border-sky-300 space-y-3">
            <h2 className="font-display text-2xl font-bold text-slate-900">Game Paused</h2>
            <button onClick={togglePause} className="btn-teal w-full py-3">
              <Play className="w-5 h-5 fill-white" /> Resume
            </button>
            <button onClick={() => restartGame()} className="btn-blue w-full py-3">
              <RotateCcw className="w-4 h-4" /> Restart Stage
            </button>
            {onExit && (
              <button onClick={handleExit} className="btn-game w-full py-2.5 text-xs bg-slate-100 text-slate-700 hover:bg-slate-200">
                <ArrowLeft className="w-4 h-4" /> Exit to Menu
              </button>
            )}
          </div>
        </div>
      )}

      {/* VICTORY Overlay */}
      {phase === 'victory' && (
        <div className="fixed inset-0 z-30 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-300 to-orange-400 flex items-center justify-center mx-auto shadow-lg">
              <Trophy className="w-9 h-9 text-slate-900" />
            </div>
            <h2 className="font-display text-3xl font-bold text-slate-900">CITY CLEARED!</h2>
            <div className="flex justify-center gap-1.5 text-3xl">
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < hud.stars ? '' : 'opacity-25 grayscale'}>
                  ⭐
                </span>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-2.5">
                <div className="font-display font-bold text-lg text-purple-700">+{hud.xpEarned}</div>
                <div className="text-[10px] font-extrabold text-purple-500">XP</div>
              </div>
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-2.5">
                <div className="font-display font-bold text-lg text-amber-700">+{hud.coinsEarned}</div>
                <div className="text-[10px] font-extrabold text-amber-600">COINS</div>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2.5">
                <div className="font-display font-bold text-lg text-blue-700">{hud.score}</div>
                <div className="text-[10px] font-extrabold text-blue-500">SCORE</div>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => restartGame(cityId, difficulty, true)} className="btn-orange flex-1 text-sm py-3">
                <RotateCcw className="w-4 h-4" /> Play Again
              </button>
              {onExit && (
                <button onClick={handleExit} className="btn-blue flex-1 text-sm py-3">
                  <Sparkles className="w-4 h-4" /> Continue
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER Overlay */}
      {phase === 'gameover' && (
        <div className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-6 max-w-xs w-full text-center shadow-2xl border-4 border-rose-300 animate-bounce-pop space-y-3">
            <div className="text-5xl">😵</div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {hud.timeLeft <= 0 ? 'Time Up!' : 'Out of Hearts!'}
            </h2>
            <p className="text-xs font-bold text-slate-500">
              Chests opened: {hud.chestsOpened}/{hud.chestsTotal} • Score: {hud.score}
            </p>
            <button onClick={() => restartGame(cityId, difficulty, false)} className="btn-orange w-full py-3">
              <RotateCcw className="w-4 h-4" /> Try Again (R)
            </button>
            {onExit && (
              <button onClick={handleExit} className="btn-blue w-full text-xs py-2.5">
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
