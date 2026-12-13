import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { sfx, setMuted, useMuted } from '../lib/sound';

/** Speaker button: mutes every sound for this viewer (remembered in this browser). */
export function SoundToggle() {
  const muted = useMuted();
  return (
    <button className="btn icon ghost" onClick={() => { setMuted(!muted); if (muted) setTimeout(sfx.pop, 30); }} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} title={muted ? 'Sound off' : 'Sound on'} aria-pressed={!muted}>
      {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  );
}

// Elements that already play their own, more specific sound.
const OWN = '.opt, .mcard, .letter, .jeo-cell, .mystery-box, .wheel-hub, .token, .match-btn, .order-item, .keypad button, [data-own-sound]';

/** Soft tap on button presses and a whoosh between pages. */
export function UiSounds() {
  const loc = useLocation(); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } sfx.whoosh(); }, [loc.pathname]);
  useEffect(() => {
    const h = (e: PointerEvent) => { const el = (e.target as Element | null)?.closest('button, a.btn, a.tile, a.navlink, a.side-link, .who, .pick, .game-card'); if (el && !el.closest(OWN) && !(el as HTMLButtonElement).disabled) sfx.tap(); };
    document.addEventListener('pointerdown', h); return () => document.removeEventListener('pointerdown', h);
  }, []);
  return null;
}
