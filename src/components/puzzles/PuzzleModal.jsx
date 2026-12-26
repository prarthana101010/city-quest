import React, { useEffect, useState } from 'react';
import { Lightbulb, CheckCircle2, XCircle, QrCode, ScanLine, ArrowRight, Sparkles } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import ProgressBar from '../common/ProgressBar.jsx';
import { TreasureIllustration } from '../common/GameArtwork.jsx';
import { buildQrMatrix } from '../../utils/qrCode.js';

const TYPE_META = {
  riddle: { label: 'Riddle', color: 'bg-amber-100 text-amber-800', icon: '📜' },
  brain_teaser: { label: 'Brain Teaser', color: 'bg-purple-100 text-purple-800', icon: '🧠' },
  mcq: { label: 'Multiple Choice', color: 'bg-blue-100 text-blue-800', icon: '🎯' },
  pattern: { label: 'Pattern Lock', color: 'bg-teal-100 text-teal-800', icon: '🔢' },
  image_id: { label: 'Image Identification', color: 'bg-rose-100 text-rose-800', icon: '🖼️' },
  location_clue: { label: 'Location Clue', color: 'bg-sky-100 text-sky-800', icon: '📍' },
  qr: { label: 'QR-Code Challenge', color: 'bg-indigo-100 text-indigo-800', icon: '📱' },
};

function QrCanvas({ value }) {
  const matrix = buildQrMatrix(value || 'CITYQUEST', 19);
  return (
    <div className="inline-block bg-white p-3 rounded-2xl border-4 border-slate-900 shadow-md">
      <div
        className="grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${matrix.length}, 1fr)`, width: 152, height: 152 }}
      >
        {matrix.flatMap((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              className={cell ? 'bg-slate-900 rounded-[1px]' : 'bg-white'}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function PuzzleModal({
  open,
  session, // { title, subtitle, puzzles: [...], onCompleteAll }
  onClose,
  onPuzzleSolved,
  playFx,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [textAnswer, setTextAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null); // { ok: boolean, message: string }
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setTextAnswer('');
      setSelectedOption(null);
      setShowHint(false);
      setFeedback(null);
      setScanning(false);
    }
  }, [open, session?.title]);

  if (!open || !session || !session.puzzles?.length) return null;

  const puzzle = session.puzzles[stepIdx] || session.puzzles[0];
  const totalSteps = session.puzzles.length;
  const meta = TYPE_META[puzzle.type] || TYPE_META.mcq;

  const advanceOrFinish = () => {
    onPuzzleSolved?.(puzzle);
    if (stepIdx + 1 < totalSteps) {
      setStepIdx((i) => i + 1);
      setTextAnswer('');
      setSelectedOption(null);
      setShowHint(false);
      setFeedback(null);
    } else {
      session.onCompleteAll?.();
    }
  };

  const checkAnswer = () => {
    let ok = false;
    if (puzzle.type === 'riddle') {
      const clean = textAnswer.trim().toLowerCase();
      const accepted = (puzzle.acceptedAnswers || [puzzle.answer]).map((a) => String(a).toLowerCase());
      ok = clean.length > 0 && accepted.some((a) => clean === a || clean.includes(a));
    } else if (puzzle.type === 'qr') {
      const clean = textAnswer.trim().toUpperCase();
      ok = clean === String(puzzle.codeAnswer || 'QUEST26').toUpperCase();
    } else {
      ok = selectedOption === puzzle.correctIndex;
    }

    if (ok) {
      playFx?.('correct');
      setFeedback({ ok: true, message: `Awesome! You cracked "${puzzle.title}" (+${puzzle.xp} XP, +${puzzle.coins} Coins)!` });
    } else {
      playFx?.('wrong');
      setFeedback({ ok: false, message: 'Not quite! Check the hint and give it another shot.' });
    }
  };

  const handleSimulateScan = () => {
    setScanning(true);
    playFx?.('click');
    setTimeout(() => {
      setScanning(false);
      setTextAnswer(puzzle.codeAnswer || 'QUEST26');
      playFx?.('coin');
      setFeedback({
        ok: true,
        message: `QR Scanned! Code "${puzzle.codeAnswer || 'QUEST26'}" decoded successfully!`,
      });
    }, 950);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={session.title}
      subtitle={session.subtitle || `Step ${stepIdx + 1} of ${totalSteps}`}
      headerGradient="from-blue-600 via-purple-600 to-fuchsia-500"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <span className={`px-2.5 py-0.5 rounded-full ${meta.color}`}>
              {meta.icon} {meta.label}
            </span>
            <span className="text-slate-500">
              Challenge {stepIdx + 1} / {totalSteps}
            </span>
          </div>
          <ProgressBar
            value={feedback?.ok ? stepIdx + 1 : stepIdx + 0.3}
            max={totalSteps}
            gradient="from-teal-400 via-blue-500 to-purple-500"
          />
        </div>

        {/* Prompt Card */}
        <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-display font-bold text-lg text-slate-900">{puzzle.title}</h4>
            <span className="text-[11px] font-extrabold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              +{puzzle.xp} XP
            </span>
          </div>
          <p className="text-sm font-bold text-slate-700 leading-relaxed">{puzzle.prompt}</p>

          {puzzle.clueBadge && (
            <div className="mt-2 inline-flex items-center gap-1.5 bg-white text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-extrabold">
              📍 {puzzle.clueBadge}
            </div>
          )}

          {/* Pattern tiles */}
          {puzzle.type === 'pattern' && puzzle.sequence && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {puzzle.sequence.map((token, i) => (
                <div
                  key={i}
                  className={`min-w-[52px] px-3 py-2.5 rounded-2xl font-display font-bold text-base text-center shadow-sm border-2 ${
                    token.includes('?')
                      ? 'bg-yellow-300 border-amber-500 text-slate-900 animate-wiggle'
                      : 'bg-white border-teal-300 text-teal-800'
                  }`}
                >
                  {token}
                </div>
              ))}
            </div>
          )}

          {/* Image ID illustration */}
          {puzzle.type === 'image_id' && (
            <div className="mt-4 flex justify-center">
              <div className="w-32 h-32 rounded-3xl bg-white border-4 border-rose-200 shadow-inner flex items-center justify-center">
                <TreasureIllustration artId={puzzle.artId || 'clocktower'} className="w-24 h-24" />
              </div>
            </div>
          )}

          {/* QR Code Challenge */}
          {puzzle.type === 'qr' && (
            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="relative">
                <QrCanvas value={puzzle.qrValue || puzzle.codeAnswer} />
                {scanning && (
                  <div className="absolute inset-0 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                    <ScanLine className="w-16 h-16 text-yellow-300 animate-pulse" />
                  </div>
                )}
              </div>
              {puzzle.displayLabel && (
                <div className="text-[11px] font-extrabold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                  {puzzle.displayLabel}
                </div>
              )}
              <button
                type="button"
                onClick={handleSimulateScan}
                disabled={scanning || feedback?.ok}
                className="btn-teal text-xs py-2.5 px-5 rounded-xl"
              >
                <QrCode className="w-4 h-4" />
                {scanning ? 'Scanning QR Code...' : 'Simulate Camera Scan (Demo)'}
              </button>
            </div>
          )}
        </div>

        {/* Inputs by type */}
        {puzzle.type === 'riddle' || puzzle.type === 'qr' ? (
          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
              {puzzle.type === 'qr' ? 'Decoded QR Cipher Code' : 'Type Your Answer'}
            </label>
            <input
              type="text"
              value={textAnswer}
              onChange={(e) => {
                setTextAnswer(e.target.value);
                if (feedback && !feedback.ok) setFeedback(null);
              }}
              disabled={feedback?.ok}
              onKeyDown={(e) => e.key === 'Enter' && !feedback?.ok && checkAnswer()}
              placeholder={puzzle.type === 'qr' ? 'e.g. QUEST26' : 'Enter a single word answer...'}
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-display font-bold text-base text-slate-800 bg-white"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(puzzle.options || []).map((opt, idx) => {
              const selected = selectedOption === idx;
              const lockedCorrect = feedback?.ok && idx === puzzle.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={feedback?.ok}
                  onClick={() => {
                    setSelectedOption(idx);
                    if (feedback && !feedback.ok) setFeedback(null);
                    playFx?.('click');
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left font-display font-bold text-sm transition flex items-center gap-2.5 ${
                    lockedCorrect
                      ? 'bg-emerald-500 border-emerald-600 text-white'
                      : selected
                      ? 'bg-blue-600 border-blue-700 text-white shadow-md scale-[1.01]'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-sky-50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-extrabold ${
                      lockedCorrect || selected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Hint toggle */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-3 py-1.5 rounded-full transition"
          >
            <Lightbulb className="w-4 h-4 text-amber-500" />
            {showHint ? 'Hide Hint' : 'Need a Hint?'}
          </button>
          <span className="text-[11px] font-bold text-slate-400">Free hint system</span>
        </div>

        {showHint && (
          <div className="bg-yellow-50 border-2 border-dashed border-amber-300 rounded-2xl px-4 py-2.5 text-xs font-bold text-amber-900">
            💡 Hint: {puzzle.hint}
          </div>
        )}

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-2xl p-3.5 flex items-center gap-2.5 font-bold text-sm animate-bounce-pop ${
              feedback.ok
                ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-2 border-rose-300 text-rose-800'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="pt-2">
          {!feedback?.ok ? (
            <button
              type="button"
              onClick={checkAnswer}
              disabled={
                puzzle.type === 'riddle' || puzzle.type === 'qr'
                  ? !textAnswer.trim()
                  : selectedOption === null
              }
              className="btn-orange w-full text-base py-3.5"
            >
              <Sparkles className="w-5 h-5" />
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={advanceOrFinish}
              className="btn-teal w-full text-base py-3.5"
            >
              {stepIdx + 1 < totalSteps ? 'Next Challenge' : 'Claim Treasure Reward!'}
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
