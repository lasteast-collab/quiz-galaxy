import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { X } from 'lucide-react';
import type { Student } from '../types';

export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!; const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, raf = 0; const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pts = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .3, s: Math.random() * .00025 + .00005, a: Math.random() * Math.PI * 2, hue: [190, 265, 300][Math.floor(Math.random() * 3)] }));
    const resize = () => { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; };
    resize(); addEventListener('resize', resize);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reduce) { p.y -= p.s; if (p.y < -0.02) p.y = 1.02; }
        const tw = .45 + .55 * Math.sin(t / 900 + p.a);
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * dpr * (1 + tw * .4), 0, 7);
        ctx.fillStyle = `hsla(${p.hue},90%,75%,${.25 + tw * .5})`; ctx.shadowBlur = 8 * dpr; ctx.shadowColor = `hsl(${p.hue},90%,65%)`; ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="particles" aria-hidden />;
}

/** "Nova" — the friendly futuristic owl mascot (pure SVG, animated with CSS). */
export function Mascot({ size = 180, mood = 'happy', wave = true }: { size?: number; mood?: 'happy' | 'wow' | 'think' | 'sad'; wave?: boolean }) {
  const pr = mood === 'wow' ? 11 : 9;
  const lid = mood === 'think' ? <><path d="M58 70 Q78 60 98 70 L98 64 L58 64Z" fill="#3b2a8f" /><path d="M102 70 Q122 60 142 70 L142 64 L102 64Z" fill="#3b2a8f" /></> : null;
  const brows = mood === 'sad' ? <><path d="M62 52 L92 60" stroke="#c4b5fd" strokeWidth="5" strokeLinecap="round" /><path d="M138 52 L108 60" stroke="#c4b5fd" strokeWidth="5" strokeLinecap="round" /></> : null;
  return (
    <svg className="mascot" width={size} height={size * 1.15} viewBox="0 0 200 230" aria-label="Nova the owl mascot">
      <defs>
        <radialGradient id="ow-body" cx="40%" cy="30%"><stop offset="0" stopColor="#8b7bff" /><stop offset=".55" stopColor="#5b3fd6" /><stop offset="1" stopColor="#2a1a7a" /></radialGradient>
        <radialGradient id="ow-belly" cx="50%" cy="35%"><stop offset="0" stopColor="#e9e4ff" /><stop offset="1" stopColor="#a99cf5" /></radialGradient>
        <radialGradient id="ow-eye" cx="50%" cy="45%"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#7dd3fc" /><stop offset="1" stopColor="#1d4ed8" /></radialGradient>
        <linearGradient id="ow-wing" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6d52f0" /><stop offset="1" stopColor="#2e1f8f" /></linearGradient>
        <filter id="ow-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <ellipse cx="100" cy="222" rx="52" ry="7" fill="rgba(56,189,248,.28)" />
      {/* antenna */}
      <path d="M100 30 V14" stroke="#a5b4fc" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="11" r="6" fill="#38bdf8"><animate attributeName="opacity" values=".5;1;.5" dur="1.8s" repeatCount="indefinite" /></circle>
      <circle cx="100" cy="11" r="9" fill="#38bdf8" opacity=".35" filter="url(#ow-glow)" />
      {/* ear tufts */}
      <path d="M44 52 L38 14 L74 38Z" fill="url(#ow-body)" />
      <path d="M156 52 L162 14 L126 38Z" fill="url(#ow-body)" />
      {/* body */}
      <ellipse cx="100" cy="132" rx="70" ry="84" fill="url(#ow-body)" />
      <ellipse cx="100" cy="158" rx="44" ry="52" fill="url(#ow-belly)" />
      {[0, 1, 2].map(r => [0, 1, 2].map(c => <path key={`${r}${c}`} d={`M${78 + c * 15 + (r % 2) * 7} ${140 + r * 16} q6 7 12 0`} stroke="#7c6ae0" strokeWidth="3" fill="none" strokeLinecap="round" />))}
      {/* circuit glow lines */}
      <path d="M70 196 h12 v-10" stroke="#38bdf8" strokeWidth="2" fill="none" opacity=".7" /><path d="M130 196 h-12 v-10" stroke="#38bdf8" strokeWidth="2" fill="none" opacity=".7" />
      {/* left wing */}
      <path d="M34 118 Q14 160 40 196 Q52 170 50 128Z" fill="url(#ow-wing)" />
      {/* right wing (waves, holding a star) */}
      <g className={wave ? 'wave' : ''}>
        <path d="M164 122 Q196 96 188 64 Q168 84 152 116Z" fill="url(#ow-wing)" />
        <text x="174" y="66" fontSize="24">⭐</text>
      </g>
      {/* face disc + visor goggles */}
      <path d="M100 60 Q60 36 44 70 Q40 108 100 112 Q160 108 156 70 Q140 36 100 60Z" fill="#2a1d84" opacity=".55" />
      <circle cx="78" cy="80" r="24" fill="#120b4a" stroke="#38bdf8" strokeWidth="3" />
      <circle cx="122" cy="80" r="24" fill="#120b4a" stroke="#38bdf8" strokeWidth="3" />
      <circle cx="78" cy="80" r="24" fill="none" stroke="#38bdf8" strokeWidth="6" opacity=".35" filter="url(#ow-glow)" />
      <circle cx="122" cy="80" r="24" fill="none" stroke="#38bdf8" strokeWidth="6" opacity=".35" filter="url(#ow-glow)" />
      <g className="eye"><circle cx="78" cy="80" r={pr + 6} fill="url(#ow-eye)" /><circle cx="122" cy="80" r={pr + 6} fill="url(#ow-eye)" /></g>
      <circle cx="78" cy="80" r={pr - 3} fill="#0b1240" /><circle cx="122" cy="80" r={pr - 3} fill="#0b1240" />
      <circle cx="82" cy="75" r="3.5" fill="#fff" /><circle cx="126" cy="75" r="3.5" fill="#fff" />
      {lid}{brows}
      {/* beak */}
      <path d={mood === 'wow' ? 'M91 102 L109 102 L100 118Z' : 'M92 100 L108 100 L100 113Z'} fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" />
      {mood === 'happy' && <><circle cx="58" cy="104" r="6" fill="#f472b6" opacity=".45" /><circle cx="142" cy="104" r="6" fill="#f472b6" opacity=".45" /></>}
      {/* feet */}
      <path d="M78 212 l-6 8 M84 213 v9 M90 212 l6 8" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
      <path d="M110 212 l-6 8 M116 213 v9 M122 212 l6 8" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Quiz Galaxy logo: a glowing ringed planet. */
export function Logo({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ flexShrink: 0, filter: 'drop-shadow(0 0 10px rgba(56,189,248,.55))' }}>
      <defs><radialGradient id="lg-p" cx="35%" cy="30%"><stop offset="0" stopColor="#c4b5fd" /><stop offset=".55" stopColor="#7c3aed" /><stop offset="1" stopColor="#1e1b6b" /></radialGradient></defs>
      <ellipse cx="24" cy="27" rx="22" ry="7" fill="none" stroke="#38bdf8" strokeWidth="2.4" transform="rotate(-18 24 27)" opacity=".55" />
      <circle cx="24" cy="24" r="13" fill="url(#lg-p)" />
      <path d="M3.5 31 A22 7 -18 0 0 44.5 17" fill="none" stroke="#38bdf8" strokeWidth="2.6" transform="rotate(0)" />
      <path d="M38 6 l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4z" fill="#fde68a" />
    </svg>
  );
}

/** Glowing planets drifting in the deep-space backdrop. */
export function Planets() {
  return (
    <div className="planets" aria-hidden>
      <div className="planet-bg p1" /><div className="planet-bg p2" /><div className="planet-bg p3" />
    </div>
  );
}

export function Modal({ title, onClose, children, wide, footer }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`card glow modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal>
        <div className="card-title"><h2>{title}</h2><button className="btn icon ghost" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
        {children}
        {footer && <div className="row end mt">{footer}</div>}
      </div>
    </div>
  );
}

/** Illustrated avatars live in public/avatars; a student's avatar is either "img:<name>" or an emoji. */
export const AVATAR_IMAGES = [...Array.from({ length: 20 }, (_, i) => `img:calm-${String(i + 1).padStart(2, '0')}`), ...Array.from({ length: 20 }, (_, i) => `img:fun-${String(i + 1).padStart(2, '0')}`)];
export const avatarUrl = (a: string) => a.startsWith('img:') ? `${import.meta.env.BASE_URL}avatars/${a.slice(4)}.webp` : null;

export function Avatar({ s, size = '' }: { s: Pick<Student, 'avatar' | 'color'>; size?: '' | 'sm' | 'lg' | 'xl' }) {
  const url = avatarUrl(s.avatar);
  return <div className={`avatar ${size} ${url ? 'has-img' : ''}`} style={{ '--c': s.color } as CSSProperties}>{url ? <img src={url} alt="" draggable={false} /> : s.avatar}</div>;
}

/** Small avatar inside a line of text. */
export function InlineAvatar({ a }: { a: string }) {
  const url = avatarUrl(a);
  return url ? <img className="av-inline" src={url} alt="" /> : <>{a}</>;
}

/** Choose an illustrated avatar (or a fun emoji). */
export function AvatarPicker({ value, onChange }: { value: string; onChange: (a: string) => void }) {
  const [tab, setTab] = useState<'calm' | 'fun' | 'emoji'>(value.startsWith('img:fun') ? 'fun' : 'calm');
  const list = tab === 'emoji' ? EMOJI_AVATARS : AVATAR_IMAGES.filter(a => a.startsWith(`img:${tab}`));
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="tabs" style={{ margin: 0 }}>{([['calm', '🙂 Portraits'], ['fun', '😜 Funny faces'], ['emoji', '✨ Emoji']] as const).map(([k, l]) => <button type="button" key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="avatar-grid">{list.map(a => { const url = avatarUrl(a); return (
        <button type="button" key={a} className={`avatar-pick ${value === a ? 'on' : ''}`} onClick={() => onChange(a)} aria-label={url ? 'Avatar picture' : a} aria-pressed={value === a}>
          {url ? <img src={url} alt="" loading="lazy" /> : <span>{a}</span>}
        </button>); })}</div>
    </div>
  );
}

export function Ring({ value, label, color, size = 130 }: { value: number; label?: ReactNode; color?: string; size?: number }) {
  return <div className="ring" style={{ '--p': value, '--rc': color, width: size, height: size } as CSSProperties}><div style={{ textAlign: 'center' }}><b>{value}%</b>{label && <div className="tiny muted">{label}</div>}</div></div>;
}

export function Bar({ value, tone = '' }: { value: number; tone?: '' | 'cyan' | 'violet' }) {
  return <div className={`bar ${tone}`}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

export function Empty({ icon = '🛰️', title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return <div className="empty"><div className="e-ico">{icon}</div><b>{title}</b>{children && <div className="small mt-s">{children}</div>}</div>;
}

export function Confetti() {
  const colors = ['#a855f7', '#22d3ee', '#fbbf24', '#f472b6', '#22c55e', '#60a5fa'];
  return <div className="confetti" aria-hidden>{Array.from({ length: 70 }, (_, i) => <i key={i} style={{ left: `${Math.random() * 100}%`, background: colors[i % colors.length], animationDelay: `${Math.random() * .8}s`, animationDuration: `${2 + Math.random() * 1.6}s` }} />)}</div>;
}

export function Field({ label, children, style }: { label: string; children: ReactNode; style?: CSSProperties }) {
  return <label className="field" style={style}><span>{label}</span>{children}</label>;
}

export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return <div className="page-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="row wrap">{children}</div>}</div>;
}

export const EMOJI_AVATARS = ['👩‍🚀', '🦄', '🐱', '🦊', '🐼', '🐯', '🦁', '🐸', '🐧', '🐙', '🦋', '🐲', '🦉', '👾', '🧚', '🧜‍♀️', '🦸‍♀️', '🧙‍♀️', '🌟', '🌈'];
export const SUBJECT_ICONS = ['📘', '🧮', '🔭', '🌍', '🏛️', '🧪', '🎨', '🎵', '💻', '📐', '🌱', '🗣️', '✍️', '🕌', '✡️', '📜', '🧬', '⚽', '🗺️', '💡'];
export const COLORS = ['#8b5cf6', '#a855f7', '#e14bd8', '#f43f5e', '#f59e0b', '#22c55e', '#10b981', '#22d3ee', '#3b82f6', '#6366f1'];

export function Md({ text }: { text: string }) {
  // Minimal, safe markdown: **bold**, *italic*, line breaks. No HTML injection.
  return <div className="md">{text.split(/\n{2,}/).map((p, i) => <p key={i}>{p.split('\n').map((line, j) => <span key={j}>{j > 0 && <br />}{inline(line)}</span>)}</p>)}</div>;
}
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g).map((t, i) => t.startsWith('**') ? <b key={i}>{t.slice(2, -2)}</b> : (t.startsWith('*') || t.startsWith('_')) && t.length > 2 ? <i key={i}>{t.slice(1, -1)}</i> : t);
}
