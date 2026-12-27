import React, { useEffect, useRef, useState } from 'react';

function GameOverlay({ status, score, title, note, onStart }) {
  if (status === 'playing') return null;
  return (
    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 z-10">
      <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop space-y-2.5">
        <div className="font-display text-2xl font-bold text-slate-900">
          {status === 'over' ? 'Game Over!' : title}
        </div>
        {status === 'over' && (
          <div className="font-display text-3xl font-bold text-purple-600">{score} pts</div>
        )}
        {note && <p className="text-xs font-bold text-slate-500">{note}</p>}
        <button onClick={onStart} className="btn-orange w-full py-3 text-base">
          {status === 'over' ? 'PLAY AGAIN' : 'PLAY'}
        </button>
      </div>
    </div>
  );
}

// 5. ENDLESS JUMP RUNNER (Double jump, coins, obstacles & themes!)
export function EndlessRunnerEngine({
  title = 'Ninja Roof Runner',
  heroEmoji = '🥷',
  obstacleEmoji = '🔥',
  coinEmoji = '🪙',
  skyTop = '#0F172A',
  skyBot = '#312E81',
  groundColor = '#475569',
  speed = 265,
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);

  const reset = () => {
    stRef.current = {
      y: 300,
      vy: 0,
      jumps: 0,
      obstacles: [],
      coins: [],
      spawnT: 0.7,
      coinT: 0.4,
      score: 0,
      dist: 0,
      alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('coin');
  };

  const jump = () => {
    const s = stRef.current;
    if (!s || !s.alive) {
      reset();
      return;
    }
    if (s.jumps < 2) {
      s.vy = s.jumps === 0 ? -420 : -365;
      s.jumps += 1;
      playFx?.('click');
    }
  };

  useEffect(() => {
    const kd = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const groundY = 330;
      const s = stRef.current;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, skyTop);
      g.addColorStop(1, skyBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Ground
      ctx.fillStyle = groundColor;
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, groundY, W, 6);

      if (s && s.alive) {
        const curSpeed = speed + Math.min(180, s.dist * 0.08);
        s.dist += curSpeed * dt * 0.1;
        s.vy += 1180 * dt;
        s.y += s.vy * dt;
        if (s.y >= groundY - 22) {
          s.y = groundY - 22;
          s.vy = 0;
          s.jumps = 0;
        }

        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.spawnT = Math.max(0.75, 1.45 - s.dist * 0.001);
          const air = Math.random() < 0.28;
          s.obstacles.push({
            x: W + 30,
            y: air ? groundY - 82 : groundY - 22,
          });
        }

        s.coinT -= dt;
        if (s.coinT <= 0) {
          s.coinT = 0.72;
          s.coins.push({
            x: W + 30,
            y: groundY - 35 - Math.random() * 95,
          });
        }

        for (const o of s.obstacles) {
          o.x -= curSpeed * dt;
          if (Math.hypot(o.x - 110, o.y - s.y) < 30) {
            s.alive = false;
            setStatus('over');
            setScore(Math.floor(s.score));
            onScore?.(Math.floor(s.score));
            playFx?.('wrong');
          }
        }
        s.obstacles = s.obstacles.filter((o) => o.x > -40);

        for (let i = s.coins.length - 1; i >= 0; i--) {
          const c = s.coins[i];
          c.x -= curSpeed * dt;
          if (Math.hypot(c.x - 110, c.y - s.y) < 34) {
            s.score += 15;
            playFx?.('coin');
            s.coins.splice(i, 1);
          } else if (c.x < -30) {
            s.coins.splice(i, 1);
          }
        }

        s.score += dt * 10;
        setScore(Math.floor(s.score));

        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        s.coins.forEach((c) => ctx.fillText(coinEmoji, c.x, c.y));
        ctx.font = '36px sans-serif';
        s.obstacles.forEach((o) => ctx.fillText(obstacleEmoji, o.x, o.y));

        ctx.font = '44px sans-serif';
        ctx.save();
        ctx.translate(110, s.y);
        ctx.fillText(heroEmoji, 0, 0);
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE ${Math.floor(s.score)}`, 18, 34);
      } else {
        ctx.font = '48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(heroEmoji, 110, groundY - 22);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [skyTop, skyBot, groundColor, heroEmoji, obstacleEmoji, coinEmoji, speed]);

  return (
    <div className="space-y-2">
      <div
        onPointerDown={() => status === 'playing' && jump()}
        className="relative rounded-2xl overflow-hidden border-4 border-white shadow-lg max-w-xl mx-auto cursor-pointer select-none touch-none"
      >
        <canvas ref={ref} width={560} height={390} className="w-full h-auto block" />
        <GameOverlay
          status={status}
          score={score}
          title={title}
          note="Tap / SPACE to Jump (Double Jump supported!)"
          onStart={reset}
        />
      </div>
    </div>
  );
}

// 6. WAVE SHOOTER ENGINE (Galaxy, Tanks, Zombies, Chopper, Ducks)
export function WaveShooterEngine({
  title = 'Galaxy Defender',
  heroEmoji = '🚀',
  enemyEmoji = '👾',
  bulletColor = '#38BDF8',
  bgColor = '#0F172A',
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const keysRef = useRef({});
  const targetXRef = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);

  const reset = () => {
    stRef.current = {
      x: 280,
      bullets: [],
      enemies: [],
      particles: [],
      fireT: 0,
      spawnT: 0.5,
      score: 0,
      lives: 3,
      alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
    };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
      // Stars background
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 20; i++) {
        ctx.fillRect((i * 83) % W, ((i * 57 + now * 0.08) % H), 2, 2);
      }

      if (s && s.alive) {
        const k = keysRef.current;
        if (k.ArrowLeft || k.KeyA) s.x -= 320 * dt;
        if (k.ArrowRight || k.KeyD) s.x += 320 * dt;
        if (targetXRef.current !== null) {
          s.x += (targetXRef.current - s.x) * Math.min(1, dt * 14);
        }
        s.x = Math.max(28, Math.min(W - 28, s.x));

        // Auto rapid fire
        s.fireT -= dt;
        if (s.fireT <= 0) {
          s.fireT = 0.2;
          s.bullets.push({ x: s.x, y: H - 56 });
        }

        // Spawn enemies
        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.spawnT = Math.max(0.35, 0.85 - s.score * 0.0008);
          s.enemies.push({
            x: 36 + Math.random() * (W - 72),
            y: -25,
            spd: 90 + Math.random() * 75 + Math.min(80, s.score * 0.08),
          });
        }

        for (const b of s.bullets) b.y -= 480 * dt;
        s.bullets = s.bullets.filter((b) => b.y > -20);

        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.y += e.spd * dt;
          let hit = false;
          for (let j = s.bullets.length - 1; j >= 0; j--) {
            const b = s.bullets[j];
            if (Math.hypot(e.x - b.x, e.y - b.y) < 26) {
              s.bullets.splice(j, 1);
              hit = true;
              s.score += 15;
              playFx?.('coin');
              for (let p = 0; p < 6; p++) {
                s.particles.push({
                  x: e.x, y: e.y,
                  vx: (Math.random() - 0.5) * 180,
                  vy: (Math.random() - 0.5) * 180,
                  life: 0.35,
                });
              }
              break;
            }
          }
          if (hit) {
            s.enemies.splice(i, 1);
            continue;
          }
          if (e.y > H - 24 || Math.hypot(e.x - s.x, e.y - (H - 42)) < 28) {
            s.enemies.splice(i, 1);
            s.lives -= 1;
            playFx?.('wrong');
            if (s.lives <= 0) {
              s.alive = false;
              setStatus('over');
              setScore(s.score);
              onScore?.(s.score);
            }
          }
        }

        ctx.fillStyle = bulletColor;
        s.bullets.forEach((b) => {
          ctx.beginPath();
          ctx.roundRect(b.x - 4, b.y - 10, 8, 18, 4);
          ctx.fill();
        });

        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        s.enemies.forEach((e) => ctx.fillText(enemyEmoji, e.x, e.y));

        s.particles.forEach((pt) => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          ctx.fillStyle = '#FACC15';
          ctx.globalAlpha = Math.max(0, pt.life * 2.5);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        });
        s.particles = s.particles.filter((p) => p.life > 0);

        ctx.font = '40px sans-serif';
        ctx.fillText(heroEmoji, s.x, H - 40);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE ${s.score}`, 14, 30);
        ctx.textAlign = 'right';
        ctx.fillText('❤️'.repeat(s.lives), W - 14, 30);

        setScore(s.score);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [bgColor, heroEmoji, enemyEmoji, bulletColor]);

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    targetXRef.current = ((e.clientX - rect.left) / rect.width) * ref.current.width;
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border-4 border-white shadow-lg max-w-xl mx-auto touch-none select-none">
      <canvas
        ref={ref}
        width={560}
        height={400}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerUp={() => { targetXRef.current = null; }}
        className="w-full h-auto block cursor-crosshair"
      />
      <GameOverlay
        status={status}
        score={score}
        title={title}
        note="Move mouse / finger or ← → arrows — Auto-fire enabled!"
        onStart={reset}
      />
    </div>
  );
}

// 7. CATCH & DODGE ENGINE (Pizza, Sushi, Gems, Candy, Stars, Avalanche)
export function CatchDodgeEngine({
  title = 'Pizza Rain Catcher',
  heroEmoji = '🧺',
  goodEmojis = ['🍕', '🍟', '🥤'],
  badEmoji = '💣',
  bgTop = '#FEF3C7',
  bgBot = '#FDE68A',
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const keysRef = useRef({});
  const targetXRef = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);

  const reset = () => {
    stRef.current = {
      x: 280,
      items: [],
      spawnT: 0.4,
      score: 0,
      lives: 3,
      timeLeft: 45,
      alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
    };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const s = stRef.current;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, bgTop);
      g.addColorStop(1, bgBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (s && s.alive) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.timeLeft <= 0) {
          s.alive = false;
          setStatus('over');
          setScore(s.score);
          onScore?.(s.score);
          playFx?.('treasure');
        }

        const k = keysRef.current;
        if (k.ArrowLeft || k.KeyA) s.x -= 360 * dt;
        if (k.ArrowRight || k.KeyD) s.x += 360 * dt;
        if (targetXRef.current !== null) {
          s.x += (targetXRef.current - s.x) * Math.min(1, dt * 15);
        }
        s.x = Math.max(32, Math.min(W - 32, s.x));

        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.spawnT = 0.42;
          const bad = Math.random() < 0.24;
          s.items.push({
            x: 32 + Math.random() * (W - 64),
            y: -24,
            spd: 150 + Math.random() * 140,
            bad,
            emoji: bad ? badEmoji : goodEmojis[Math.floor(Math.random() * goodEmojis.length)],
          });
        }

        for (let i = s.items.length - 1; i >= 0; i--) {
          const it = s.items[i];
          it.y += it.spd * dt;
          if (Math.hypot(it.x - s.x, it.y - (H - 42)) < 40) {
            if (it.bad) {
              s.lives -= 1;
              playFx?.('wrong');
              if (s.lives <= 0) {
                s.alive = false;
                setStatus('over');
                setScore(s.score);
                onScore?.(s.score);
              }
            } else {
              s.score += 15;
              playFx?.('coin');
            }
            s.items.splice(i, 1);
          } else if (it.y > H + 30) {
            s.items.splice(i, 1);
          }
        }

        ctx.font = '32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        s.items.forEach((it) => ctx.fillText(it.emoji, it.x, it.y));
        ctx.font = '48px sans-serif';
        ctx.fillText(heroEmoji, s.x, H - 40);

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 18px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE ${s.score}  ⏱ ${Math.ceil(s.timeLeft)}s`, 16, 30);
        ctx.textAlign = 'right';
        ctx.fillText('❤️'.repeat(s.lives), W - 16, 30);
        setScore(s.score);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [bgTop, bgBot, heroEmoji, badEmoji]);

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    targetXRef.current = ((e.clientX - rect.left) / rect.width) * ref.current.width;
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border-4 border-white shadow-lg max-w-xl mx-auto touch-none select-none">
      <canvas
        ref={ref}
        width={560}
        height={390}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerUp={() => { targetXRef.current = null; }}
        className="w-full h-auto block cursor-pointer"
      />
      <GameOverlay
        status={status}
        score={score}
        title={title}
        note={`Catch ${goodEmojis.join(' ')} and dodge ${badEmoji}!`}
        onStart={reset}
      />
    </div>
  );
}
