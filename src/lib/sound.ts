// Tiny WebAudio synth – no audio assets needed.
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (v: boolean) => { enabled = v; };
function tone(freq: number, dur = 0.12, type: OscillatorType = 'sine', delay = 0, vol = 0.08) {
  if (!enabled) return;
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    const t = ctx.currentTime + delay; const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio not available */ }
}
export const sfx = {
  correct: () => { tone(660, 0.1, 'triangle'); tone(990, 0.16, 'triangle', 0.08); },
  wrong: () => { tone(220, 0.18, 'sawtooth', 0, 0.05); tone(160, 0.22, 'sawtooth', 0.1, 0.05); },
  click: () => tone(520, 0.05, 'square', 0, 0.03),
  flip: () => tone(780, 0.06, 'triangle', 0, 0.04),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', i * 0.11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'sine', i * 0.14)),
  spin: () => tone(300 + Math.random() * 400, 0.04, 'square', 0, 0.02),
  hit: () => { tone(120, 0.15, 'square', 0, 0.06); tone(90, 0.2, 'sawtooth', 0.05, 0.05); },
};
