import { useSyncExternalStore } from 'react';

/**
 * Quiz Galaxy sound kit — every sound is synthesised with WebAudio (no audio files).
 * Two switches: the viewer's global mute (remembered in this browser) and a per-game
 * "sound effects" setting chosen by the teacher. A sound plays only if both allow it.
 */
let ctx: AudioContext | null = null;
let gameSound = true;
const KEY = 'qg-muted';
let muted = (() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } })();
const subs = new Set<() => void>();

export const setGameSound = (v: boolean) => { gameSound = v; };
/** @deprecated kept for older callers */
export const setSoundEnabled = setGameSound;
export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* storage unavailable */ }
  subs.forEach(f => f());
}
export const useMuted = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => muted);

function ac(): AudioContext | null {
  if (muted || !gameSound) return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

interface ToneOpts { type?: OscillatorType; delay?: number; vol?: number; slideTo?: number; attack?: number }
function tone(freq: number, dur = 0.12, o: ToneOpts = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + (o.delay ?? 0); const osc = c.createOscillator(); const g = c.createGain();
  osc.type = o.type ?? 'sine'; osc.frequency.setValueAtTime(freq, t);
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
  const v = o.vol ?? 0.08; const a = o.attack ?? 0.008;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination); osc.start(t); osc.stop(t + dur + 0.03);
}
function noise(dur = 0.2, o: { delay?: number; vol?: number; from?: number; to?: number; type?: BiquadFilterType } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + (o.delay ?? 0);
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = o.type ?? 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(o.from ?? 400, t); f.frequency.exponentialRampToValueAtTime(o.to ?? 3000, t + dur);
  const g = c.createGain(); const v = o.vol ?? 0.05;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination); src.start(t); src.stop(t + dur + 0.02);
}
const chord = (notes: number[], step: number, dur: number, o: ToneOpts = {}) => notes.forEach((f, i) => tone(f, dur, { ...o, delay: (o.delay ?? 0) + i * step }));
const sparkle = (delay = 0, n = 5) => { for (let i = 0; i < n; i++) tone(1800 + Math.random() * 1600, 0.08, { type: 'sine', delay: delay + i * 0.045, vol: 0.025 }); };

// Musical notes (Hz)
const C5 = 523.3, D5 = 587.3, E5 = 659.3, G5 = 784, A5 = 880, C6 = 1046.5, E6 = 1318.5, G4 = 392, E4 = 329.6, C4 = 261.6;

export const sfx = {
  /** soft UI tap */
  tap: () => tone(660, 0.05, { type: 'triangle', vol: 0.025 }),
  click: () => tone(520, 0.05, { type: 'square', vol: 0.025 }),
  /** choose an option / pick a token */
  pop: () => tone(420, 0.09, { type: 'sine', slideTo: 900, vol: 0.06 }),
  /** drop a token into a group */
  place: () => { tone(300, 0.08, { type: 'triangle', slideTo: 180, vol: 0.06 }); noise(0.06, { from: 900, to: 300, vol: 0.02 }); },
  /** two items paired */
  match: () => chord([E5, A5], 0.07, 0.16, { type: 'triangle', vol: 0.06 }),
  correct: () => { chord([C5, E5, G5, C6], 0.055, 0.18, { type: 'triangle', vol: 0.07 }); sparkle(0.2, 4); },
  wrong: () => { tone(330, 0.16, { type: 'sine', slideTo: 220, vol: 0.07 }); tone(262, 0.22, { type: 'sine', slideTo: 175, delay: 0.13, vol: 0.06 }); },
  /** timer tick for the last seconds */
  tick: () => tone(1250, 0.03, { type: 'square', vol: 0.02 }),
  tickUrgent: () => { tone(1500, 0.04, { type: 'square', vol: 0.035 }); },
  whoosh: () => noise(0.25, { from: 300, to: 2400, vol: 0.018 }),
  flip: () => { noise(0.07, { from: 2000, to: 5000, vol: 0.03, type: 'highpass' }); tone(780, 0.05, { type: 'triangle', vol: 0.03 }); },
  spin: () => tone(300 + Math.random() * 400, 0.035, { type: 'square', vol: 0.02 }),
  hit: () => { noise(0.18, { from: 2000, to: 120, vol: 0.09, type: 'lowpass' }); tone(140, 0.2, { type: 'square', slideTo: 60, vol: 0.06 }); },
  unlock: () => { tone(900, 0.04, { type: 'square', vol: 0.04 }); tone(1300, 0.05, { type: 'square', delay: 0.07, vol: 0.04 }); chord([G5, C6], 0.06, 0.2, { type: 'triangle', delay: 0.14, vol: 0.05 }); },
  coin: () => { tone(988, 0.07, { type: 'square', vol: 0.04 }); tone(1319, 0.22, { type: 'square', delay: 0.07, vol: 0.04 }); },
  streak: () => { noise(0.35, { from: 200, to: 4000, vol: 0.04 }); chord([E5, G5, C6], 0.06, 0.2, { type: 'sawtooth', delay: 0.15, vol: 0.03 }); },
  badge: () => { chord([G5, C6, E6], 0.09, 0.35, { type: 'triangle', vol: 0.06 }); sparkle(0.3, 8); },
  levelUp: () => { chord([C5, E5, G5], 0.09, 0.15, { type: 'square', vol: 0.04 }); chord([C6, E6], 0.0, 0.5, { type: 'triangle', delay: 0.32, vol: 0.06 }); sparkle(0.35, 10); },
  start: () => { tone(G4, 0.14, { type: 'square', vol: 0.035 }); tone(G4, 0.14, { type: 'square', delay: 0.28, vol: 0.035 }); tone(C5 * 2, 0.35, { type: 'square', delay: 0.56, vol: 0.045 }); },
  win: () => { chord([C5, E5, G5, C6], 0.11, 0.24, { type: 'triangle', vol: 0.07 }); chord([E6], 0, 0.5, { type: 'triangle', delay: 0.48, vol: 0.06 }); sparkle(0.5, 10); },
  lose: () => chord([G4, E4, C4], 0.16, 0.26, { type: 'sine', vol: 0.06 }),
  /** Nova the alien says hello: a friendly "bee-doo-bee!" */
  greet: () => { [880, 1175, 988, 1320].forEach((f, i) => tone(f, 0.11, { type: 'sine', slideTo: f * (i % 2 ? .85 : 1.15), delay: i * 0.09, vol: 0.07 })); sparkle(0.38, 3); },
  hoot: () => { tone(560, 0.22, { type: 'sine', slideTo: 470, vol: 0.08, attack: 0.04 }); tone(600, 0.32, { type: 'sine', slideTo: 480, delay: 0.28, vol: 0.08, attack: 0.05 }); },
};
