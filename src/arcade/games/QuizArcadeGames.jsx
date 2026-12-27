import React, { useState } from 'react';
import { Lightbulb, CheckCircle2, XCircle, QrCode, ScanLine, RotateCcw, ArrowRight, Trophy } from 'lucide-react';
import { TreasureIllustration } from '../../components/common/GameArtwork.jsx';
import { buildQrMatrix } from '../../utils/qrCode.js';

// Reusable Quiz / MCQ streak runner
function QuizRunner({ title, badgeColor, items, onScore, playFx }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const item = items[idx];

  const pick = (optIdx) => {
    if (picked !== null || done) return;
    setPicked(optIdx);
    const ok = optIdx === item.correctIndex;
    if (ok) {
      const bonus = 25 + streak * 10;
      setScore((s) => s + bonus);
      setStreak((st) => st + 1);
      playFx?.('correct');
    } else {
      setStreak(0);
      playFx?.('wrong');
    }
  };

  const next = () => {
    if (idx + 1 >= items.length) {
      setDone(true);
      onScore?.(score);
      playFx?.('treasure');
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setShowHint(false);
    }
  };

  const restart = () => {
    setIdx(0);
    setScore(0);
    setStreak(0);
    setPicked(null);
    setShowHint(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-purple-50 via-white to-amber-50 p-6 flex items-center justify-center overflow-y-auto">
        <div className="max-w-md w-full text-center bg-gradient-to-br from-purple-50 to-amber-50 border-4 border-yellow-300 rounded-3xl p-6 space-y-3 shadow-xl">
          <Trophy className="w-12 h-12 mx-auto text-amber-500" />
          <h3 className="font-display text-2xl font-bold text-slate-900">{title} Complete!</h3>
          <div className="font-display text-4xl font-bold text-purple-600">{score} pts</div>
          <button onClick={restart} className="btn-orange w-full py-3">
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-sky-50 via-white to-purple-50 p-4 sm:p-6 flex items-center justify-center overflow-y-auto">
      <div className="max-w-2xl w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${badgeColor}`}>
          Question {idx + 1} / {items.length}
        </span>
        <div className="flex items-center gap-2 text-xs font-extrabold">
          {streak > 1 && <span className="bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full">🔥 {streak} Streak</span>}
          <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full">⭐ {score} pts</span>
        </div>
      </div>

      <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl p-5">
        {item.artId && (
          <div className="flex justify-center mb-3">
            <div className="w-28 h-28 rounded-3xl bg-white border-4 border-rose-200 shadow-inner flex items-center justify-center">
              <TreasureIllustration artId={item.artId} className="w-20 h-20" />
            </div>
          </div>
        )}
        {item.sequence && (
          <div className="flex flex-wrap justify-center gap-2 mb-3">
            {item.sequence.map((tok, i) => (
              <span
                key={i}
                className={`px-3 py-2 rounded-xl font-display font-bold border-2 ${
                  tok.includes('?')
                    ? 'bg-yellow-300 border-amber-500 text-slate-900'
                    : 'bg-white border-teal-300 text-teal-800'
                }`}
              >
                {tok}
              </span>
            ))}
          </div>
        )}
        <p className="font-display font-bold text-lg text-slate-900 leading-snug text-center">{item.prompt}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {item.options.map((opt, i) => {
          const isCorrect = i === item.correctIndex;
          const isPicked = picked === i;
          let cls = 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-sky-50';
          if (picked !== null) {
            if (isCorrect) cls = 'bg-emerald-500 border-emerald-600 text-white';
            else if (isPicked) cls = 'bg-rose-500 border-rose-600 text-white';
            else cls = 'bg-slate-50 border-slate-200 text-slate-400';
          }
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              disabled={picked !== null}
              className={`p-3.5 rounded-2xl border-2 font-display font-bold text-sm text-left transition flex items-center gap-2.5 ${cls}`}
            >
              <span className="w-7 h-7 rounded-xl bg-black/10 flex items-center justify-center text-xs font-extrabold">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowHint((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-full"
        >
          <Lightbulb className="w-4 h-4 text-amber-500" />
          {showHint ? 'Hide Hint' : 'Hint'}
        </button>

        {picked !== null && (
          <button onClick={next} className="btn-teal text-xs py-2.5 px-5">
            {idx + 1 >= items.length ? 'Finish & Claim XP' : 'Next Question'}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {showHint && (
        <div className="bg-yellow-50 border-2 border-dashed border-amber-300 rounded-2xl p-3 text-xs font-bold text-amber-900">
          💡 {item.hint}
        </div>
      )}

      {picked !== null && (
        <div
          className={`rounded-2xl p-3 text-sm font-bold flex items-center gap-2 ${
            picked === item.correctIndex
              ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-2 border-rose-300 text-rose-800'
          }`}
        >
          {picked === item.correctIndex ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          <span>
            {picked === item.correctIndex
              ? 'Spot on! Awesome thinking!'
              : `Good try! Correct answer: ${item.options[item.correctIndex]}`}
          </span>
        </div>
      )}
      </div>
    </div>
  );
}

// 21. RIDDLE MASTER (Typed single-word riddles!)
export function RiddleMasterGame({ onScore, playFx }) {
  const riddles = [
    { q: 'I have cities, but no houses. Mountains, but no trees. Water, but no fish. What am I?', a: ['map', 'a map'], hint: 'Every explorer carries one!' },
    { q: 'What has keys that open no locks?', a: ['piano', 'keyboard'], hint: 'You can play music or type on it!' },
    { q: 'The more you take away from me, the bigger I get. What am I?', a: ['hole', 'a hole'], hint: 'Think about digging in a park!' },
    { q: 'I stand open for everyone, full of thousands of worlds, quieter than a whisper. What am I?', a: ['library', 'a library'], hint: 'You borrow books here for free.' },
    { q: 'What has hands and a face, yet never waves or smiles?', a: ['clock', 'watch'], hint: 'It hangs on a city clocktower!' },
    { q: 'I follow you everywhere in the sunlight, yet disappear completely in the dark. What am I?', a: ['shadow', 'a shadow'], hint: 'Look down on a sunny afternoon!' },
  ];
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [done, setDone] = useState(false);

  const cur = riddles[idx];

  const check = () => {
    const clean = input.trim().toLowerCase();
    if (!clean) return;
    const ok = cur.a.some((ans) => clean === ans || clean.includes(ans));
    if (ok) {
      setScore((s) => s + 35);
      setFeedback({ ok: true, msg: `Brilliant! "${cur.a[0].toUpperCase()}" is right! (+35 pts)` });
      playFx?.('correct');
    } else {
      setFeedback({ ok: false, msg: 'Not quite! Check the hint or try another word.' });
      playFx?.('wrong');
    }
  };

  const next = () => {
    if (idx + 1 >= riddles.length) {
      setDone(true);
      onScore?.(score);
      playFx?.('treasure');
    } else {
      setIdx((i) => i + 1);
      setInput('');
      setHint(false);
      setFeedback(null);
    }
  };

  if (done) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 flex items-center justify-center overflow-y-auto">
        <div className="max-w-md w-full text-center bg-amber-50 border-4 border-yellow-300 rounded-3xl p-6 space-y-3 shadow-xl">
          <Trophy className="w-12 h-12 mx-auto text-amber-500" />
          <h3 className="font-display text-2xl font-bold">Riddle Master!</h3>
          <div className="font-display text-4xl font-bold text-orange-600">{score} pts</div>
          <button onClick={() => { setIdx(0); setScore(0); setInput(''); setFeedback(null); setDone(false); }} className="btn-orange w-full py-3">Play Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-orange-50 p-4 sm:p-6 flex items-center justify-center overflow-y-auto">
      <div className="max-w-xl w-full space-y-4">
      <div className="flex justify-between items-center text-xs font-extrabold">
        <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">📜 Riddle {idx + 1}/{riddles.length}</span>
        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full">⭐ {score} pts</span>
      </div>
      <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-5 text-center font-display text-lg font-bold text-slate-800">
        “{cur.q}”
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          disabled={feedback?.ok}
          onChange={(e) => { setInput(e.target.value); if (feedback && !feedback.ok) setFeedback(null); }}
          onKeyDown={(e) => e.key === 'Enter' && (feedback?.ok ? next() : check())}
          placeholder="Type your answer..."
          className="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-amber-500 focus:outline-none font-bold"
        />
        {!feedback?.ok ? (
          <button onClick={check} className="btn-orange px-5">Check</button>
        ) : (
          <button onClick={next} className="btn-teal px-5">Next</button>
        )}
      </div>
      <div className="flex items-center justify-between">
        <button onClick={() => setHint((v) => !v)} className="text-xs font-extrabold text-amber-700 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-full">
          💡 {hint ? 'Hide Hint' : 'Show Hint'}
        </button>
        <button onClick={() => setFeedback({ ok: true, msg: `Answer revealed: ${cur.a[0].toUpperCase()}` })} className="text-xs font-bold text-slate-400 hover:text-slate-600">
          Reveal Answer
        </button>
      </div>
      {hint && <div className="bg-yellow-50 border-2 border-dashed border-amber-300 rounded-2xl p-3 text-xs font-bold text-amber-900">💡 {cur.hint}</div>}
      {feedback && (
        <div className={`rounded-2xl p-3 text-sm font-bold ${feedback.ok ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-2 border-rose-300 text-rose-800'}`}>
          {feedback.msg}
        </div>
      )}
      </div>
    </div>
  );
}

// 22. CITY TRIVIA QUIZ
export function CityTriviaGame({ onScore, playFx }) {
  const items = [
    { prompt: 'Which direction sits directly opposite East on a compass?', options: ['North', 'West', 'South', 'Northeast'], correctIndex: 1, hint: 'Where the sun sets!' },
    { prompt: 'Which famous bridge glows International Orange in San Francisco?', options: ['Tower Bridge', 'Golden Gate Bridge', 'Brooklyn Bridge', 'Rainbow Bridge'], correctIndex: 1, hint: 'Named after the Golden Gate strait.' },
    { prompt: 'In which city can you see cherry blossoms in Ueno Park?', options: ['London', 'Paris', 'Tokyo', 'New York'], correctIndex: 2, hint: 'Capital of Japan!' },
    { prompt: 'Which giant green park sits right in the middle of Manhattan?', options: ['Hyde Park', 'Central Park', 'Yoyogi Park', 'Dolores Park'], correctIndex: 1, hint: 'Its name literally says center!' },
    { prompt: 'What is the famous clock bell inside London’s Elizabeth Tower nicknamed?', options: ['Big Ben', 'Big Sam', 'Clocky', 'Royal Chime'], correctIndex: 0, hint: 'Two words, starts with Big!' },
    { prompt: 'What color is the rarest tier of treasure in City Quest?', options: ['Teal (Common)', 'Blue (Rare)', 'Purple (Epic)', 'Gold (Legendary)'], correctIndex: 3, hint: 'Think of a shining golden crown!' },
  ];
  return <QuizRunner title="City Trivia Quiz" badgeColor="bg-blue-100 text-blue-800" items={items} onScore={onScore} playFx={playFx} />;
}

// 23. BRAIN TEASER ARENA
export function BrainTeaserGame({ onScore, playFx }) {
  const items = [
    { prompt: 'A chest has 3 gold & 2 silver coins. Grabbing blindfolded, how many coins guarantee at least 1 gold?', options: ['1 coin', '2 coins', '3 coins', '4 coins'], correctIndex: 2, hint: 'Worst case: both silver coins come out first!' },
    { prompt: 'If 3 scouts find 3 chests in 3 minutes, how long does 1 scout take to find 1 chest at the same pace?', options: ['1 minute', '3 minutes', '6 minutes', '9 minutes'], correctIndex: 1, hint: 'Each scout works side-by-side!' },
    { prompt: 'A bridge toll adds 2 keys, then cuts your total in half (rounded down). Starting with 3 keys, how many remain after 2 bridges?', options: ['1 key', '2 keys', '3 keys', '4 keys'], correctIndex: 1, hint: 'Bridge 1: (3+2)/2 = 2. Now repeat!' },
    { prompt: 'What goes up whenever rain comes down?', options: ['An Umbrella', 'A Boat', 'A Clock', 'A Map'], correctIndex: 0, hint: 'Keeps explorers dry!' },
    { prompt: 'You pass the runner in 2nd place during a city race. What place are you in now?', options: ['1st place', '2nd place', '3rd place', '4th place'], correctIndex: 1, hint: 'You took their exact spot!' },
  ];
  return <QuizRunner title="Brain Teaser Arena" badgeColor="bg-purple-100 text-purple-800" items={items} onScore={onScore} playFx={playFx} />;
}

// 24. PATTERN LOCK LAB
export function PatternLockGame({ onScore, playFx }) {
  const items = [
    { prompt: 'Crack the sunlit fountain sequence:', sequence: ['2', '5', '10', '17', '26', '?'], options: ['35', '37', '39', '41'], correctIndex: 1, hint: 'Gaps grow by odd numbers: +3, +5, +7, +9, +11!' },
    { prompt: 'Find the missing mosaic tile value:', sequence: ['★★ = 10', '★◆ = 14', '◆▲ = 12', '▲ = ?'], options: ['3', '4', '5', '6'], correctIndex: 0, hint: '★=5, so ◆=9, so ▲=12-9!' },
    { prompt: 'Which number doubles the park lamp pattern?', sequence: ['3', '6', '12', '24', '?'], options: ['36', '42', '48', '50'], correctIndex: 2, hint: 'Multiply the previous number by 2!' },
    { prompt: 'Spot the next Fibonacci step on the bridge:', sequence: ['1', '1', '2', '3', '5', '8', '?'], options: ['11', '12', '13', '15'], correctIndex: 2, hint: 'Add the last two numbers together!' },
    { prompt: 'Complete the compass degree jump:', sequence: ['0°', '45°', '90°', '135°', '?'], options: ['160°', '180°', '200°', '225°'], correctIndex: 1, hint: 'Add 45 degrees each step!' },
  ];
  return <QuizRunner title="Pattern Lock Lab" badgeColor="bg-teal-100 text-teal-800" items={items} onScore={onScore} playFx={playFx} />;
}

// 25. QR CIPHER SCANNER
export function QrCipherGame({ onScore, playFx }) {
  const challenges = [
    { label: 'Park Kiosk #04', value: 'CITYQUEST-GOLD-2026', code: 'QUEST26', reward: 60 },
    { label: 'Harbor Pier Medallion', value: 'CITYQUEST-CROWN-99', code: 'CROWN99', reward: 80 },
    { label: 'Sakura Shrine Gate', value: 'CITYQUEST-STAR-77', code: 'STAR77', reward: 100 },
  ];
  const [idx, setIdx] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [decoded, setDecoded] = useState('');
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const cur = challenges[idx];
  const matrix = buildQrMatrix(cur.value, 17);

  const scan = () => {
    setScanning(true);
    playFx?.('click');
    setTimeout(() => {
      setScanning(false);
      setDecoded(cur.code);
      setScore((s) => s + cur.reward);
      playFx?.('correct');
    }, 750);
  };

  const next = () => {
    if (idx + 1 >= challenges.length) {
      setDone(true);
      onScore?.(score);
      playFx?.('treasure');
    } else {
      setIdx((i) => i + 1);
      setDecoded('');
    }
  };

  if (done) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6 flex items-center justify-center overflow-y-auto">
        <div className="max-w-md w-full text-center bg-indigo-50 border-4 border-indigo-300 rounded-3xl p-6 space-y-3 shadow-xl">
          <Trophy className="w-12 h-12 mx-auto text-indigo-600" />
          <h3 className="font-display text-2xl font-bold">All QR Ciphers Decoded!</h3>
          <div className="font-display text-4xl font-bold text-indigo-600">{score} pts</div>
          <button onClick={() => { setIdx(0); setScore(0); setDecoded(''); setDone(false); }} className="btn-purple w-full py-3">Scan Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4 sm:p-6 flex items-center justify-center overflow-y-auto">
      <div className="max-w-md w-full text-center space-y-4">
      <div className="flex justify-between text-xs font-extrabold">
        <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">QR {idx + 1}/{challenges.length}</span>
        <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">⭐ {score} pts</span>
      </div>
      <div className="font-display font-bold text-lg text-slate-900">{cur.label}</div>
      <div className="relative inline-block bg-white p-3 rounded-2xl border-4 border-slate-900 shadow-lg">
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${matrix.length}, 1fr)`, width: 152, height: 152 }}>
          {matrix.flatMap((row, r) => row.map((cell, c) => <div key={`${r}-${c}`} className={cell ? 'bg-slate-900' : 'bg-white'} />))}
        </div>
        {scanning && (
          <div className="absolute inset-0 bg-indigo-500/25 rounded-xl flex items-center justify-center">
            <ScanLine className="w-16 h-16 text-yellow-300 animate-pulse" />
          </div>
        )}
      </div>
      {decoded ? (
        <div className="space-y-2.5">
          <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-800 rounded-2xl p-3 font-display font-bold">
            Decoded Code: {decoded} (+{cur.reward} pts!)
          </div>
          <button onClick={next} className="btn-teal w-full py-3">{idx + 1 >= challenges.length ? 'Finish' : 'Next QR Badge'}</button>
        </div>
      ) : (
        <button onClick={scan} disabled={scanning} className="btn-purple w-full py-3">
          <QrCode className="w-5 h-5" /> {scanning ? 'Scanning...' : 'Scan QR Medallion'}
        </button>
      )}
      </div>
    </div>
  );
}

// 26. LANDMARK SPY (Image Identification Quiz)
export function LandmarkSpyGame({ onScore, playFx }) {
  const items = [
    { prompt: 'Which landmark emblem stands above the public square archway?', artId: 'clocktower', options: ['Lighthouse', 'Clocktower', 'Windmill', 'Observatory'], correctIndex: 1, hint: 'It rings out the hour across the city!' },
    { prompt: 'What classic explorer navigation tool is shown here?', artId: 'compass', options: ['Sundial', 'Pocket Compass', 'Stopwatch', 'Lantern'], correctIndex: 1, hint: 'Always points North!' },
    { prompt: 'Identify this mythical star-tracking relic from the museum:', artId: 'astrolabe', options: ['Astrolabe', 'Periscope', 'Hourglass', 'Anchor'], correctIndex: 0, hint: 'Used by ancient navigators to read the stars.' },
    { prompt: 'What royal treasure unlocks only on Legendary missions?', artId: 'crown', options: ['Harbor Key', 'Skyline Spyglass', 'Crown of the Explorer', 'Origami Crane'], correctIndex: 2, hint: 'Worn by city quest champions!' },
    { prompt: 'Which bright festival item glows in Tokyo Lantern Gardens?', artId: 'lantern', options: ['Scroll', 'Lantern Charm', 'Brass Coin', 'Goblet'], correctIndex: 1, hint: 'Shines warmly at night!' },
  ];
  return <QuizRunner title="Landmark Spy" badgeColor="bg-rose-100 text-rose-800" items={items} onScore={onScore} playFx={playFx} />;
}
