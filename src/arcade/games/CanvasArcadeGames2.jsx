import React, { useEffect, useRef, useState } from 'react';

function Overlay({ status, score, title, note, onStart }) {
  if (status === 'playing') return null;
  return (
    <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-10">
      <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop space-y-2.5">
        <div className="font-display text-2xl font-bold text-slate-900">
          {status === 'over' ? 'Round Complete!' : title}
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

// 7. CITY FROGGER
export function FroggerGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const STEP = 40;

  const makeLanes = () => [
    { y: 120, speed: 120, type: 'car', items: [40, 260, 460], w: 54, color: '#FF6B6B' },
    { y: 160, speed: -145, type: 'car', items: [80, 320], w: 62, color: '#FACC15' },
    { y: 240, speed: 110, type: 'log', items: [20, 230, 430], w: 110, color: '#D97706' },
    { y: 280, speed: -125, type: 'log', items: [60, 300], w: 120, color: '#B45309' },
  ];

  const reset = () => {
    stRef.current = { x: 260, y: 360, lanes: makeLanes(), score: 0, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const move = (dx, dy) => {
      const s = stRef.current;
      if (!s || !s.alive) return;
      s.x = Math.max(20, Math.min(540, s.x + dx * STEP));
      s.y = Math.max(40, Math.min(360, s.y + dy * STEP));
      playFx?.('click');
    };
    const kd = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); move(0, -1); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); move(0, 1); }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); move(-1, 0); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); move(1, 0); }
    };
    window.addEventListener('keydown', kd);

    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf, last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = '#4ADE80'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, W, 80); // Goal
      ctx.fillStyle = '#475569'; ctx.fillRect(0, 120, W, 80); // Road
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(0, 240, W, 80); // River

      if (s && s.alive) {
        let onLog = false;
        for (const l of s.lanes) {
          l.items = l.items.map((ix) => {
            let nx = ix + l.speed * dt;
            if (l.speed > 0 && nx > W + 40) nx = -l.w - 20;
            if (l.speed < 0 && nx < -l.w - 40) nx = W + 20;
            return nx;
          });
          if (Math.abs(s.y - l.y) < 15) {
            if (l.type === 'car') {
              if (l.items.some((ix) => s.x + 14 > ix && s.x - 14 < ix + l.w)) {
                s.alive = false; setStatus('over'); onScore?.(s.score); playFx?.('wrong');
              }
            } else {
              const riding = l.items.some((ix) => s.x > ix && s.x < ix + l.w);
              if (riding) { onLog = true; s.x = Math.max(16, Math.min(W - 16, s.x + l.speed * dt)); }
            }
          }
        }
        if ((s.y >= 240 && s.y < 320) && !onLog) {
          s.alive = false; setStatus('over'); onScore?.(s.score); playFx?.('wrong');
        }
        if (s.y <= 60) {
          s.score += 100; setScore(s.score);
          s.x = 260; s.y = 360;
          playFx?.('treasure');
        }
      }

      if (s) {
        for (const l of s.lanes) {
          ctx.fillStyle = l.color;
          l.items.forEach((ix) => {
            ctx.beginPath(); ctx.roundRect(ix, l.y + 4, l.w, 32, 8); ctx.fill();
          });
        }
        ctx.font = '30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐸', s.x, s.y + 30);
      }

      ctx.font = 'bold 20px Fredoka, sans-serif';
      ctx.fillStyle = '#78350F';
      ctx.textAlign = 'left';
      ctx.fillText(`Goal Zone! Score: ${s?.score || 0}`, 16, 30);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas ref={ref} width={560} height={400} className="w-full max-w-[560px] rounded-3xl border-4 border-white shadow-xl" />
      <Overlay status={status} score={score} title="City Frogger" note="Hop with WASD / Arrows across cars & logs to reach the gold!" onStart={reset} />
    </div>
  );
}

// 8. METEOR DODGER
export function MeteorDodgerGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const keysRef = useRef({});

  const reset = () => {
    stRef.current = { px: 280, items: [], t: 0, score: 0, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf, last = performance.now();
    const kd = (e) => { keysRef.current[e.code] = true; };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = '#2E1065'; ctx.fillRect(0, 0, W, H);
      if (s && s.alive) {
        if (keysRef.current.ArrowLeft || keysRef.current.KeyA) s.px -= 360 * dt;
        if (keysRef.current.ArrowRight || keysRef.current.KeyD) s.px += 360 * dt;
        s.px = Math.max(24, Math.min(W - 24, s.px));
        s.score += 10 * dt;
        setScore(Math.floor(s.score));
        s.t -= dt;
        if (s.t <= 0) {
          const isStar = Math.random() < 0.28;
          s.items.push({ x: 24 + Math.random() * (W - 48), y: -20, sp: 190 + Math.random() * 110 + s.score * 0.4, star: isStar });
          s.t = Math.max(0.24, 0.56 - s.score * 0.0008);
        }
        for (let i = s.items.length - 1; i >= 0; i--) {
          const it = s.items[i];
          it.y += it.sp * dt;
          if (Math.hypot(it.x - s.px, it.y - (H - 44)) < 26) {
            if (it.star) { s.score += 30; s.items.splice(i, 1); playFx?.('coin'); }
            else { s.alive = false; setStatus('over'); onScore?.(Math.floor(s.score)); playFx?.('wrong'); }
          } else if (it.y > H + 30) s.items.splice(i, 1);
        }
      }
      if (s) {
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
        s.items.forEach((it) => ctx.fillText(it.star ? '⭐' : '☄️', it.x, it.y));
        ctx.fillText('🚀', s.px, H - 36);
      }
      ctx.font = 'bold 20px Fredoka, sans-serif'; ctx.fillStyle = '#FDE047'; ctx.textAlign = 'left';
      ctx.fillText(`Score: ${Math.floor(s?.score || 0)}`, 16, 30);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={560}
        height={390}
        onPointerMove={(e) => {
          if (!stRef.current || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          stRef.current.px = Math.max(24, Math.min(536, ((e.clientX - r.left) / r.width) * 560));
        }}
        className="w-full max-w-[560px] rounded-3xl border-4 border-white shadow-xl touch-none"
      />
      <Overlay status={status} score={score} title="Meteor Dodger" note="Steer with ← → or Mouse! Grab ⭐ stars, dodge ☄️ meteors." onStart={reset} />
    </div>
  );
}

// 9. WHACK-A-BOT
export function WhackBotGame({ onScore, playFx }) {
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [active, setActive] = useState(-1);
  const [isGold, setIsGold] = useState(false);

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const pop = setInterval(() => {
      setActive(Math.floor(Math.random() * 9));
      setIsGold(Math.random() < 0.22);
    }, 680);
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('over');
          setActive(-1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { clearInterval(pop); clearInterval(timer); };
  }, [status]);

  useEffect(() => {
    if (status === 'over') onScore?.(score);
  }, [status]);

  const bonk = (idx) => {
    if (status !== 'playing' || idx !== active) return;
    setScore((s) => s + (isGold ? 30 : 10));
    setActive(-1);
    playFx?.(isGold ? 'correct' : 'coin');
  };

  useEffect(() => {
    const kd = (e) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) bonk(n - 1);
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  });

  return (
    <div className="relative bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl p-5 max-w-md mx-auto border-4 border-white shadow-xl">
      <div className="flex justify-between font-display font-bold text-lg text-slate-900 mb-4">
        <span>Score: {score}</span>
        <span>⏱ {timeLeft}s</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <button
            key={i}
            onClick={() => bonk(i)}
            className={`h-24 rounded-3xl border-4 flex flex-col items-center justify-center text-4xl transition active:scale-90 ${
              active === i
                ? isGold
                  ? 'bg-yellow-300 border-amber-500 scale-105 shadow-lg'
                  : 'bg-rose-400 border-rose-600 scale-105 shadow-lg'
                : 'bg-amber-900/20 border-amber-800/20'
            }`}
          >
            {active === i ? (isGold ? '👑' : '🤖') : <span className="text-xs font-extrabold text-amber-800/40">{i + 1}</span>}
          </button>
        ))}
      </div>
      <Overlay status={status} score={score} title="Whack-a-Bot" note="Tap bots or press keys 1–9! Golden Crowns = 30 pts." onStart={start} />
    </div>
  );
}

// 10. COIN CATCHER
export function CoinCatcherGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const keysRef = useRef({});

  const reset = () => {
    stRef.current = { px: 280, drops: [], t: 0.4, score: 0, lives: 3, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf, last = performance.now();
    const kd = (e) => { keysRef.current[e.code] = true; };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#DBEAFE'); bg.addColorStop(1, '#FEF3C7');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      if (s && s.alive) {
        if (keysRef.current.ArrowLeft || keysRef.current.KeyA) s.px -= 390 * dt;
        if (keysRef.current.ArrowRight || keysRef.current.KeyD) s.px += 390 * dt;
        s.px = Math.max(36, Math.min(W - 36, s.px));
        s.t -= dt;
        if (s.t <= 0) {
          const r = Math.random();
          const kind = r < 0.2 ? 'bomb' : r < 0.35 ? 'gem' : 'coin';
          s.drops.push({ x: 30 + Math.random() * (W - 60), y: -20, sp: 165 + Math.random() * 90, kind });
          s.t = 0.52;
        }
        for (let i = s.drops.length - 1; i >= 0; i--) {
          const d = s.drops[i];
          d.y += d.sp * dt;
          if (Math.abs(d.x - s.px) < 42 && Math.abs(d.y - (H - 42)) < 28) {
            if (d.kind === 'bomb') {
              s.lives -= 1; playFx?.('wrong');
              if (s.lives <= 0) { s.alive = false; setStatus('over'); onScore?.(s.score); }
            } else {
              s.score += d.kind === 'gem' ? 30 : 10; setScore(s.score); playFx?.('coin');
            }
            s.drops.splice(i, 1);
          } else if (d.y > H + 20) s.drops.splice(i, 1);
        }
      }

      if (s) {
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
        s.drops.forEach((d) => ctx.fillText(d.kind === 'bomb' ? '💣' : d.kind === 'gem' ? '💎' : '🪙', d.x, d.y));
        ctx.font = '44px sans-serif'; ctx.fillText('🧺', s.px, H - 24);
      }

      ctx.font = 'bold 20px Fredoka, sans-serif'; ctx.fillStyle = '#1E293B'; ctx.textAlign = 'left';
      ctx.fillText(`Score: ${s?.score || 0}   ${'❤️'.repeat(s?.lives || 0)}`, 16, 30);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={560}
        height={390}
        onPointerMove={(e) => {
          if (!stRef.current || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          stRef.current.px = Math.max(36, Math.min(524, ((e.clientX - r.left) / r.width) * 560));
        }}
        className="w-full max-w-[560px] rounded-3xl border-4 border-white shadow-xl touch-none"
      />
      <Overlay status={status} score={score} title="Coin Catcher" note="Catch 🪙 coins & 💎 gems, dodge 💣 bombs!" onStart={reset} />
    </div>
  );
}

// 11. TURBO PONG
export function PongGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);
  const keysRef = useRef({});

  const reset = () => {
    stRef.current = { py: 150, ay: 150, bx: 280, by: 190, bvx: 260, bvy: 150, ps: 0, as: 0, alive: true };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf, last = performance.now();
    const kd = (e) => { keysRef.current[e.code] = true; };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);

      if (s && s.alive) {
        if (keysRef.current.ArrowUp || keysRef.current.KeyW) s.py -= 340 * dt;
        if (keysRef.current.ArrowDown || keysRef.current.KeyS) s.py += 340 * dt;
        s.py = Math.max(0, Math.min(H - 80, s.py));
        // AI paddle
        const target = s.by - 40;
        s.ay += Math.max(-210 * dt, Math.min(210 * dt, target - s.ay));
        s.ay = Math.max(0, Math.min(H - 80, s.ay));

        s.bx += s.bvx * dt; s.by += s.bvy * dt;
        if (s.by < 10 || s.by > H - 10) s.bvy *= -1;
        if (s.bx < 34 && s.by > s.py && s.by < s.py + 80) {
          s.bvx = Math.abs(s.bvx) * 1.04; s.bvy += (s.by - (s.py + 40)) * 3; playFx?.('click');
        }
        if (s.bx > W - 34 && s.by > s.ay && s.by < s.ay + 80) {
          s.bvx = -Math.abs(s.bvx) * 1.03; playFx?.('click');
        }
        if (s.bx < 0) { s.as += 1; s.bx = W / 2; s.by = H / 2; s.bvx = 250; playFx?.('wrong'); }
        if (s.bx > W) { s.ps += 1; setScore(s.ps * 25); s.bx = W / 2; s.by = H / 2; s.bvx = -250; playFx?.('coin'); }
        if (s.ps >= 5 || s.as >= 5) {
          s.alive = false; setStatus('over'); onScore?.(s.ps * 25);
        }
      }

      if (s) {
        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.roundRect(16, s.py, 14, 80, 7); ctx.fill();
        ctx.fillStyle = '#FB7185'; ctx.beginPath(); ctx.roundRect(W - 30, s.ay, 14, 80, 7); ctx.fill();
        ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(s.bx, s.by, 10, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 34px Fredoka, sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
        ctx.fillText(`${s.ps}  :  ${s.as}`, W / 2, 46);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={560}
        height={380}
        onPointerMove={(e) => {
          if (!stRef.current || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          stRef.current.py = Math.max(0, Math.min(300, ((e.clientY - r.top) / r.height) * 380 - 40));
        }}
        className="w-full max-w-[560px] rounded-3xl border-4 border-white shadow-xl touch-none"
      />
      <Overlay status={status} score={score} title="Turbo Pong" note="First to 5 wins! Move with ↑ ↓ / W S or Mouse." onStart={reset} />
    </div>
  );
}

// 12. FRUIT SLICER
export function FruitSlicerGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);

  const reset = () => {
    stRef.current = { fruits: [], t: 0.5, score: 0, lives: 3, alive: true, trail: [] };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  const sliceAt = (x, y) => {
    const s = stRef.current;
    if (!s || !s.alive) return;
    s.trail.push({ x, y, life: 0.16 });
    for (let i = s.fruits.length - 1; i >= 0; i--) {
      const f = s.fruits[i];
      if (Math.hypot(f.x - x, f.y - y) < 34) {
        if (f.bomb) {
          s.lives -= 1; playFx?.('wrong');
          if (s.lives <= 0) { s.alive = false; setStatus('over'); onScore?.(s.score); }
        } else {
          s.score += 15; setScore(s.score); playFx?.('coin');
        }
        s.fruits.splice(i, 1);
      }
    }
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const icons = ['🍉', '🍊', '🍓', '🍍', '🥝'];
    let raf, last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;
      ctx.fillStyle = '#FFF7ED'; ctx.fillRect(0, 0, W, H);

      if (s && s.alive) {
        s.t -= dt;
        if (s.t <= 0) {
          const bomb = Math.random() < 0.2;
          s.fruits.push({
            x: 80 + Math.random() * (W - 160),
            y: H + 20,
            vx: (Math.random() - 0.5) * 140,
            vy: -(460 + Math.random() * 140),
            bomb,
            icon: bomb ? '💣' : icons[Math.floor(Math.random() * icons.length)],
          });
          s.t = 0.72;
        }
        for (let i = s.fruits.length - 1; i >= 0; i--) {
          const f = s.fruits[i];
          f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
          if (f.y > H + 40 && f.vy > 0) s.fruits.splice(i, 1);
        }
        for (let i = s.trail.length - 1; i >= 0; i--) {
          s.trail[i].life -= dt;
          if (s.trail[i].life <= 0) s.trail.splice(i, 1);
        }
      }

      if (s) {
        ctx.font = '40px sans-serif'; ctx.textAlign = 'center';
        s.fruits.forEach((f) => ctx.fillText(f.icon, f.x, f.y));
        ctx.fillStyle = '#FB7185';
        s.trail.forEach((pt) => { ctx.globalAlpha = pt.life / 0.16; ctx.beginPath(); ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2); ctx.fill(); });
        ctx.globalAlpha = 1;
      }
      ctx.font = 'bold 20px Fredoka, sans-serif'; ctx.fillStyle = '#9A3412'; ctx.textAlign = 'left';
      ctx.fillText(`Score: ${s?.score || 0}   ${'❤️'.repeat(s?.lives || 0)}`, 16, 30);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas
        ref={ref}
        width={560}
        height={390}
        onPointerMove={(e) => {
          if (!ref.current) return;
          const r = ref.current.getBoundingClientRect();
          sliceAt(((e.clientX - r.left) / r.width) * 560, ((e.clientY - r.top) / r.height) * 390);
        }}
        onPointerDown={(e) => {
          if (!ref.current) return;
          const r = ref.current.getBoundingClientRect();
          sliceAt(((e.clientX - r.left) / r.width) * 560, ((e.clientY - r.top) / r.height) * 390);
        }}
        className="w-full max-w-[560px] rounded-3xl border-4 border-white shadow-xl cursor-crosshair touch-none"
      />
      <Overlay status={status} score={score} title="Fruit Slicer" note="Swipe/move over flying fruit! Never touch 💣 bombs!" onStart={reset} />
    </div>
  );
}

// 13. PENALTY KICK HERO
export function PenaltyKickGame({ onScore, playFx }) {
  const [shots, setShots] = useState(5);
  const [score, setScore] = useState(0);
  const [goalieZone, setGoalieZone] = useState(1);
  const [msg, setMsg] = useState('Pick a corner to shoot!');
  const [locked, setLocked] = useState(false);

  const zones = ['Top Left', 'Center', 'Top Right', 'Low Left', 'Low Mid', 'Low Right'];

  const shoot = (idx) => {
    if (locked || shots <= 0) return;
    setLocked(true);
    const dive = Math.floor(Math.random() * 6);
    setGoalieZone(dive);
    const saved = dive === idx;
    if (saved) {
      setMsg('🧤 SAVED! Close one!');
      playFx?.('wrong');
    } else {
      setMsg('⚽ GOOOAL!! Amazing shot!');
      setScore((s) => s + 1);
      playFx?.('treasure');
    }
    setShots((sh) => {
      const next = sh - 1;
      if (next === 0) onScore?.((score + (saved ? 0 : 1)) * 40);
      return next;
    });
    setTimeout(() => setLocked(false), 750);
  };

  const reset = () => { setShots(5); setScore(0); setMsg('Pick a corner to shoot!'); setLocked(false); };

  return (
    <div className="bg-gradient-to-b from-sky-400 via-emerald-400 to-green-600 rounded-3xl p-5 max-w-lg mx-auto border-4 border-white shadow-xl text-center space-y-4">
      <div className="flex justify-between font-display font-bold text-white text-lg">
        <span>⚽ Goals: {score}</span>
        <span>Shots Left: {shots}</span>
      </div>
      <div className="bg-white/25 backdrop-blur-sm border-4 border-white rounded-2xl p-3 grid grid-cols-3 gap-2">
        {zones.map((z, i) => (
          <button
            key={z}
            onClick={() => shoot(i)}
            disabled={locked || shots === 0}
            className={`h-24 rounded-xl border-2 font-display font-bold text-xs flex flex-col items-center justify-center transition ${
              locked && goalieZone === i
                ? 'bg-rose-500 border-white text-white scale-105'
                : 'bg-white/20 hover:bg-yellow-300/80 hover:text-slate-900 border-white/60 text-white'
            }`}
          >
            <span className="text-3xl mb-1">{locked && goalieZone === i ? '🧤' : '🎯'}</span>
            {z}
          </button>
        ))}
      </div>
      <div className="font-display font-bold text-yellow-200 text-lg">{msg}</div>
      {shots === 0 && (
        <button onClick={reset} className="btn-yellow px-8 py-3">Play Again (5 Shots)</button>
      )}
    </div>
  );
}

// 14. STACK TOWER
export function StackTowerGame({ onScore, playFx }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const stRef = useRef(null);

  const colors = ['#FF6B6B', '#F97316', '#FACC15', '#2DD4BF', '#3B82F6', '#A855F7'];

  const reset = () => {
    stRef.current = {
      blocks: [{ x: 160, w: 180, color: colors[0] }],
      moving: { x: 40, w: 180, dir: 1, sp: 210 },
      score: 0, alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('click');
  };

  const drop = () => {
    const s = stRef.current;
    if (!s || !s.alive) { reset(); return; }
    const top = s.blocks[s.blocks.length - 1];
    const left = Math.max(top.x, s.moving.x);
    const right = Math.min(top.x + top.w, s.moving.x + s.moving.w);
    const overlap = right - left;
    if (overlap <= 4) {
      s.alive = false; setStatus('over'); onScore?.(s.score * 25); playFx?.('wrong');
      return;
    }
    s.score += 1; setScore(s.score);
    s.blocks.push({ x: left, w: overlap, color: colors[s.blocks.length % colors.length] });
    s.moving = { x: 20, w: overlap, dir: 1, sp: Math.min(430, 210 + s.score * 14) };
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => { if (e.code === 'Space') { e.preventDefault(); drop(); } };
    window.addEventListener('keydown', kd);
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf, last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width, H = canvas.height;
      const s = stRef.current;

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#312E81'); bg.addColorStop(1, '#7C3AED');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      if (s && s.alive) {
        s.moving.x += s.moving.dir * s.moving.sp * dt;
        if (s.moving.x < 10) s.moving.dir = 1;
        if (s.moving.x + s.moving.w > W - 10) s.moving.dir = -1;
      }

      if (s) {
        const visible = s.blocks.slice(-11);
        visible.forEach((b, idx) => {
          const y = H - 32 - idx * 28;
          ctx.fillStyle = b.color;
          ctx.beginPath(); ctx.roundRect(b.x, y, b.w, 24, 6); ctx.fill();
        });
        if (s.alive) {
          const y = H - 32 - visible.length * 28;
          ctx.fillStyle = '#FDE047';
          ctx.beginPath(); ctx.roundRect(s.moving.x, y, s.moving.w, 24, 6); ctx.fill();
        }
      }
      ctx.font = 'bold 28px Fredoka, sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
      ctx.fillText(`Floors: ${s?.score || 0}`, W / 2, 40);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
  }, []);

  return (
    <div className="relative flex justify-center">
      <canvas ref={ref} width={500} height={400} onPointerDown={drop} className="w-full max-w-[500px] rounded-3xl border-4 border-white shadow-xl cursor-pointer touch-none" />
      <Overlay status={status} score={score * 25} title="Stack Tower" note="Tap or press SPACE to drop each block accurately!" onStart={reset} />
    </div>
  );
}
