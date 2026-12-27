import React, { useEffect, useRef, useState } from 'react';

function GameOverlay({ status, score, title, note, extra, onStart }) {
  if (status === 'playing') return null;
  return (
    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 z-10">
      <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center shadow-2xl border-4 border-yellow-300 animate-bounce-pop space-y-2.5">
        <div className="font-display text-2xl font-bold text-slate-900">
          {status === 'over' ? 'Race Over!' : title}
        </div>
        {status === 'over' && (
          <div className="font-display text-3xl font-bold text-purple-600">{score} pts</div>
        )}
        {extra && <div className="text-xs font-extrabold text-orange-600">{extra}</div>}
        {note && <p className="text-xs font-bold text-slate-500">{note}</p>}
        <button onClick={onStart} className="btn-orange w-full py-3 text-base">
          {status === 'over' ? 'RACE AGAIN' : 'START RACE'}
        </button>
      </div>
    </div>
  );
}

const VEHICLE_ICONS = {
  sportscar: { body: '#EF4444', stripe: '#FDE047', w: 36, h: 64, bike: false },
  superbike: { body: '#F97316', stripe: '#FFFFFF', w: 22, h: 56, bike: true },
  f1: { body: '#2563EB', stripe: '#FACC15', w: 34, h: 68, bike: false, f1: true },
  police: { body: '#1E293B', stripe: '#FFFFFF', w: 36, h: 66, bike: false, siren: true },
  truck: { body: '#9333EA', stripe: '#FDE047', w: 46, h: 74, bike: false, monster: true },
  scooter: { body: '#14B8A6', stripe: '#FEF08A', w: 22, h: 50, bike: true },
  buggy: { body: '#D97706', stripe: '#1E293B', w: 40, h: 60, bike: false },
  taxi: { body: '#FACC15', stripe: '#1E293B', w: 36, h: 64, bike: false },
  ambulance: { body: '#FFFFFF', stripe: '#EF4444', w: 40, h: 68, bike: false, siren: true },
  snowmobile: { body: '#0EA5E9', stripe: '#E0F2FE', w: 30, h: 60, bike: true },
};

const TRAFFIC_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#F43F5E'];

function drawVehicle(ctx, x, y, v, tilt = 0, nitro = false, now = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Nitro flame
  if (nitro) {
    const fl = 14 + Math.sin(now * 0.04) * 6;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(-v.w * 0.25, v.h / 2 - 2);
    ctx.lineTo(0, v.h / 2 + fl + 12);
    ctx.lineTo(v.w * 0.25, v.h / 2 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(-v.w * 0.14, v.h / 2 - 2);
    ctx.lineTo(0, v.h / 2 + fl + 3);
    ctx.lineTo(v.w * 0.14, v.h / 2 - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.roundRect(-v.w / 2 + 4, -v.h / 2 + 6, v.w, v.h, v.bike ? 10 : 8);
  ctx.fill();

  if (v.bike) {
    // Tires
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-5, -v.h / 2 - 2, 10, 14);
    ctx.fillRect(-5, v.h / 2 - 12, 10, 14);
    // Handlebars
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-v.w * 0.72, -v.h * 0.2);
    ctx.lineTo(v.w * 0.72, -v.h * 0.2);
    ctx.stroke();
    // Body
    ctx.fillStyle = v.body;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-v.w / 2 + 2, -v.h / 2 + 4, v.w - 4, v.h - 8, 9);
    ctx.fill();
    ctx.stroke();
    // Rider helmet
    ctx.fillStyle = v.stripe;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-6, -5, 12, 5);
  } else {
    // Wheels
    ctx.fillStyle = '#0F172A';
    const ww = v.monster ? 10 : 6;
    const wh = v.monster ? 18 : 14;
    ctx.fillRect(-v.w / 2 - ww / 2 + 1, -v.h / 2 + 6, ww, wh);
    ctx.fillRect(v.w / 2 - ww / 2 - 1, -v.h / 2 + 6, ww, wh);
    ctx.fillRect(-v.w / 2 - ww / 2 + 1, v.h / 2 - 6 - wh, ww, wh);
    ctx.fillRect(v.w / 2 - ww / 2 - 1, v.h / 2 - 6 - wh, ww, wh);
    // Chassis
    ctx.fillStyle = v.body;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-v.w / 2, -v.h / 2, v.w, v.h, v.f1 ? 6 : 9);
    ctx.fill();
    ctx.stroke();
    // Stripe
    ctx.fillStyle = v.stripe;
    ctx.fillRect(-4, -v.h / 2 + 2, 8, v.h - 4);
    // Windshield
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.roundRect(-v.w / 2 + 5, -v.h / 4 - 4, v.w - 10, 15, 4);
    ctx.fill();
    // Headlights
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-v.w / 2 + 4, -v.h / 2 + 1, 7, 4);
    ctx.fillRect(v.w / 2 - 11, -v.h / 2 + 1, 7, 4);
    // Siren
    if (v.siren) {
      const flash = Math.floor(now / 120) % 2 === 0;
      ctx.fillStyle = flash ? '#EF4444' : '#3B82F6';
      ctx.fillRect(-9, -2, 8, 5);
      ctx.fillStyle = flash ? '#3B82F6' : '#EF4444';
      ctx.fillRect(1, -2, 8, 5);
    }
    // Spoiler for F1 / sport
    if (v.f1) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-v.w / 2 - 4, v.h / 2 - 8, v.w + 8, 7);
    }
  }
  ctx.restore();
}

// 1. MULTI-LANE HIGHWAY RACER (Cars, Bikes, F1, Police, Trucks, Scooters)
export function HighwayRacerEngine({
  title = 'Turbo Highway GT',
  vehicle = 'sportscar',
  sideBg = '#16A34A',
  roadBg = '#334155',
  laneColor = '#FDE047',
  accent = '#F97316',
  baseSpeed = 300,
  lanes = 4,
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const keysRef = useRef({});
  const touchSteerRef = useRef(0);
  const touchNitroRef = useRef(false);
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [bestInfo, setBestInfo] = useState('');

  const hero = VEHICLE_ICONS[vehicle] || VEHICLE_ICONS.sportscar;

  const reset = () => {
    stRef.current = {
      x: 280,
      targetX: 280,
      speed: baseSpeed,
      dist: 0,
      coins: 0,
      score: 0,
      nitro: 100,
      nitroOn: false,
      scroll: 0,
      traffic: [],
      pickups: [],
      particles: [],
      popups: [],
      spawnT: 0,
      coinT: 0,
      alive: true,
      nearMiss: 0,
    };
    setScore(0);
    setBestInfo('');
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Space', 'ArrowUp'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
      if (e.code === 'Space' && status !== 'playing') reset();
    };
    const ku = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [status]);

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
      const roadW = 360;
      const roadX = (W - roadW) / 2;
      const laneW = roadW / lanes;
      const s = stRef.current;

      // Side environment
      ctx.fillStyle = sideBg;
      ctx.fillRect(0, 0, W, H);

      // Scrolling roadside stripes & props
      const scroll = s ? s.scroll : now * 0.16;
      for (let y = (scroll % 80) - 80; y < H + 80; y += 80) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(0, y, roadX, 34);
        ctx.fillRect(roadX + roadW, y, W - (roadX + roadW), 34);
        // Roadside trees/lamps
        ctx.fillStyle = 'rgba(15,23,42,0.18)';
        ctx.beginPath();
        ctx.arc(roadX * 0.45, y + 36, 16, 0, Math.PI * 2);
        ctx.arc(W - roadX * 0.45, y + 16, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(roadX * 0.45, y + 32, 12, 0, Math.PI * 2);
        ctx.arc(W - roadX * 0.45, y + 12, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Asphalt Road
      ctx.fillStyle = roadBg;
      ctx.fillRect(roadX, 0, roadW, H);
      // Curbs
      for (let y = (scroll % 40) - 40; y < H + 40; y += 40) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(roadX - 8, y, 8, 20);
        ctx.fillRect(roadX + roadW, y, 8, 20);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(roadX - 8, y + 20, 8, 20);
        ctx.fillRect(roadX + roadW, y + 20, 8, 20);
      }

      // Dashed lane dividers
      ctx.fillStyle = laneColor;
      for (let l = 1; l < lanes; l++) {
        const lx = roadX + l * laneW;
        for (let y = (scroll % 64) - 64; y < H + 64; y += 64) {
          ctx.fillRect(lx - 3, y, 6, 32);
        }
      }

      if (s && s.alive) {
        const k = keysRef.current;
        const steer =
          (k.ArrowLeft || k.KeyA ? -1 : 0) +
          (k.ArrowRight || k.KeyD ? 1 : 0) +
          touchSteerRef.current;
        const wantNitro = Boolean(k.Space || k.ArrowUp || k.KeyW || touchNitroRef.current);
        s.nitroOn = wantNitro && s.nitro > 4;
        if (s.nitroOn) {
          s.nitro = Math.max(0, s.nitro - dt * 36);
        } else {
          s.nitro = Math.min(100, s.nitro + dt * 10);
        }

        const curSpeed = (baseSpeed + Math.min(260, s.dist * 0.08)) * (s.nitroOn ? 1.55 : 1);
        s.speed = curSpeed;
        s.scroll += curSpeed * dt;
        s.dist += curSpeed * dt * 0.14;
        s.score = Math.floor(s.dist + s.coins * 15 + s.nearMiss * 25);

        s.x = Math.max(
          roadX + hero.w / 2 + 6,
          Math.min(roadX + roadW - hero.w / 2 - 6, s.x + steer * 340 * dt)
        );

        // Spawn traffic
        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.spawnT = Math.max(0.42, 0.98 - s.dist * 0.0005);
          const lane = Math.floor(Math.random() * lanes);
          const tx = roadX + lane * laneW + laneW / 2;
          const tooClose = s.traffic.some((t) => Math.abs(t.x - tx) < 30 && t.y < 110);
          if (!tooClose) {
            const isBike = Math.random() < 0.25;
            s.traffic.push({
              x: tx,
              y: -80,
              w: isBike ? 22 : 36,
              h: isBike ? 50 : 62,
              bike: isBike,
              speed: 95 + Math.random() * 110,
              body: TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)],
              stripe: '#FFFFFF',
              passed: false,
            });
          }
        }

        // Spawn coins / nitro refills
        s.coinT -= dt;
        if (s.coinT <= 0) {
          s.coinT = 0.9;
          const lane = Math.floor(Math.random() * lanes);
          const cx = roadX + lane * laneW + laneW / 2;
          const kind = Math.random() < 0.22 ? 'nitro' : 'coin';
          s.pickups.push({ x: cx, y: -30, kind });
        }

        const py = H - 78;
        // Move & check traffic
        for (const t of s.traffic) {
          t.y += (curSpeed - t.speed) * dt;
          if (!t.passed && t.y > py + hero.h / 2) {
            t.passed = true;
            if (Math.abs(t.x - s.x) < laneW * 0.92) {
              s.nearMiss += 1;
              s.popups.push({ x: s.x, y: py - 40, text: 'NEAR MISS +25!', color: '#38BDF8', life: 0.7 });
              playFx?.('coin');
            }
          }
          if (
            Math.abs(t.x - s.x) < (t.w + hero.w) * 0.42 &&
            Math.abs(t.y - py) < (t.h + hero.h) * 0.42
          ) {
            s.alive = false;
            setStatus('over');
            setScore(s.score);
            setBestInfo(`${Math.floor(s.dist)}m • ${s.coins} coins • ${s.nearMiss} near misses`);
            onScore?.(s.score);
            playFx?.('wrong');
          }
        }
        s.traffic = s.traffic.filter((t) => t.y < H + 100);

        // Pickups
        for (let i = s.pickups.length - 1; i >= 0; i--) {
          const pk = s.pickups[i];
          pk.y += curSpeed * dt;
          if (Math.hypot(pk.x - s.x, pk.y - py) < 36) {
            if (pk.kind === 'coin') {
              s.coins += 1;
              playFx?.('coin');
            } else {
              s.nitro = Math.min(100, s.nitro + 35);
              s.popups.push({ x: s.x, y: py - 35, text: 'NITRO +35%', color: '#FDE047', life: 0.7 });
              playFx?.('correct');
            }
            s.pickups.splice(i, 1);
          } else if (pk.y > H + 40) {
            s.pickups.splice(i, 1);
          }
        }

        // Speed lines during nitro
        if (s.nitroOn) {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 6; i++) {
            const lx = roadX + Math.random() * roadW;
            const ly = Math.random() * H;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx, ly + 42);
            ctx.stroke();
          }
        }

        // Render traffic & pickups
        s.pickups.forEach((pk) => {
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pk.kind === 'coin' ? '🪙' : '⚡', pk.x, pk.y);
        });
        s.traffic.forEach((t) => drawVehicle(ctx, t.x, t.y, t, 0, false, now));
        drawVehicle(ctx, s.x, py, hero, steer * 0.14, s.nitroOn, now);

        // Popups
        for (let i = s.popups.length - 1; i >= 0; i--) {
          const p = s.popups[i];
          p.y -= 45 * dt;
          p.life -= dt;
          ctx.globalAlpha = Math.max(0, p.life / 0.7);
          ctx.font = 'bold 14px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.globalAlpha = 1;
          if (p.life <= 0) s.popups.splice(i, 1);
        }

        // HUD
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.beginPath();
        ctx.roundRect(10, 10, 152, 56, 12);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE ${s.score}`, 20, 32);
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 13px Fredoka, sans-serif';
        ctx.fillText(`${Math.round(curSpeed * 0.42)} km/h`, 20, 52);

        // Nitro bar
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.beginPath();
        ctx.roundRect(W - 144, 10, 134, 30, 10);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.roundRect(W - 138, 16, Math.max(4, (s.nitro / 100) * 122), 18, 7);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`NITRO ${Math.round(s.nitro)}%`, W - 77, 29);

        setScore(s.score);
      } else {
        drawVehicle(ctx, W / 2, H - 78, hero, 0, true, now);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [baseSpeed, lanes, roadBg, sideBg, laneColor, accent, hero]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-800 select-none touch-none">
      <canvas ref={ref} width={560} height={420} className="w-full h-full block" />
      <GameOverlay
        status={status}
        score={score}
        title={title}
        extra={bestInfo}
        note="← → / A D to Steer • Hold SPACE for NITRO BOOST!"
        onStart={reset}
      />
      {/* Floating Mobile Touch Steering + Nitro */}
      {status === 'playing' && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 select-none touch-none z-10">
          <div className="pointer-events-auto flex gap-2">
            <button
              onPointerDown={() => { touchSteerRef.current = -1; }}
              onPointerUp={() => { touchSteerRef.current = 0; }}
              onPointerLeave={() => { touchSteerRef.current = 0; }}
              onPointerCancel={() => { touchSteerRef.current = 0; }}
              className="btn-blue px-6 py-3.5 text-xl opacity-85 active:opacity-100"
            >
              ◀
            </button>
            <button
              onPointerDown={() => { touchSteerRef.current = 1; }}
              onPointerUp={() => { touchSteerRef.current = 0; }}
              onPointerLeave={() => { touchSteerRef.current = 0; }}
              onPointerCancel={() => { touchSteerRef.current = 0; }}
              className="btn-blue px-6 py-3.5 text-xl opacity-85 active:opacity-100"
            >
              ▶
            </button>
          </div>
          <button
            onPointerDown={() => { touchNitroRef.current = true; }}
            onPointerUp={() => { touchNitroRef.current = false; }}
            onPointerLeave={() => { touchNitroRef.current = false; }}
            onPointerCancel={() => { touchNitroRef.current = false; }}
            className="pointer-events-auto btn-orange px-6 py-3.5 text-sm opacity-90 active:opacity-100"
          >
            ⚡ NITRO
          </button>
        </div>
      )}
    </div>
  );
}

// 2. HILL CLIMB & BIKE / CAR STUNT ENGINE
export function MotoStuntHillEngine({
  title = 'Dirt Bike Mountain X',
  skyTop = '#38BDF8',
  skyBot = '#E0F2FE',
  groundColor = '#16A34A',
  dirtColor = '#92400E',
  emoji = '🏍️',
  hillAmp = 54,
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const keysRef = useRef({});
  const touchRef = useRef({ gas: false, brake: false });
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [info, setInfo] = useState('');

  const terrainY = (x) =>
    315 - Math.sin(x * 0.0085) * hillAmp - Math.cos(x * 0.019) * (hillAmp * 0.35);
  const terrainSlope = (x) => (terrainY(x + 4) - terrainY(x - 4)) / 8;

  const reset = () => {
    stRef.current = {
      x: 100,
      y: terrainY(100) - 22,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      fuel: 100,
      coins: 0,
      flips: 0,
      rotAccum: 0,
      score: 0,
      airborne: false,
      items: [],
      nextItemX: 280,
      popups: [],
      alive: true,
    };
    setScore(0);
    setInfo('');
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
      if (e.code === 'Space' && status !== 'playing') reset();
    };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [status]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const s = stRef.current;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, skyTop);
      g.addColorStop(1, skyBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      const camX = s ? s.x - 160 : 0;

      if (s && s.alive) {
        const k = keysRef.current;
        const gas = Boolean(k.ArrowRight || k.KeyD || k.ArrowUp || k.KeyW || touchRef.current.gas);
        const brake = Boolean(k.ArrowLeft || k.KeyA || k.ArrowDown || k.KeyS || touchRef.current.brake);

        s.fuel = Math.max(0, s.fuel - dt * (gas ? 5.2 : 2.2));
        if (s.fuel <= 0) {
          s.alive = false;
          setStatus('over');
          setScore(s.score);
          setInfo(`Out of fuel! ${s.flips} flips • ${s.coins} coins`);
          onScore?.(s.score);
          playFx?.('wrong');
        }

        const gy = terrainY(s.x);
        const slope = terrainSlope(s.x);
        const onGround = s.y >= gy - 20;

        if (onGround) {
          if (s.airborne) {
            // Landed! Check if upside down
            const normAngle = Math.abs(((s.angle + Math.PI) % (Math.PI * 2)) - Math.PI);
            if (normAngle > 2.05) {
              s.alive = false;
              setStatus('over');
              setScore(s.score);
              setInfo(`Crashed! ${s.flips} flips • ${s.coins} coins`);
              onScore?.(s.score);
              playFx?.('wrong');
            } else {
              const earnedFlips = Math.floor(Math.abs(s.rotAccum) / 5.2);
              if (earnedFlips > 0) {
                s.flips += earnedFlips;
                s.popups.push({ x: s.x, y: s.y - 46, text: `${earnedFlips}x FLIP +${earnedFlips * 120}!`, color: '#FACC15', life: 1.0 });
                playFx?.('treasure');
              }
            }
            s.rotAccum = 0;
            s.airborne = false;
          }
          s.y = gy - 20;
          if (gas) s.vx += 320 * dt;
          if (brake) s.vx -= 250 * dt;
          // Gravity along slope
          s.vx += slope * 150 * dt;
          s.vx *= Math.pow(0.86, dt * 6);
          s.vx = Math.max(-90, Math.min(470, s.vx));
          s.vy = s.vx * slope;
          s.angle += (Math.atan(slope) - s.angle) * Math.min(1, dt * 10);
          s.angVel = 0;
        } else {
          s.airborne = true;
          s.vy += 680 * dt;
          const spin = (brake ? -5.8 : 0) + (gas ? 5.2 : 0);
          s.angVel += spin * dt;
          s.angVel *= 0.96;
          s.angle += s.angVel * dt;
          s.rotAccum += s.angVel * dt;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < 40) { s.x = 40; s.vx = 0; }

        // Spawn coins & fuel cans ahead
        while (s.nextItemX < s.x + W + 200) {
          const isFuel = s.nextItemX % 760 < 80;
          s.items.push({
            x: s.nextItemX,
            y: terrainY(s.nextItemX) - 34,
            kind: isFuel ? 'fuel' : 'coin',
          });
          s.nextItemX += 110 + Math.random() * 50;
        }
        for (let i = s.items.length - 1; i >= 0; i--) {
          const it = s.items[i];
          if (Math.hypot(it.x - s.x, it.y - s.y) < 34) {
            if (it.kind === 'fuel') {
              s.fuel = Math.min(100, s.fuel + 45);
              s.popups.push({ x: it.x, y: it.y - 20, text: 'FUEL!', color: '#4ADE80', life: 0.8 });
              playFx?.('correct');
            } else {
              s.coins += 1;
              playFx?.('coin');
            }
            s.items.splice(i, 1);
          } else if (it.x < camX - 100) {
            s.items.splice(i, 1);
          }
        }

        s.score = Math.max(s.score, Math.floor((s.x - 100) * 0.15 + s.coins * 15 + s.flips * 120));
        setScore(s.score);
      }

      // Draw scrolling hills
      ctx.save();
      ctx.translate(-camX, 0);
      ctx.beginPath();
      ctx.moveTo(camX - 20, H);
      for (let x = Math.floor(camX) - 20; x <= camX + W + 30; x += 14) {
        ctx.lineTo(x, terrainY(x));
      }
      ctx.lineTo(camX + W + 30, H);
      ctx.closePath();
      ctx.fillStyle = dirtColor;
      ctx.fill();
      ctx.strokeStyle = groundColor;
      ctx.lineWidth = 14;
      ctx.stroke();

      // Items
      if (s) {
        s.items.forEach((it) => {
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.kind === 'fuel' ? '⛽' : '🪙', it.x, it.y);
        });

        // Vehicle
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.font = '40px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.scale(-1, 1);
        ctx.fillText(emoji, 0, -4);
        ctx.restore();

        // Popups
        for (let i = s.popups.length - 1; i >= 0; i--) {
          const p = s.popups[i];
          p.y -= 35 * dt;
          p.life -= dt;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = 'bold 16px Fredoka, sans-serif';
          ctx.fillStyle = p.color;
          ctx.textAlign = 'center';
          ctx.fillText(p.text, p.x, p.y);
          ctx.globalAlpha = 1;
          if (p.life <= 0) s.popups.splice(i, 1);
        }
      }
      ctx.restore();

      // HUD
      if (s) {
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.beginPath();
        ctx.roundRect(10, 10, 148, 48, 12);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE ${s.score}`, 20, 30);
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.fillText(`FLIPS ${s.flips}  🪙 ${s.coins}`, 20, 48);

        // Fuel Bar
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.beginPath();
        ctx.roundRect(W - 140, 10, 130, 28, 10);
        ctx.fill();
        ctx.fillStyle = s.fuel < 25 ? '#EF4444' : '#22C55E';
        ctx.beginPath();
        ctx.roundRect(W - 134, 15, Math.max(3, (s.fuel / 100) * 118), 18, 7);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`⛽ ${Math.round(s.fuel)}%`, W - 75, 28);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [skyTop, skyBot, groundColor, dirtColor, emoji, hillAmp]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-sky-900 select-none touch-none">
      <canvas ref={ref} width={560} height={400} className="w-full h-full block" />
      <GameOverlay
        status={status}
        score={score}
        title={title}
        extra={info}
        note="HOLD GAS (→) to race & tilt • BRAKE (←) to flip in mid-air!"
        onStart={reset}
      />
      {status === 'playing' && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between gap-3 select-none touch-none z-10">
          <button
            onPointerDown={() => { touchRef.current.brake = true; }}
            onPointerUp={() => { touchRef.current.brake = false; }}
            onPointerLeave={() => { touchRef.current.brake = false; }}
            onPointerCancel={() => { touchRef.current.brake = false; }}
            className="pointer-events-auto btn-coral px-5 py-3.5 text-sm opacity-90 active:opacity-100"
          >
            ◀ BRAKE / FLIP
          </button>
          <button
            onPointerDown={() => { touchRef.current.gas = true; }}
            onPointerUp={() => { touchRef.current.gas = false; }}
            onPointerLeave={() => { touchRef.current.gas = false; }}
            onPointerCancel={() => { touchRef.current.gas = false; }}
            className="pointer-events-auto btn-teal px-5 py-3.5 text-sm opacity-90 active:opacity-100"
          >
            GAS / FLIP ▶
          </button>
        </div>
      )}
    </div>
  );
}

// 3. DRAG RACE ENGINE (3-2-1-GO + Gear Shifts + Nitro!)
export function DragRaceEngine({
  title = 'Street Drag Kings',
  heroEmoji = '🏎️',
  oppEmoji = '🚗',
  bgColor = '#1E293B',
  onScore,
  playFx,
}) {
  const [phase, setPhase] = useState('ready'); // ready | countdown | racing | over
  const [light, setLight] = useState(0);
  const [gear, setGear] = useState(1);
  const [rpm, setRpm] = useState(0);
  const [heroX, setHeroX] = useState(0);
  const [oppX, setOppX] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('');
  const stRef = useRef(null);

  const startRace = () => {
    stRef.current = {
      phase: 'countdown',
      t: 0,
      heroX: 0,
      heroV: 0,
      oppX: 0,
      oppV: 0,
      gear: 1,
      rpm: 0,
      perfects: 0,
    };
    setPhase('countdown');
    setLight(1);
    setGear(1);
    setRpm(0);
    setHeroX(0);
    setOppX(0);
    setMsg('GET READY...');
    playFx?.('click');
  };

  const shiftUp = () => {
    const s = stRef.current;
    if (!s || s.phase !== 'racing' || s.gear >= 6) return;
    if (s.rpm >= 72 && s.rpm <= 94) {
      s.heroV += 22;
      s.perfects += 1;
      setMsg('PERFECT SHIFT! ⚡');
      playFx?.('treasure');
    } else if (s.rpm > 94) {
      s.heroV = Math.max(8, s.heroV - 6);
      setMsg('OVER-REV!');
      playFx?.('wrong');
    } else {
      s.heroV += 6;
      setMsg('GOOD SHIFT');
      playFx?.('coin');
    }
    s.gear += 1;
    s.rpm = 30;
    setGear(s.gear);
  };

  useEffect(() => {
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stRef.current;
      if (s) {
        if (s.phase === 'countdown') {
          s.t += dt;
          if (s.t > 0.7 && s.t < 1.4) setLight(2);
          else if (s.t >= 1.4 && s.t < 2.1) setLight(3);
          else if (s.t >= 2.1) {
            s.phase = 'racing';
            setPhase('racing');
            setLight(4);
            setMsg('GO! SHIFT IN GREEN!');
            playFx?.('coin');
          }
        } else if (s.phase === 'racing') {
          s.rpm = Math.min(100, s.rpm + (42 + s.gear * 5) * dt);
          s.heroV += (14 + s.gear * 3.5) * dt * (s.rpm > 95 ? 0.2 : 1);
          s.heroX += s.heroV * dt;
          s.oppV += 26 * dt;
          s.oppX += s.oppV * dt;
          setRpm(Math.round(s.rpm));
          setHeroX(Math.min(100, (s.heroX / 320) * 100));
          setOppX(Math.min(100, (s.oppX / 320) * 100));

          if (s.heroX >= 320 || s.oppX >= 320) {
            s.phase = 'over';
            const won = s.heroX >= s.oppX;
            const pts = won ? 180 + s.perfects * 60 : 40 + s.perfects * 30;
            setScore(pts);
            setMsg(won ? `YOU WIN! (${s.perfects} Perfect Shifts)` : 'So Close! Shift in the green zone!');
            setPhase('over');
            onScore?.(pts);
            playFx?.(won ? 'treasure' : 'wrong');
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const kd = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (phase === 'racing') shiftUp();
        else if (phase === 'ready' || phase === 'over') startRace();
      }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [phase]);

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className="relative w-full h-full p-4 sm:p-8 text-white flex flex-col justify-between gap-4 overflow-hidden select-none touch-none"
    >
      <div className="flex items-center justify-between">
        <div className="font-display text-xl sm:text-3xl font-bold">{title}</div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((l) => (
            <span
              key={l}
              className={`w-5 h-5 rounded-full border border-white/50 ${
                l === 4 && light === 4
                  ? 'bg-emerald-400 shadow-[0_0_12px_#4ADE80]'
                  : light >= l && l < 4
                  ? 'bg-rose-500 shadow-[0_0_12px_#F43F5E]'
                  : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Lanes */}
      <div className="flex-1 flex flex-col justify-center gap-5 bg-slate-800/80 p-4 sm:p-6 rounded-3xl border border-white/15">
        <div className="relative h-20 sm:h-24 rounded-2xl bg-slate-700/80 border-b-2 border-dashed border-yellow-300/60 flex items-center overflow-hidden">
          <span
            className="absolute text-5xl sm:text-6xl transition-none"
            style={{ left: `${Math.min(88, oppX * 0.88)}%`, transform: 'scaleX(-1)' }}
          >
            {oppEmoji}
          </span>
          <span className="ml-auto mr-3 text-xs font-extrabold text-slate-300">RIVAL</span>
        </div>
        <div className="relative h-20 sm:h-24 rounded-2xl bg-slate-700/80 border-b-2 border-dashed border-emerald-300/60 flex items-center overflow-hidden">
          <span
            className="absolute text-5xl sm:text-6xl transition-none"
            style={{ left: `${Math.min(88, heroX * 0.88)}%`, transform: 'scaleX(-1)' }}
          >
            {heroEmoji}
          </span>
          <span className="ml-auto mr-3 text-xs font-extrabold text-emerald-300">YOU</span>
        </div>
      </div>

      {/* RPM Tachometer */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs sm:text-sm font-extrabold">
          <span>GEAR {gear}/6</span>
          <span className="text-yellow-300">{msg || 'Press Start!'}</span>
        </div>
        <div className="relative h-9 rounded-full bg-slate-900 overflow-hidden border-2 border-white/30">
          <div className="absolute top-0 bottom-0 bg-emerald-500/50" style={{ left: '72%', width: '22%' }} />
          <div
            className={`h-full transition-none ${
              rpm >= 72 && rpm <= 94 ? 'bg-emerald-400' : rpm > 94 ? 'bg-rose-500' : 'bg-amber-400'
            }`}
            style={{ width: `${rpm}%` }}
          />
        </div>
      </div>

      {phase === 'racing' ? (
        <button onPointerDown={shiftUp} className="btn-orange w-full py-5 text-xl">
          SHIFT UP (SPACE) — GEAR {gear}
        </button>
      ) : (
        <button onClick={startRace} className="btn-teal w-full py-5 text-xl">
          {phase === 'over' ? `RACE AGAIN (${score} pts)` : 'LAUNCH RACE'}
        </button>
      )}
    </div>
  );
}

// 4. TOP-DOWN DRIFT ARENA (Tire skid marks, smoke & drift combos!)
export function DriftArenaEngine({
  title = 'Tokyo Drift Arena',
  carColor = '#EC4899',
  asphalt = '#1E293B',
  onScore,
  playFx,
}) {
  const ref = useRef(null);
  const stRef = useRef(null);
  const keysRef = useRef({});
  const touchRef = useRef({ left: false, right: false, gas: false });
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);

  const reset = () => {
    stRef.current = {
      x: 280,
      y: 210,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      timeLeft: 45,
      score: 0,
      combo: 1,
      skids: [],
      smoke: [],
      checkpoint: { x: 420, y: 120 },
      alive: true,
    };
    setScore(0);
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      keysRef.current[e.code] = true;
    };
    const ku = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', kd, { passive: false });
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

      ctx.fillStyle = asphalt;
      ctx.fillRect(0, 0, W, H);
      // Arena border ring
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, W - 36, H - 36);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 100, 0, Math.PI * 2);
      ctx.stroke();

      if (s && s.alive) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.timeLeft <= 0) {
          s.alive = false;
          setStatus('over');
          setScore(Math.floor(s.score));
          onScore?.(Math.floor(s.score));
          playFx?.('treasure');
        }

        const k = keysRef.current;
        const left = Boolean(k.ArrowLeft || k.KeyA || touchRef.current.left);
        const right = Boolean(k.ArrowRight || k.KeyD || touchRef.current.right);
        const gas = Boolean(k.ArrowUp || k.KeyW || k.Space || touchRef.current.gas);

        if (left) s.angle -= 3.6 * dt;
        if (right) s.angle += 3.6 * dt;

        const fx = Math.cos(s.angle);
        const fy = Math.sin(s.angle);
        if (gas) {
          s.vx += fx * 380 * dt;
          s.vy += fy * 380 * dt;
        }
        s.vx *= Math.pow(0.76, dt * 6);
        s.vy *= Math.pow(0.76, dt * 6);

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < 32 || s.x > W - 32) { s.x = Math.max(32, Math.min(W - 32, s.x)); s.vx *= -0.5; }
        if (s.y < 32 || s.y > H - 32) { s.y = Math.max(32, Math.min(H - 32, s.y)); s.vy *= -0.5; }

        // Compute drift slip angle
        const spd = Math.hypot(s.vx, s.vy);
        if (spd > 65) {
          const velAngle = Math.atan2(s.vy, s.vx);
          let diff = Math.abs(velAngle - s.angle) % (Math.PI * 2);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff > 0.35) {
            s.score += diff * spd * dt * 0.25;
            s.skids.push({ x: s.x, y: s.y, life: 2.5 });
            if (s.skids.length > 260) s.skids.shift();
            if (Math.random() < 0.65) {
              s.smoke.push({ x: s.x, y: s.y, r: 5, life: 0.45 });
            }
          }
        }

        // Checkpoint bonus
        if (Math.hypot(s.x - s.checkpoint.x, s.y - s.checkpoint.y) < 38) {
          s.score += 120;
          s.checkpoint = {
            x: 80 + Math.random() * (W - 160),
            y: 80 + Math.random() * (H - 160),
          };
          playFx?.('coin');
        }

        // Draw skids & smoke
        s.skids.forEach((sk) => {
          sk.life -= dt;
          ctx.fillStyle = `rgba(0,0,0,${Math.max(0, sk.life * 0.2)})`;
          ctx.beginPath();
          ctx.arc(sk.x, sk.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        s.skids = s.skids.filter((sk) => sk.life > 0);
        s.smoke.forEach((sm) => {
          sm.life -= dt;
          sm.r += dt * 16;
          ctx.fillStyle = `rgba(255,255,255,${Math.max(0, sm.life)})`;
          ctx.beginPath();
          ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
          ctx.fill();
        });
        s.smoke = s.smoke.filter((sm) => sm.life > 0);

        // Checkpoint ring
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.checkpoint.x, s.checkpoint.y, 26 + Math.sin(now * 0.008) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏁', s.checkpoint.x, s.checkpoint.y);

        // Car
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle + Math.PI / 2);
        ctx.fillStyle = carColor;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-14, -24, 28, 48, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(-10, -12, 20, 11);
        ctx.restore();

        // HUD
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Fredoka, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`DRIFT ${Math.floor(s.score)}`, 24, 40);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FDE047';
        ctx.fillText(`⏱ ${Math.ceil(s.timeLeft)}s`, W - 24, 40);

        setScore(Math.floor(s.score));
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [carColor, asphalt]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-900 select-none touch-none">
      <canvas ref={ref} width={560} height={420} className="w-full h-full block" />
      <GameOverlay
        status={status}
        score={score}
        title={title}
        note="Slide sideways to rack up DRIFT points & hit 🏁 rings!"
        onStart={reset}
      />
      {status === 'playing' && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between gap-2 select-none touch-none z-10">
          <button
            onPointerDown={() => { touchRef.current.left = true; }}
            onPointerUp={() => { touchRef.current.left = false; }}
            onPointerLeave={() => { touchRef.current.left = false; }}
            onPointerCancel={() => { touchRef.current.left = false; }}
            className="pointer-events-auto btn-purple px-6 py-3.5 text-xl opacity-90 active:opacity-100"
          >
            ↺
          </button>
          <button
            onPointerDown={() => { touchRef.current.gas = true; }}
            onPointerUp={() => { touchRef.current.gas = false; }}
            onPointerLeave={() => { touchRef.current.gas = false; }}
            onPointerCancel={() => { touchRef.current.gas = false; }}
            className="pointer-events-auto btn-orange px-6 py-3.5 text-sm opacity-90 active:opacity-100"
          >
            🔥 GAS & DRIFT
          </button>
          <button
            onPointerDown={() => { touchRef.current.right = true; }}
            onPointerUp={() => { touchRef.current.right = false; }}
            onPointerLeave={() => { touchRef.current.right = false; }}
            onPointerCancel={() => { touchRef.current.right = false; }}
            className="pointer-events-auto btn-purple px-6 py-3.5 text-xl opacity-90 active:opacity-100"
          >
            ↻
          </button>
        </div>
      )}
    </div>
  );
}
