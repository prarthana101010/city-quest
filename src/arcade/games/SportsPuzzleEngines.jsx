import React, { useEffect, useRef, useState } from 'react';

// 8. TIMING BAR SPORTS ENGINE (Hoops, Cricket, Baseball, Archery, Darts, Golf, Bowling, Boxing, Badminton, Cycling)
export function TimingBarSportsEngine({
  title = 'Hoops Dunk Hero',
  heroEmoji = '🏀',
  targetEmoji = '🥅',
  actionLabel = 'SHOOT!',
  accent = 'from-orange-500 to-amber-400',
  onScore,
  playFx,
}) {
  const [phase, setPhase] = useState('ready'); // ready | playing | over
  const [pos, setPos] = useState(50);
  const [sweet, setSweet] = useState({ start: 40, width: 22 });
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState('');
  const dirRef = useRef(1);
  const speedRef = useRef(92);
  const posRef = useRef(50);
  const totalRounds = 8;

  const start = () => {
    setScore(0);
    setRound(1);
    setStreak(0);
    setFeedback('');
    speedRef.current = 95;
    setSweet({ start: 38, width: 24 });
    posRef.current = 10;
    dirRef.current = 1;
    setPhase('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      posRef.current += dirRef.current * speedRef.current * dt;
      if (posRef.current >= 98) { posRef.current = 98; dirRef.current = -1; }
      if (posRef.current <= 2) { posRef.current = 2; dirRef.current = 1; }
      setPos(posRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const strike = () => {
    if (phase !== 'playing') return;
    const p = posRef.current;
    const center = sweet.start + sweet.width / 2;
    const dist = Math.abs(p - center);
    let gained = 0;
    if (dist <= sweet.width * 0.22) {
      gained = 60 + streak * 15;
      setStreak((s) => s + 1);
      setFeedback(`PERFECT! +${gained} 🔥`);
      playFx?.('treasure');
    } else if (dist <= sweet.width * 0.58) {
      gained = 30 + streak * 5;
      setStreak((s) => s + 1);
      setFeedback(`GREAT HIT! +${gained}`);
      playFx?.('coin');
    } else {
      setStreak(0);
      setFeedback('MISS! Try timing the green zone');
      playFx?.('wrong');
    }

    const nextScore = score + gained;
    setScore(nextScore);

    if (round >= totalRounds) {
      setPhase('over');
      onScore?.(nextScore);
      return;
    }

    setRound((r) => r + 1);
    speedRef.current = Math.min(200, speedRef.current + 12);
    const w = Math.max(12, 24 - round * 1.4);
    setSweet({ start: 12 + Math.random() * (76 - w), width: w });
  };

  useEffect(() => {
    const kd = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'playing') strike();
        else start();
      }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [phase, score, round, streak, sweet]);

  return (
    <div className={`w-full h-full bg-gradient-to-br ${accent} p-5 sm:p-10 text-white text-center flex flex-col justify-between overflow-hidden select-none`}>
      <div className="flex justify-between text-xs sm:text-base font-extrabold max-w-3xl w-full mx-auto">
        <span>ROUND {round}/{totalRounds}</span>
        <span>STREAK {streak}🔥</span>
        <span>SCORE {score}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6 max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-center gap-10 text-7xl sm:text-8xl py-3">
          <span className={phase === 'playing' ? 'animate-bounce' : ''}>{heroEmoji}</span>
          <span className="text-4xl opacity-75">➜</span>
          <span>{targetEmoji}</span>
        </div>

        <div className="font-display text-xl sm:text-2xl font-bold min-h-[32px]">
          {feedback || (phase === 'ready' ? title : 'Tap when the marker hits the GOLD center!')}
        </div>

        <div className="relative w-full h-14 sm:h-16 rounded-full bg-slate-900/50 border-4 border-white overflow-hidden">
          {/* Good zone */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-400/90"
            style={{ left: `${sweet.start}%`, width: `${sweet.width}%` }}
          />
          {/* Perfect center */}
          <div
            className="absolute top-0 bottom-0 bg-yellow-300"
            style={{ left: `${sweet.start + sweet.width * 0.3}%`, width: `${sweet.width * 0.4}%` }}
          />
          {/* Moving needle */}
          <div
            className="absolute top-0 bottom-0 w-2.5 bg-white shadow-[0_0_10px_#FFF] -translate-x-1/2"
            style={{ left: `${pos}%` }}
          />
        </div>
      </div>

      <div className="max-w-3xl w-full mx-auto">
        {phase === 'playing' ? (
          <button onPointerDown={strike} className="btn-yellow w-full py-5 text-2xl">
            {actionLabel} (SPACE)
          </button>
        ) : (
          <button onClick={start} className="btn-yellow w-full py-5 text-xl">
            {phase === 'over' ? `PLAY AGAIN (${score} pts)` : 'PLAY NOW'}
          </button>
        )}
      </div>
    </div>
  );
}

// 9. PIANO RUSH TILES (4-lane music/rhythm tile tapper)
export function PianoRushEngine({ title = 'Piano Rush Tiles', onScore, playFx }) {
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [tiles, setTiles] = useState([]);
  const stRef = useRef({ tiles: [], score: 0, speed: 220, spawnT: 0, alive: false, id: 1 });

  const start = () => {
    stRef.current = { tiles: [], score: 0, speed: 210, spawnT: 0.1, alive: true, id: 1 };
    setTiles([]);
    setScore(0);
    setStatus('playing');
    playFx?.('coin');
  };

  useEffect(() => {
    if (status !== 'playing') return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stRef.current;
      if (!s.alive) return;
      s.spawnT -= dt;
      if (s.spawnT <= 0) {
        s.spawnT = Math.max(0.32, 0.56 - s.score * 0.002);
        s.tiles.push({ id: s.id++, lane: Math.floor(Math.random() * 4), y: -68 });
      }
      for (const t of s.tiles) {
        t.y += (s.speed + Math.min(200, s.score * 1.4)) * dt;
        if (t.y > 380) {
          s.alive = false;
          setStatus('over');
          onScore?.(s.score);
          playFx?.('wrong');
          return;
        }
      }
      setTiles([...s.tiles]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  const hitLane = (lane) => {
    const s = stRef.current;
    if (!s.alive) return;
    const idx = s.tiles.findIndex((t) => t.lane === lane && t.y >= 160);
    if (idx !== -1) {
      s.tiles.splice(idx, 1);
      s.score += 10;
      setScore(s.score);
      setTiles([...s.tiles]);
      playFx?.('coin');
    }
  };

  useEffect(() => {
    const kd = (e) => {
      const map = { KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
      if (e.code in map) hitLane(map[e.code]);
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 select-none touch-none overflow-hidden">
      <div className="flex justify-between items-center font-display font-bold text-white bg-slate-900 px-4 py-2 text-sm sm:text-base flex-shrink-0">
        <span>{title}</span>
        <span className="text-yellow-300">{score} pts</span>
      </div>
      <div className="relative flex-1 min-h-0 w-full bg-slate-900 grid grid-cols-4 overflow-hidden">
        {[0, 1, 2, 3].map((lane) => (
          <div
            key={lane}
            onPointerDown={() => hitLane(lane)}
            className="border-r border-white/10 last:border-r-0 relative cursor-pointer"
          />
        ))}
        {/* Hit zone */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] bg-emerald-500/20 border-t-2 border-emerald-400" />
        {/* Tiles scaled proportionally to full screen height */}
        {tiles.map((t) => (
          <button
            key={t.id}
            onPointerDown={(e) => { e.stopPropagation(); hitLane(t.lane); }}
            style={{ left: `${t.lane * 25 + 1}%`, top: `${(t.y / 380) * 100}%`, width: '23%', height: '17%' }}
            className="absolute rounded-xl bg-gradient-to-b from-cyan-300 to-blue-600 border-2 border-white shadow-lg"
          />
        ))}
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-slate-900/65 flex items-center justify-center p-4 z-10">
            <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center space-y-2.5">
              <div className="font-display text-2xl font-bold">{status === 'over' ? `${score} pts!` : title}</div>
              <p className="text-xs font-bold text-slate-500">Tap falling blue tiles before they reach the bottom! Keys: A S D F</p>
              <button onClick={start} className="btn-orange w-full py-3">{status === 'over' ? 'PLAY AGAIN' : 'PLAY'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 10. REFLEX / COLOR / ODD-EMOJI / NUMBER SPRINT / MATH CRUSH
export function ReflexGridEngine({ mode = 'odd-emoji', title = 'Odd Emoji Out', onScore, playFx }) {
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [challenge, setChallenge] = useState(null);
  const [nextNum, setNextNum] = useState(1);
  const [reactionStart, setReactionStart] = useState(0);
  const [flashReady, setFlashReady] = useState(false);

  const makeOddEmoji = () => {
    const pairs = [
      ['😀', '😃'], ['🐶', '🐺'], ['🍎', '🍅'], ['🚗', '🚕'], ['⭐', '🌟'],
      ['🔵', '🟣'], ['🍪', '🍘'], ['🐼', '🐻'], ['⚽', '🏀'], ['🚀', '✈️'],
    ];
    const [base, odd] = pairs[Math.floor(Math.random() * pairs.length)];
    const oddIdx = Math.floor(Math.random() * 16);
    setChallenge({ items: Array.from({ length: 16 }, (_, i) => (i === oddIdx ? odd : base)), answer: oddIdx });
  };

  const makeColorMatch = () => {
    const cols = [
      { name: 'RED', hex: '#EF4444' },
      { name: 'BLUE', hex: '#3B82F6' },
      { name: 'GREEN', hex: '#22C55E' },
      { name: 'YELLOW', hex: '#EAB308' },
      { name: 'PURPLE', hex: '#A855F7' },
    ];
    const word = cols[Math.floor(Math.random() * cols.length)];
    const ink = cols[Math.floor(Math.random() * cols.length)];
    setChallenge({ word: word.name, ink: ink.hex, answer: ink.name, options: cols });
  };

  const makeMathCrush = () => {
    const a = 2 + Math.floor(Math.random() * 14);
    const b = 2 + Math.floor(Math.random() * 12);
    const ans = a + b;
    const opts = new Set([ans]);
    while (opts.size < 4) opts.add(Math.max(1, ans + Math.floor(Math.random() * 9) - 4));
    setChallenge({ q: `${a} + ${b} = ?`, ans, options: Array.from(opts).sort(() => Math.random() - 0.5) });
  };

  const makeNumGrid = () => {
    setNextNum(1);
    const arr = Array.from({ length: 16 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    setChallenge({ items: arr });
  };

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setStatus('playing');
    playFx?.('coin');
    if (mode === 'odd-emoji' || mode === 'gem-tap' || mode === 'mole') makeOddEmoji();
    else if (mode === 'color-match') makeColorMatch();
    else if (mode === 'math-crush') makeMathCrush();
    else if (mode === 'num-sprint') makeNumGrid();
    else if (mode === 'reflex-flash') {
      setFlashReady(false);
      setTimeout(() => { setFlashReady(true); setReactionStart(performance.now()); }, 800 + Math.random() * 1400);
    }
  };

  useEffect(() => {
    if (status !== 'playing' || mode === 'reflex-flash') return;
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(iv);
          setStatus('over');
          onScore?.(score);
          playFx?.('treasure');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [status, score, mode]);

  if (status !== 'playing') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-purple-100 via-white to-sky-100 p-6 flex items-center justify-center">
        <div className="max-w-sm w-full text-center bg-white rounded-3xl p-6 border-4 border-purple-200 shadow-xl space-y-3">
          <div className="font-display text-3xl font-bold text-slate-900">{title}</div>
          {status === 'over' && <div className="font-display text-4xl font-bold text-purple-600">{score} pts</div>}
          <button onClick={start} className="btn-orange w-full py-4 text-lg">{status === 'over' ? 'PLAY AGAIN' : 'START'}</button>
        </div>
      </div>
    );
  }

  if (mode === 'reflex-flash') {
    return (
      <button
        onPointerDown={() => {
          if (!flashReady) return;
          const ms = Math.round(performance.now() - reactionStart);
          const pts = Math.max(20, 400 - Math.round(ms * 0.6));
          setScore(pts);
          setStatus('over');
          onScore?.(pts);
          playFx?.('treasure');
        }}
        className={`w-full h-full font-display text-4xl sm:text-6xl font-bold text-white flex items-center justify-center transition ${
          flashReady ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      >
        {flashReady ? 'TAP NOW! ⚡' : 'Wait for GREEN...'}
      </button>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-purple-50 via-white to-sky-50 p-4 sm:p-6 flex flex-col gap-3 overflow-hidden">
      <div className="flex justify-between font-display font-bold text-slate-800 text-base sm:text-lg flex-shrink-0">
        <span>⏱ {timeLeft}s</span>
        <span className="text-purple-600">⭐ {score}</span>
      </div>

      {(mode === 'odd-emoji' || mode === 'gem-tap' || mode === 'mole') && challenge && (
        <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3">
          {challenge.items.map((em, i) => (
            <button
              key={i}
              onPointerDown={() => {
                if (i === challenge.answer) {
                  setScore((s) => s + 20);
                  playFx?.('coin');
                  makeOddEmoji();
                } else {
                  playFx?.('wrong');
                }
              }}
              className="w-full h-full rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-4xl sm:text-5xl shadow-sm active:scale-95 transition flex items-center justify-center"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {mode === 'num-sprint' && challenge && (
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          <div className="text-center text-sm font-extrabold text-blue-600 flex-shrink-0">Tap Next Number: {nextNum}</div>
          <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3">
            {challenge.items.map((n, i) => (
              <button
                key={i}
                onPointerDown={() => {
                  if (n === nextNum) {
                    setScore((s) => s + 15);
                    playFx?.('coin');
                    if (nextNum === 16) makeNumGrid();
                    else setNextNum(nextNum + 1);
                  }
                }}
                className={`w-full h-full rounded-2xl font-display font-bold text-2xl sm:text-3xl border-2 transition flex items-center justify-center ${
                  n < nextNum ? 'bg-emerald-100 border-emerald-300 text-emerald-700 opacity-50' : 'bg-white border-sky-200 text-slate-900 shadow-sm'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'color-match' && challenge && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 text-center">
          <div className="text-xs sm:text-sm font-extrabold text-slate-500 flex-shrink-0">Tap the INK COLOR (not the word!)</div>
          <div className="flex-1 flex items-center justify-center font-display text-6xl sm:text-8xl font-bold rounded-3xl bg-slate-900" style={{ color: challenge.ink }}>
            {challenge.word}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-shrink-0">
            {challenge.options.map((c) => (
              <button
                key={c.name}
                onPointerDown={() => {
                  if (c.name === challenge.answer) {
                    setScore((s) => s + 25);
                    playFx?.('coin');
                  } else playFx?.('wrong');
                  makeColorMatch();
                }}
                className="btn-game bg-white border-2 border-slate-200 text-slate-900 py-4 text-base"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'math-crush' && challenge && (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 text-center">
          <div className="flex-1 flex items-center justify-center font-display text-5xl sm:text-7xl font-bold rounded-3xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
            {challenge.q}
          </div>
          <div className="grid grid-cols-2 gap-3 flex-shrink-0">
            {challenge.options.map((opt) => (
              <button
                key={opt}
                onPointerDown={() => {
                  if (opt === challenge.ans) {
                    setScore((s) => s + 25);
                    playFx?.('coin');
                  } else playFx?.('wrong');
                  makeMathCrush();
                }}
                className="btn-blue py-6 text-3xl"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 11. SPEED QUIZ ENGINE (Cars/Bikes, Flags, Math, Science, Sports, Emoji Movies)
const QUIZ_BANKS = {
  cars: [
    { q: 'Which brand makes the Ninja superbike?', o: ['Kawasaki', 'Honda', 'Yamaha', 'Suzuki'], a: 0 },
    { q: 'Which country is home to Ferrari & Lamborghini?', o: ['Germany', 'Italy', 'France', 'Japan'], a: 1 },
    { q: 'Which bike brand builds the Hayabusa?', o: ['Ducati', 'BMW', 'Suzuki', 'KTM'], a: 2 },
    { q: 'What does ABS stand for in cars & bikes?', o: ['Auto Brake Speed', 'Anti-lock Braking System', 'Air Boost System', 'Axle Balance Stop'], a: 1 },
    { q: 'Which brand makes the Porsche 911?', o: ['Porsche', 'Bugatti', 'McLaren', 'Lotus'], a: 0 },
    { q: 'Which famous motorcycle race takes place on the Isle of Man?', o: ['MotoGP', 'TT Race', 'Dakar Rally', 'Indy 500'], a: 1 },
    { q: 'Which car brand has a prancing horse logo?', o: ['Porsche', 'Ferrari', 'Ford', 'Both Ferrari & Porsche'], a: 3 },
    { q: 'How many wheels does a Formula 1 car have?', o: ['3', '4', '6', '8'], a: 1 },
  ],
  flags: [
    { q: 'Which country has this flag? 🇯🇵', o: ['China', 'Japan', 'South Korea', 'Thailand'], a: 1 },
    { q: 'Which country has this flag? 🇮🇳', o: ['Ireland', 'India', 'Italy', 'Mexico'], a: 1 },
    { q: 'Which country has this flag? 🇧🇷', o: ['Portugal', 'Argentina', 'Brazil', 'Spain'], a: 2 },
    { q: 'Which country has this flag? 🇫🇷', o: ['France', 'Netherlands', 'Russia', 'Germany'], a: 0 },
    { q: 'Which country has this flag? 🇨🇦', o: ['USA', 'Canada', 'UK', 'Australia'], a: 1 },
    { q: 'Which country has this flag? 🇰🇷', o: ['Japan', 'Taiwan', 'South Korea', 'Singapore'], a: 2 },
  ],
  science: [
    { q: 'Which planet is known as the Red Planet?', o: ['Venus', 'Mars', 'Jupiter', 'Saturn'], a: 1 },
    { q: 'What gas do plants breathe in?', o: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], a: 2 },
    { q: 'How many bones in the adult human body?', o: ['106', '206', '306', '186'], a: 1 },
    { q: 'What is the fastest land animal?', o: ['Lion', 'Cheetah', 'Horse', 'Leopard'], a: 1 },
    { q: 'H2O is the chemical formula for what?', o: ['Salt', 'Air', 'Water', 'Sugar'], a: 2 },
  ],
  sports: [
    { q: 'How many players per side in Football (Soccer)?', o: ['9', '10', '11', '12'], a: 2 },
    { q: 'What is a score of zero called in Tennis?', o: ['Duck', 'Love', 'Nil', 'Ace'], a: 1 },
    { q: 'How many rings are on the Olympic flag?', o: ['4', '5', '6', '7'], a: 1 },
    { q: 'In Cricket, how many balls in one over?', o: ['4', '5', '6', '8'], a: 2 },
    { q: 'Which sport uses a shuttlecock?', o: ['Squash', 'Badminton', 'Tennis', 'Volleyball'], a: 1 },
  ],
  emoji: [
    { q: 'Guess the movie: 🦁👑', o: ['Tarzan', 'The Lion King', 'Madagascar', 'Jungle Book'], a: 1 },
    { q: 'Guess the movie: 🕷️🧑‍🦱', o: ['Batman', 'Ant-Man', 'Spider-Man', 'Iron Man'], a: 2 },
    { q: 'Guess the movie: ❄️👸⛄', o: ['Frozen', 'Moana', 'Brave', 'Tangled'], a: 0 },
    { q: 'Guess the movie: 🚗⚡🏁', o: ['Turbo', 'Cars', 'Fast & Furious', 'Speed Racer'], a: 1 },
    { q: 'Guess the movie: 🧙‍♂️⚡🦉', o: ['Narnia', 'Merlin', 'Harry Potter', 'Percy Jackson'], a: 2 },
  ],
  math: [
    { q: '12 × 8 = ?', o: ['86', '92', '96', '104'], a: 2 },
    { q: '144 ÷ 12 = ?', o: ['10', '11', '12', '14'], a: 2 },
    { q: '25% of 200 = ?', o: ['25', '40', '50', '75'], a: 2 },
    { q: '7² + 1 = ?', o: ['48', '50', '52', '56'], a: 1 },
    { q: '15 × 6 = ?', o: ['80', '85', '90', '95'], a: 2 },
  ],
};

export function SpeedQuizEngine({ bank = 'cars', title = 'Supercars & Bikes Quiz', onScore, playFx }) {
  const questions = QUIZ_BANKS[bank] || QUIZ_BANKS.cars;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const pick = (i) => {
    const q = questions[idx];
    const nextScore = score + (i === q.a ? 40 : 0);
    setScore(nextScore);
    playFx?.(i === q.a ? 'correct' : 'wrong');
    if (idx + 1 >= questions.length) {
      setDone(true);
      onScore?.(nextScore);
    } else {
      setIdx(idx + 1);
    }
  };

  if (done) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-purple-100 via-white to-blue-100 p-6 flex items-center justify-center">
        <div className="max-w-md w-full text-center space-y-4 bg-white rounded-3xl p-8 border-4 border-purple-200 shadow-xl">
          <div className="font-display text-3xl font-bold text-slate-900">Quiz Finished!</div>
          <div className="font-display text-5xl font-bold text-purple-600">{score} pts</div>
          <button onClick={() => { setIdx(0); setScore(0); setDone(false); }} className="btn-orange w-full py-4 text-lg">
            PLAY AGAIN
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-8 flex flex-col justify-between gap-4 overflow-y-auto">
      <div className="flex justify-between text-sm font-extrabold text-slate-600 max-w-3xl w-full mx-auto">
        <span>{title} • Q{idx + 1}/{questions.length}</span>
        <span className="text-purple-600">{score} pts</span>
      </div>
      <div className="flex-1 flex flex-col justify-center gap-5 max-w-3xl w-full mx-auto">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-3xl p-8 sm:p-10 font-display text-2xl sm:text-4xl font-bold text-center shadow-lg">
          {q.q}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.o.map((opt, i) => (
            <button key={opt} onClick={() => pick(i)} className="btn-game bg-white hover:bg-sky-50 border-2 border-sky-200 text-slate-900 py-5 text-base sm:text-lg">
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div />
    </div>
  );
}
