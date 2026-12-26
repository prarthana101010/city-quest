import React, { useEffect, useRef, useState } from 'react';

// Shared sleek Game-Over / Start overlay helper
function ArcadeOverlay({ status, score, title, cta = 'PLAY', onStart, note }) {
  if (status === 'playing') return null;
  return (
    <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-10">
      <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop space-y-2.5">
        <div className="font-display text-2xl font-bold text-slate-900">
          {status === 'over' ? 'Game Over!' : title}
        </div>
        {status === 'over' && (
          <div className="font-display text-3xl font-bold text-purple-600">{score} pts</div>
        )}
        {note && <p className="text-xs font-bold text-slate-500">{note}</p>}
        <button onClick={onStart} className="btn-orange w-full py-3 text-base">
          {status === 'over' ? 'PLAY AGAIN' : cta}
        </button>
      </div>
    </div>
  );
}

// 2. SKY FLAPPY BIRD
export function FlappyGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);

  const reset = () => {
    stRef.current = {
      y: 210, vy: 0, pipes: [], t: 0, score: 0, alive: true, started: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  const flap = () => {
    if (!stRef.current || !stRef.current.alive) { reset(); return; }
    stRef.current.vy = -290;
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      // Sky gradient
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#38BDF8');
      g.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Clouds
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 190 - (now * 0.03)) % (W + 120) + W + 120) % (W + 120) - 60;
        ctx.beginPath(); ctx.ellipse(cx, 70 + (i % 2) * 45, 38, 16, 0, 0, Math.PI * 2); ctx.fill();
      }

      if (s && s.started && s.alive) {
        s.t += dt;
        s.vy += 760 * dt;
        s.y += s.vy * dt;

        if (s.pipes.length === 0 || s.pipes[s.pipes.length - 1].x < W - 210) {
          const gapY = 95 + Math.random() * 165;
          s.pipes.push({ x: W + 20, gapY, gap: 128, passed: false });
        }

        for (const p of s.pipes) {
          p.x -= 175 * dt;
          if (!p.passed && p.x + 52 < 120) {
            p.passed = true;
            s.score += 1;
            setScore(s.score);
            playFx?.('coin');
          }
          // Hit check
          if (120 + 16 > p.x && 120 - 16 < p.x + 52) {
            if (s.y - 14 < p.gapY - p.gap / 2 || s.y + 14 > p.gapY + p.gap / 2) {
              s.alive = false;
              setStatus('over');
              onScore?.(s.score);
              playFx?.('wrong');
            }
          }
        }
        s.pipes = s.pipes.filter((p) => p.x > -70);

        if (s.y < 10 || s.y > H - 46) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score);
          playFx?.('wrong');
        }
      }

      // Draw pipes
      if (s) {
        for (const p of s.pipes) {
          ctx.fillStyle = '#10B981';
          ctx.strokeStyle = '#065F46';
          ctx.lineWidth = 3;
          ctx.fillRect(p.x, 0, 52, p.gapY - p.gap / 2);
          ctx.strokeRect(p.x, 0, 52, p.gapY - p.gap / 2);
          ctx.fillRect(p.x - 4, p.gapY - p.gap / 2 - 20, 60, 20);
          ctx.strokeRect(p.x - 4, p.gapY - p.gap / 2 - 20, 60, 20);

          const by = p.gapY + p.gap / 2;
          ctx.fillRect(p.x, by, 52, H - by - 36);
          ctx.strokeRect(p.x, by, 52, H - by - 36);
          ctx.fillRect(p.x - 4, by, 60, 20);
          ctx.strokeRect(p.x - 4, by, 60, 20);
        }
      }

      // Ground
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(0, H - 36, W, 12);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(0, H - 24, W, 24);

      // Bird
      const by = s ? s.y : 210 + Math.sin(now * 0.005) * 10;
      ctx.save();
      ctx.translate(120, by);
      ctx.rotate(s ? Math.max(-0.45, Math.min(0.6, s.vy / 480)) : 0);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(7, -5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(8, -5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(25, 3); ctx.lineTo(14, 7); ctx.closePath(); ctx.fill();
      ctx.restore();

      // Score
      ctx.font = 'bold 34px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 5;
      ctx.strokeText(String(s?.score || 0), W / 2, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(s?.score || 0), W / 2, 50);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={620}
        height={420}
        onPointerDown={flap}
        className="w-full max-w-[620px] rounded-3xl border-4 border-white shadow-xl cursor-pointer touch-none"
      />
      <ArcadeOverlay
        status={status}
        score={score}
        title="Sky Flappy Bird"
        note="Tap or press SPACE / ↑ to flap through the pipes!"
        onStart={reset}
      />
    </div>
  );
}

// 3. RAINBOW BRICK BREAKER
export function BrickBreakerGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const keysRef = useRef({});

  const reset = () => {
    const colors = ['#FF6B6B', '#F97316', '#FACC15', '#14B8A6', '#3B82F6', '#A855F7'];
    const bricks = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        bricks.push({ x: 34 + c * 70, y: 46 + r * 26, w: 62, h: 19, color: colors[r % colors.length], alive: true });
      }
    }
    stRef.current = {
      px: 260, bx: 310, by: 310, bvx: 215, bvy: -255, bricks, score: 0, alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const kd = (e) => { keysRef.current[e.code] = true; };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      if (s && s.alive) {
        if (keysRef.current.ArrowLeft || keysRef.current.KeyA) s.px -= 430 * dt;
        if (keysRef.current.ArrowRight || keysRef.current.KeyD) s.px += 430 * dt;
        s.px = Math.max(0, Math.min(W - 104, s.px));

        s.bx += s.bvx * dt;
        s.by += s.bvy * dt;
        if (s.bx < 9 || s.bx > W - 9) s.bvx *= -1;
        if (s.by < 9) s.bvy *= -1;

        if (s.by > H - 36 && s.by < H - 16 && s.bx > s.px - 6 && s.bx < s.px + 110) {
          s.bvy = -Math.abs(s.bvy);
          const hitPos = (s.bx - (s.px + 52)) / 52;
          s.bvx = hitPos * 320;
          playFx?.('click');
        }

        let remaining = 0;
        for (const b of s.bricks) {
          if (!b.alive) continue;
          remaining++;
          if (s.bx + 9 > b.x && s.bx - 9 < b.x + b.w && s.by + 9 > b.y && s.by - 9 < b.y + b.h) {
            b.alive = false;
            remaining--;
            s.bvy *= -1;
            s.score += 20;
            setScore(s.score);
            playFx?.('coin');
          }
        }
        if (remaining === 0) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score + 200);
          playFx?.('treasure');
        }
        if (s.by > H + 15) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score);
          playFx?.('wrong');
        }
      }

      if (s) {
        for (const b of s.bricks) {
          if (!b.alive) continue;
          ctx.fillStyle = b.color;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill();
        }
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.roundRect(s.px, H - 30, 104, 14, 7); ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(s.bx, s.by, 9, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = 'bold 20px Fredoka, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`Score: ${s?.score || 0}`, 22, 28);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={620}
        height={400}
        onPointerMove={(e) => {
          if (!stRef.current || !ref.current) return;
          const rect = ref.current.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 620;
          stRef.current.px = Math.max(0, Math.min(516, x - 52));
        }}
        className="w-full max-w-[620px] rounded-3xl border-4 border-white shadow-xl touch-none"
      />
      <ArcadeOverlay
        status={status}
        score={score}
        title="Rainbow Breaker"
        note="Move paddle with ← → / A D or Mouse to smash every brick!"
        onStart={reset}
      />
    </div>
  );
}

// 4. SNAKE FIESTA
export function SnakeGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);

  const COLS = 22, ROWS = 16, CELL = 24;

  const spawnFood = (snake) => {
    while (true) {
      const f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS), gold: Math.random() < 0.2 };
      if (!snake.some((s) => s.x === f.x && s.y === f.y)) return f;
    }
  };

  const reset = () => {
    const snake = [{ x: 11, y: 8 }, { x: 10, y: 8 }, { x: 9, y: 8 }];
    stRef.current = { snake, dir: { x: 1, y: 0 }, nextDir: { x: 1, y: 0 }, food: spawnFood(snake), score: 0, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const onKey = (e) => {
      const s = stRef.current;
      if (!s || !s.alive) return;
      if ((e.code === 'ArrowUp' || e.code === 'KeyW') && s.dir.y === 0) { e.preventDefault(); s.nextDir = { x: 0, y: -1 }; }
      if ((e.code === 'ArrowDown' || e.code === 'KeyS') && s.dir.y === 0) { e.preventDefault(); s.nextDir = { x: 0, y: 1 }; }
      if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && s.dir.x === 0) { e.preventDefault(); s.nextDir = { x: -1, y: 0 }; }
      if ((e.code === 'ArrowRight' || e.code === 'KeyD') && s.dir.x === 0) { e.preventDefault(); s.nextDir = { x: 1, y: 0 }; }
    };
    window.addEventListener('keydown', onKey);
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      for (let x = 0; x < COLS; x++) {
        for (let y = 0; y < ROWS; y++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#DCFCE7' : '#BBF7D0';
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
      const s = stRef.current;
      if (!s) return;
      // Food
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.food.gold ? '⭐' : '🍎', s.food.x * CELL + CELL / 2, s.food.y * CELL + CELL / 2 + 1);
      // Snake
      s.snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? '#0D9488' : i % 2 === 0 ? '#14B8A6' : '#2DD4BF';
        ctx.beginPath(); ctx.roundRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4, 7); ctx.fill();
      });
    };

    const tick = setInterval(() => {
      const s = stRef.current;
      if (s && s.alive) {
        s.dir = s.nextDir;
        const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
        if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS || s.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score);
          playFx?.('wrong');
        } else {
          s.snake.unshift(head);
          if (head.x === s.food.x && head.y === s.food.y) {
            s.score += s.food.gold ? 30 : 10;
            setScore(s.score);
            s.food = spawnFood(s.snake);
            playFx?.('coin');
          } else {
            s.snake.pop();
          }
        }
      }
      draw();
    }, 115);

    draw();
    return () => {
      clearInterval(tick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const setTouchDir = (dx, dy) => {
    const s = stRef.current;
    if (!s || !s.alive) return;
    if (dx !== 0 && s.dir.x === 0) s.nextDir = { x: dx, y: 0 };
    if (dy !== 0 && s.dir.y === 0) s.nextDir = { x: 0, y: dy };
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="font-display font-bold text-lg text-teal-700">Score: {score}</div>
      <div className="relative">
        <canvas ref={ref} width={COLS * CELL} height={ROWS * CELL} className="w-full max-w-[528px] rounded-3xl border-4 border-white shadow-xl" />
        <ArcadeOverlay status={status} score={score} title="Snake Fiesta" note="Use Arrow Keys / WASD to eat apples & golden stars!" onStart={reset} />
      </div>
      <div className="grid grid-cols-3 gap-1.5 sm:hidden">
        <div /><button onClick={() => setTouchDir(0, -1)} className="btn-teal py-2 px-4">▲</button><div />
        <button onClick={() => setTouchDir(-1, 0)} className="btn-teal py-2 px-4">◀</button>
        <button onClick={() => setTouchDir(0, 1)} className="btn-teal py-2 px-4">▼</button>
        <button onClick={() => setTouchDir(1, 0)} className="btn-teal py-2 px-4">▶</button>
      </div>
    </div>
  );
}

// 5. DINO CITY DASH
export function DinoDashGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);

  const reset = () => {
    stRef.current = { y: 0, vy: 0, obs: [], score: 0, speed: 290, alive: true, spawnT: 0.9 };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  const jump = () => {
    const s = stRef.current;
    if (!s || !s.alive) { reset(); return; }
    if (s.y <= 1) {
      s.vy = 540;
      playFx?.('click');
    }
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const kd = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); jump(); }
    };
    window.addEventListener('keydown', kd);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const groundY = H - 54;
      const s = stRef.current;

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#FEF9C3');
      bg.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#22C55E';
      ctx.fillRect(0, groundY, W, 12);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, groundY + 12, W, 42);

      if (s && s.alive) {
        s.vy -= 1420 * dt;
        s.y = Math.max(0, s.y + s.vy * dt);
        s.speed += 6 * dt;
        s.score += 12 * dt;
        setScore(Math.floor(s.score));

        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          const flying = Math.random() < 0.25 && s.score > 40;
          s.obs.push({ x: W + 20, w: 30, h: flying ? 26 : 36, y: flying ? groundY - 78 : groundY - 34, icon: flying ? '🛸' : '🚧' });
          s.spawnT = 0.95 + Math.random() * 0.85;
        }
        for (const o of s.obs) {
          o.x -= s.speed * dt;
          const dy = groundY - 38 - s.y;
          if (96 + 24 > o.x && 96 < o.x + o.w && dy + 34 > o.y && dy < o.y + o.h) {
            s.alive = false;
            setStatus('over');
            onScore?.(Math.floor(s.score));
            playFx?.('wrong');
          }
        }
        s.obs = s.obs.filter((o) => o.x > -50);
      }

      if (s) {
        for (const o of s.obs) {
          ctx.font = '32px sans-serif';
          ctx.fillText(o.icon, o.x, o.y + 28);
        }
        ctx.font = '38px sans-serif';
        ctx.save();
        ctx.translate(110, groundY - 6 - s.y);
        ctx.scale(-1, 1);
        ctx.fillText('🦖', -18, 0);
        ctx.restore();
      } else {
        ctx.font = '38px sans-serif';
        ctx.fillText('🦖', 94, groundY - 6);
      }

      ctx.font = 'bold 24px Fredoka, sans-serif';
      ctx.fillStyle = '#1E293B';
      ctx.fillText(`${Math.floor(s?.score || 0)}m`, W - 95, 36);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas ref={ref} width={640} height={320} onPointerDown={jump} className="w-full max-w-[640px] rounded-3xl border-4 border-white shadow-xl cursor-pointer touch-none" />
      <ArcadeOverlay status={status} score={score} title="Dino City Dash" note="Press SPACE / ↑ / Tap to jump cones & drones!" onStart={reset} />
    </div>
  );
}

// 6. SPACE BLASTER
export function SpaceBlasterGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const keysRef = useRef({});

  const reset = () => {
    stRef.current = { px: 280, bullets: [], enemies: [], spawnT: 0.6, shootT: 0, score: 0, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const kd = (e) => { keysRef.current[e.code] = true; if (e.code === 'Space') e.preventDefault(); };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(0, 0, W, H);
      // Twinkling stars
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i = 0; i < 36; i++) {
        ctx.fillRect((i * 73) % W, (i * 41 + now * 0.04) % H, 2, 2);
      }

      if (s && s.alive) {
        if (keysRef.current.ArrowLeft || keysRef.current.KeyA) s.px -= 340 * dt;
        if (keysRef.current.ArrowRight || keysRef.current.KeyD) s.px += 340 * dt;
        s.px = Math.max(24, Math.min(W - 24, s.px));

        s.shootT -= dt;
        if (keysRef.current.Space && s.shootT <= 0) {
          s.bullets.push({ x: s.px, y: H - 56 });
          s.shootT = 0.2;
          playFx?.('click');
        }

        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.enemies.push({ x: 36 + Math.random() * (W - 72), y: -24, sp: 80 + Math.random() * 60 + s.score * 0.2 });
          s.spawnT = Math.max(0.45, 1.05 - s.score * 0.002);
        }

        s.bullets.forEach((b) => { b.y -= 480 * dt; });
        s.enemies.forEach((e) => { e.y += e.sp * dt; });

        for (let bi = s.bullets.length - 1; bi >= 0; bi--) {
          const b = s.bullets[bi];
          for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
            const e = s.enemies[ei];
            if (Math.hypot(b.x - e.x, b.y - e.y) < 24) {
              s.bullets.splice(bi, 1);
              s.enemies.splice(ei, 1);
              s.score += 15;
              setScore(s.score);
              playFx?.('coin');
              break;
            }
          }
        }

        if (s.enemies.some((e) => e.y > H - 28 || Math.hypot(e.x - s.px, e.y - (H - 42)) < 28)) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score);
          playFx?.('wrong');
        }

        s.bullets = s.bullets.filter((b) => b.y > -20);
      }

      if (s) {
        ctx.fillStyle = '#FACC15';
        s.bullets.forEach((b) => { ctx.fillRect(b.x - 3, b.y, 6, 16); });
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        s.enemies.forEach((e) => ctx.fillText('👾', e.x, e.y + 10));
        ctx.fillText('🚀', s.px, H - 30);
      }

      ctx.font = 'bold 20px Fredoka, sans-serif';
      ctx.fillStyle = '#FDE047';
      ctx.textAlign = 'left';
      ctx.fillText(`Score: ${s?.score || 0}`, 18, 30);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={580}
        height={400}
        onPointerMove={(e) => {
          if (!stRef.current || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          stRef.current.px = Math.max(24, Math.min(556, ((e.clientX - r.left) / r.width) * 580));
        }}
        onPointerDown={() => {
          if (stRef.current?.alive) stRef.current.bullets.push({ x: stRef.current.px, y: 344 });
        }}
        className="w-full max-w-[580px] rounded-3xl border-4 border-white shadow-xl touch-none"
      />
      <ArcadeOverlay status={status} score={score} title="Space Blaster" note="← → to steer, SPACE or Tap to blast aliens!" onStart={reset} />
    </div>
  );
}
