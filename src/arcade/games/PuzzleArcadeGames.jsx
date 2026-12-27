import React, { useEffect, useState } from 'react';

// 15. 2048 QUEST
export function Game2048({ onScore, playFx }) {
  const emptyGrid = () => Array(16).fill(0);
  const addRandom = (g) => {
    const empties = g.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
    if (!empties.length) return g;
    const ng = [...g];
    ng[empties[Math.floor(Math.random() * empties.length)]] = Math.random() < 0.85 ? 2 : 4;
    return ng;
  };
  const [grid, setGrid] = useState(() => addRandom(addRandom(emptyGrid())));
  const [score, setScore] = useState(0);

  const slideLine = (arr) => {
    let vals = arr.filter((v) => v > 0);
    let gained = 0;
    for (let i = 0; i < vals.length - 1; i++) {
      if (vals[i] === vals[i + 1]) {
        vals[i] *= 2;
        gained += vals[i];
        vals[i + 1] = 0;
      }
    }
    vals = vals.filter((v) => v > 0);
    while (vals.length < 4) vals.push(0);
    return { vals, gained };
  };

  const move = (dir) => {
    let ng = [...grid];
    let totalGained = 0;
    for (let i = 0; i < 4; i++) {
      const idxs =
        dir === 'left' ? [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3] :
        dir === 'right' ? [i * 4 + 3, i * 4 + 2, i * 4 + 1, i * 4] :
        dir === 'up' ? [i, i + 4, i + 8, i + 12] :
        [i + 12, i + 8, i + 4, i];
      const { vals, gained } = slideLine(idxs.map((k) => ng[k]));
      totalGained += gained;
      idxs.forEach((k, p) => { ng[k] = vals[p]; });
    }
    if (ng.some((v, i) => v !== grid[i])) {
      const next = addRandom(ng);
      setGrid(next);
      setScore((s) => {
        const ns = s + totalGained;
        if (totalGained > 0) onScore?.(ns);
        return ns;
      });
      playFx?.(totalGained > 0 ? 'coin' : 'click');
    }
  };

  useEffect(() => {
    const kd = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); move('left'); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); move('right'); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); move('up'); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); move('down'); }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  });

  const colorMap = {
    0: 'bg-slate-200/70 text-transparent',
    2: 'bg-amber-100 text-amber-900',
    4: 'bg-orange-200 text-orange-900',
    8: 'bg-orange-400 text-white',
    16: 'bg-rose-400 text-white',
    32: 'bg-pink-500 text-white',
    64: 'bg-purple-600 text-white',
    128: 'bg-blue-500 text-white',
    256: 'bg-teal-500 text-white',
    512: 'bg-emerald-500 text-white',
    1024: 'bg-yellow-400 text-slate-900',
    2048: 'bg-gradient-to-br from-yellow-300 to-orange-500 text-slate-900',
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-purple-50 via-white to-amber-50 p-4 sm:p-6 flex flex-col items-center justify-center overflow-y-auto gap-3 text-center">
      <div className="w-full max-w-md space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-lg text-purple-700">Score: {score}</span>
          <button onClick={() => { setGrid(addRandom(addRandom(emptyGrid()))); setScore(0); }} className="btn-blue text-xs py-2 px-3">New Game</button>
        </div>
        <div className="grid grid-cols-4 gap-2 bg-slate-300 p-2.5 rounded-3xl shadow-inner">
          {grid.map((v, i) => (
            <div key={i} className={`h-16 sm:h-20 rounded-2xl flex items-center justify-center font-display font-bold text-2xl transition ${colorMap[v] || 'bg-indigo-600 text-white'}`}>
              {v || ''}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto pt-1">
          <div /><button onClick={() => move('up')} className="btn-purple py-2 text-xs">▲</button><div />
          <button onClick={() => move('left')} className="btn-purple py-2 text-xs">◀</button>
          <button onClick={() => move('down')} className="btn-purple py-2 text-xs">▼</button>
          <button onClick={() => move('right')} className="btn-purple py-2 text-xs">▶</button>
        </div>
      </div>
    </div>
  );
}

// 16. MEMORY MATCH
export function MemoryMatchGame({ onScore, playFx }) {
  const icons = ['🎁', '🧭', '👑', '🚀', '💎', '🦊', '🏆', '⭐'];
  const buildDeck = () => [...icons, ...icons].sort(() => Math.random() - 0.5).map((icon, id) => ({ id, icon, matched: false }));
  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);

  const flip = (idx) => {
    if (flipped.length === 2 || flipped.includes(idx) || deck[idx].matched) return;
    const nf = [...flipped, idx];
    setFlipped(nf);
    playFx?.('click');
    if (nf.length === 2) {
      setMoves((m) => m + 1);
      if (deck[nf[0]].icon === deck[nf[1]].icon) {
        const nd = deck.map((c, i) => (nf.includes(i) ? { ...c, matched: true } : c));
        setDeck(nd);
        setFlipped([]);
        playFx?.('coin');
        if (nd.every((c) => c.matched)) {
          onScore?.(Math.max(100, 400 - moves * 12));
          playFx?.('treasure');
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const done = deck.every((c) => c.matched);

  return (
    <div className="w-full h-full bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-4 sm:p-6 flex flex-col justify-between gap-3 text-center">
      <div className="flex items-center justify-between">
        <span className="font-display font-bold text-lg sm:text-xl text-blue-700">Moves: {moves}</span>
        <button onClick={() => { setDeck(buildDeck()); setFlipped([]); setMoves(0); }} className="btn-teal text-xs py-2 px-3">Shuffle</button>
      </div>
      <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3">
        {deck.map((c, i) => {
          const open = c.matched || flipped.includes(i);
          return (
            <button
              key={c.id}
              onClick={() => flip(i)}
              className={`w-full h-full rounded-2xl border-4 text-4xl sm:text-5xl flex items-center justify-center shadow-md transition ${
                open ? 'bg-white border-yellow-300 scale-[1.02]' : 'bg-gradient-to-br from-blue-500 to-purple-600 border-white text-white font-display font-bold'
              }`}
            >
              {open ? c.icon : '?'}
            </button>
          );
        })}
      </div>
      {done && <div className="font-display font-bold text-emerald-600 text-lg">🎉 All Pairs Matched in {moves} moves!</div>}
    </div>
  );
}

// 17. TIC-TAC-TOE ARENA (AI + 2-Player!)
export function TicTacToeGame({ onScore, playFx }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [vsAi, setVsAi] = useState(true);
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const checkWin = (b) => {
    for (const [a, c, d] of lines) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    return b.every(Boolean) ? 'DRAW' : null;
  };
  const winner = checkWin(board);

  const play = (i) => {
    if (board[i] || winner) return;
    const nb = [...board];
    nb[i] = xTurn ? 'X' : 'O';
    setBoard(nb);
    playFx?.('click');
    const w = checkWin(nb);
    if (w) {
      if (w === 'X') onScore?.(100);
      playFx?.(w === 'DRAW' ? 'click' : 'treasure');
      return;
    }
    if (vsAi && xTurn) {
      setTimeout(() => {
        const empties = nb.map((v, k) => (v === null ? k : -1)).filter((k) => k >= 0);
        if (!empties.length) return;
        const pick = empties[Math.floor(Math.random() * empties.length)];
        nb[pick] = 'O';
        setBoard([...nb]);
        if (checkWin(nb) === 'O') playFx?.('wrong');
      }, 280);
    } else {
      setXTurn(!xTurn);
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-sky-50 via-white to-purple-50 p-4 sm:p-6 flex flex-col items-center justify-center gap-4 text-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-center gap-2">
          <button onClick={() => { setVsAi(true); setBoard(Array(9).fill(null)); setXTurn(true); }} className={`px-4 py-2 rounded-xl font-bold text-sm ${vsAi ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-600'}`}>vs AI</button>
          <button onClick={() => { setVsAi(false); setBoard(Array(9).fill(null)); setXTurn(true); }} className={`px-4 py-2 rounded-xl font-bold text-sm ${!vsAi ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>2 Players</button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {board.map((v, i) => (
            <button key={i} onClick={() => play(i)} className="h-28 sm:h-32 rounded-3xl bg-white border-4 border-sky-200 shadow-md font-display text-5xl font-bold flex items-center justify-center hover:bg-sky-50">
              <span className={v === 'X' ? 'text-blue-600' : 'text-rose-500'}>{v}</span>
            </button>
          ))}
        </div>
        <div className="font-display font-bold text-xl text-slate-800">
          {winner === 'DRAW' ? "It's a Draw!" : winner ? `🎉 ${winner} Wins!` : `${xTurn ? 'X' : 'O'}'s Turn`}
        </div>
        <button onClick={() => { setBoard(Array(9).fill(null)); setXTurn(true); }} className="btn-orange w-full py-3">Restart</button>
      </div>
    </div>
  );
}

// 18. TREASURE SWEEPER (Minesweeper)
export function MinesweeperGame({ onScore, playFx }) {
  const SIZE = 7, MINES = 8;
  const makeBoard = () => {
    const arr = Array.from({ length: SIZE * SIZE }, () => ({ mine: false, open: false, flag: false, count: 0 }));
    let placed = 0;
    while (placed < MINES) {
      const idx = Math.floor(Math.random() * arr.length);
      if (!arr[idx].mine) { arr[idx].mine = true; placed++; }
    }
    for (let i = 0; i < arr.length; i++) {
      const r = Math.floor(i / SIZE), c = i % SIZE;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && arr[nr * SIZE + nc].mine) arr[i].count++;
      }
    }
    return arr;
  };
  const [board, setBoard] = useState(makeBoard);
  const [status, setStatus] = useState('playing');

  const reveal = (idx) => {
    if (status !== 'playing' || board[idx].open || board[idx].flag) return;
    const nb = board.map((c) => ({ ...c }));
    if (nb[idx].mine) {
      nb.forEach((c) => { if (c.mine) c.open = true; });
      setBoard(nb); setStatus('lost'); playFx?.('wrong'); return;
    }
    const stack = [idx];
    while (stack.length) {
      const k = stack.pop();
      if (nb[k].open) continue;
      nb[k].open = true;
      if (nb[k].count === 0) {
        const r = Math.floor(k / SIZE), c = k % SIZE;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) stack.push(nr * SIZE + nc);
        }
      }
    }
    setBoard(nb); playFx?.('coin');
    if (nb.filter((c) => !c.mine && !c.open).length === 0) {
      setStatus('won'); onScore?.(250); playFx?.('treasure');
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-teal-50 via-white to-sky-50 p-4 sm:p-6 flex flex-col items-center justify-center overflow-y-auto text-center gap-3">
      <div className="w-full max-w-lg space-y-3">
        <div className="flex justify-between items-center">
          <span className="font-display font-bold text-lg text-slate-800">💣 {MINES} Bombs</span>
          <button onClick={() => { setBoard(makeBoard()); setStatus('playing'); }} className="btn-blue text-xs py-2 px-3">New Map</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 bg-slate-200 p-2.5 rounded-3xl">
          {board.map((c, i) => (
            <button
              key={i}
              onClick={() => reveal(i)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (c.open || status !== 'playing') return;
                setBoard(board.map((x, k) => (k === i ? { ...x, flag: !x.flag } : x)));
              }}
              className={`aspect-square rounded-xl font-display font-bold text-base sm:text-lg flex items-center justify-center transition ${
                c.open ? (c.mine ? 'bg-rose-500 text-white' : 'bg-white text-blue-700') : 'bg-teal-400 hover:bg-teal-300 text-white shadow-sm'
              }`}
            >
              {c.open ? (c.mine ? '💣' : c.count || '') : c.flag ? '🚩' : ''}
            </button>
          ))}
        </div>
        {status !== 'playing' && (
          <div className={`font-display font-bold text-lg ${status === 'won' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {status === 'won' ? '🎉 Treasure Cleared!' : '💥 Boom! Try Again!'}
          </div>
        )}
        <p className="text-xs font-bold text-slate-500">Left click reveal • Right click flag</p>
      </div>
    </div>
  );
}

// 19. SIMON COLOR BEATS
export function SimonGame({ onScore, playFx }) {
  const pads = [
    { id: 0, label: '1', bg: 'bg-rose-500', lit: 'bg-rose-300 scale-105 ring-4 ring-white' },
    { id: 1, label: '2', bg: 'bg-blue-500', lit: 'bg-sky-300 scale-105 ring-4 ring-white' },
    { id: 2, label: '3', bg: 'bg-emerald-500', lit: 'bg-emerald-300 scale-105 ring-4 ring-white' },
    { id: 3, label: '4', bg: 'bg-amber-400', lit: 'bg-yellow-200 scale-105 ring-4 ring-white' },
  ];
  const [seq, setSeq] = useState([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState(-1);
  const [msg, setMsg] = useState('Press Start to watch the pattern!');
  const [playingSeq, setPlayingSeq] = useState(false);

  const playSequence = (arr) => {
    setPlayingSeq(true);
    arr.forEach((p, idx) => {
      setTimeout(() => { setLit(p); playFx?.('coin'); }, idx * 520 + 250);
      setTimeout(() => setLit(-1), idx * 520 + 520);
    });
    setTimeout(() => { setPlayingSeq(false); setMsg('Your turn! Repeat it!'); }, arr.length * 520 + 320);
  };

  const start = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first); setStep(0); setMsg('Watch closely...'); playSequence(first);
  };

  const press = (id) => {
    if (playingSeq || !seq.length) return;
    setLit(id); setTimeout(() => setLit(-1), 220);
    if (id !== seq[step]) {
      setMsg(`Oops! You reached Level ${seq.length}!`);
      onScore?.(seq.length * 30);
      setSeq([]); playFx?.('wrong'); return;
    }
    playFx?.('coin');
    if (step + 1 === seq.length) {
      const next = [...seq, Math.floor(Math.random() * 4)];
      setSeq(next); setStep(0); setMsg(`Level ${next.length}! Watch!`);
      setTimeout(() => playSequence(next), 500);
    } else {
      setStep(step + 1);
    }
  };

  useEffect(() => {
    const kd = (e) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4) press(n - 1);
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  });

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-purple-950 p-4 sm:p-6 text-center flex flex-col justify-between gap-4">
      <div className="font-display font-bold text-xl sm:text-2xl text-yellow-300">Level: {seq.length}</div>
      <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 sm:gap-5">
        {pads.map((p) => (
          <button key={p.id} onClick={() => press(p.id)} className={`w-full h-full rounded-3xl shadow-lg font-display font-bold text-4xl sm:text-5xl text-white transition ${lit === p.id ? p.lit : p.bg}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="text-sm sm:text-base font-bold text-white/90">{msg}</div>
        <button onClick={start} className="btn-purple px-8 py-3">Start / Restart</button>
      </div>
    </div>
  );
}

// 20. BUBBLE POP BURST
export function BubblePopGame({ onScore, playFx }) {
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);

  const start = () => {
    setScore(0); setTimeLeft(30); setRunning(true);
    setBubbles(Array.from({ length: 10 }, (_, i) => ({
      id: i, x: 8 + Math.random() * 82, y: 12 + Math.random() * 72,
      size: 46 + Math.random() * 24, gold: Math.random() < 0.25,
      hue: ['from-sky-300 to-blue-500', 'from-pink-300 to-purple-500', 'from-teal-300 to-emerald-500'][i % 3],
    })));
    playFx?.('click');
  };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { setRunning(false); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running && timeLeft === 0) onScore?.(score);
  }, [running, timeLeft]);

  const pop = (b) => {
    if (!running) return;
    setScore((s) => s + (b.gold ? 25 : 10));
    playFx?.('coin');
    setBubbles((prev) => [
      ...prev.filter((x) => x.id !== b.id),
      {
        id: Date.now() + Math.random(),
        x: 8 + Math.random() * 82, y: 12 + Math.random() * 72,
        size: 46 + Math.random() * 24, gold: Math.random() < 0.25,
        hue: ['from-sky-300 to-blue-500', 'from-pink-300 to-purple-500', 'from-teal-300 to-emerald-500'][Math.floor(Math.random() * 3)],
      },
    ]);
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-sky-100 via-purple-50 to-teal-100 overflow-hidden">
      <div className="pointer-events-none absolute top-3 inset-x-4 z-10 flex justify-between font-display font-bold text-lg sm:text-xl text-slate-900">
        <span className="bg-white/80 backdrop-blur-sm px-3.5 py-1 rounded-full shadow">🫧 Score: {score}</span>
        <span className="bg-white/80 backdrop-blur-sm px-3.5 py-1 rounded-full shadow">⏱ {timeLeft}s</span>
      </div>
      {bubbles.map((b) => (
        <button
          key={b.id}
          onClick={() => pop(b)}
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br ${b.gold ? 'from-yellow-200 to-amber-400 ring-2 ring-white' : b.hue} shadow-lg border-2 border-white/70 active:scale-75 transition flex items-center justify-center text-white font-bold text-xs`}
        >
          {b.gold ? '★' : ''}
        </button>
      ))}
      {!running && (
        <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-teal-300 space-y-3 text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900">{timeLeft === 0 ? `Score: ${score}!` : 'Bubble Pop Burst'}</div>
            <button onClick={start} className="btn-teal px-8 py-3">Start Popping</button>
          </div>
        </div>
      )}
    </div>
  );
}
