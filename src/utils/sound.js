let audioCtx = null;

const getCtx = () => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const playTone = (freq, duration = 0.14, type = 'triangle', volume = 0.08, delay = 0) => {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch {
    // Audio silently skipped on restricted devices
  }
};

export const playSound = (kind = 'click', enabled = true) => {
  if (!enabled) return;
  if (kind === 'click') {
    playTone(540, 0.06, 'sine', 0.05);
  } else if (kind === 'correct') {
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.22, 'triangle', 0.09, 0.18);
  } else if (kind === 'wrong') {
    playTone(260, 0.15, 'sawtooth', 0.05, 0);
    playTone(200, 0.22, 'sawtooth', 0.05, 0.12);
  } else if (kind === 'treasure') {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, i) => {
      playTone(note, 0.28, 'triangle', 0.09, i * 0.08);
    });
  } else if (kind === 'coin') {
    playTone(987.77, 0.09, 'sine', 0.07, 0);
    playTone(1318.5, 0.18, 'sine', 0.07, 0.07);
  }
};
