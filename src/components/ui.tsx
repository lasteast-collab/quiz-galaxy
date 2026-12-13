import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { X } from 'lucide-react';
import { sfx } from '../lib/sound';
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

/** "Nova" — the happy, friendly futuristic owl mascot (pure SVG, animated with CSS). Tap her to say hi! */
export function Mascot({ size = 180, mood = 'happy', wave = true }: { size?: number; mood?: 'happy' | 'wow' | 'think' | 'sad'; wave?: boolean }) {
  const [boing, setBoing] = useState(0);
  const look = mood === 'think' ? { x: -3, y: -5 } : { x: 1, y: 1 };
  const pupil = mood === 'wow' ? 12 : 10.5;
  const eye = (cx: number) => (
    <g>
      <circle cx={cx} cy="86" r="23" fill="#ffffff" />
      <circle cx={cx} cy="86" r="23" fill="none" stroke="#7dd3fc" strokeWidth="2.5" opacity=".9" />
      <g className="eye"><circle cx={cx + look.x} cy={86 + look.y} r={pupil + 3} fill="#4c1d95" /><circle cx={cx + look.x} cy={86 + look.y} r={pupil - 1} fill="#1e1036" /></g>
      <circle cx={cx + look.x + 4.5} cy={86 + look.y - 5} r="4.6" fill="#fff" />
      <circle cx={cx + look.x - 4} cy={86 + look.y + 5} r="2.2" fill="#fff" opacity=".9" />
    </g>
  );
  const mouth = mood === 'wow'
    ? <ellipse cx="100" cy="122" rx="7" ry="8" fill="#7f1d4f" />
    : mood === 'think'
      ? <path d="M92 121 Q100 125 108 121" stroke="#7f1d4f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      : <><path d="M86 116 Q100 134 114 116 Q100 122 86 116Z" fill="#7f1d4f" /><path d="M93 124 Q100 130 107 124 Q100 121 93 124Z" fill="#fb7185" /></>;
  return (
    <svg className={`mascot ${boing % 2 ? 'boing' : boing ? 'boing2' : ''}`} width={size} height={size * 1.15} viewBox="0 0 200 230" role="img" aria-label="Nova the owl mascot — tap to say hi"
      onClick={() => { sfx.hoot(); setBoing(b => b + 1); }} style={{ cursor: 'pointer' }}>
      <defs>
        <radialGradient id="ow-body" cx="40%" cy="28%"><stop offset="0" stopColor="#c4b5fd" /><stop offset=".55" stopColor="#8b5cf6" /><stop offset="1" stopColor="#5b21b6" /></radialGradient>
        <radialGradient id="ow-belly" cx="50%" cy="30%"><stop offset="0" stopColor="#fdf4ff" /><stop offset="1" stopColor="#e9d5ff" /></radialGradient>
        <linearGradient id="ow-wing" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset="1" stopColor="#6d28d9" /></linearGradient>
        <radialGradient id="ow-face" cx="50%" cy="45%"><stop offset="0" stopColor="#ede9fe" /><stop offset="1" stopColor="#c4b5fd" /></radialGradient>
        <filter id="ow-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <ellipse cx="100" cy="222" rx="50" ry="6" fill="rgba(56,189,248,.25)" />
      {/* antenna with a twinkling star */}
      <path d="M100 34 Q98 22 104 14" stroke="#c4b5fd" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M106 2 l2.6 5.4 5.8.8-4.2 4 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4 5.8-.8z" fill="#fde047"><animate attributeName="opacity" values=".6;1;.6" dur="1.6s" repeatCount="indefinite" /></path>
      <circle cx="106" cy="10" r="10" fill="#fde047" opacity=".3" filter="url(#ow-glow)" />
      {/* soft rounded ear tufts */}
      <path d="M48 58 Q34 30 46 18 Q66 30 76 46Z" fill="url(#ow-body)" />
      <path d="M152 58 Q166 30 154 18 Q134 30 124 46Z" fill="url(#ow-body)" />
      {/* body */}
      <ellipse cx="100" cy="134" rx="72" ry="82" fill="url(#ow-body)" />
      <ellipse cx="100" cy="160" rx="46" ry="50" fill="url(#ow-belly)" />
      {[0, 1, 2].map(r => [0, 1].map(c => <path key={`${r}${c}`} d={`M${86 + c * 16 + (r % 2) * 8 - 4} ${146 + r * 15} q5 6 10 0`} stroke="#c4b5fd" strokeWidth="3" fill="none" strokeLinecap="round" />))}
      <path d="M100 196 c-6-6-14-3-14 3 0 6 14 12 14 12s14-6 14-12c0-6-8-9-14-3z" fill="#f472b6" opacity=".85" />
      {/* left wing hugging the belly */}
      <path d="M32 116 Q12 158 42 194 Q60 168 54 124Z" fill="url(#ow-wing)" />
      {/* right wing waving with a star */}
      <g className={wave ? 'wave' : ''}>
        <path d="M166 124 Q198 98 190 64 Q170 82 152 116Z" fill="url(#ow-wing)" />
        <path d="M184 44 l3.4 7 7.6 1.1-5.5 5.3 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.3 7.6-1.1z" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      {/* face */}
      <path d="M100 58 Q62 40 46 76 Q44 118 100 126 Q156 118 154 76 Q138 40 100 58Z" fill="url(#ow-face)" />
      {mood !== 'think' && <><path d="M58 56 Q74 48 90 56" stroke="#5b21b6" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M110 56 Q126 48 142 56" stroke="#5b21b6" strokeWidth="4" fill="none" strokeLinecap="round" /></>}
      {eye(76)}{eye(124)}
      {/* rosy cheeks */}
      <ellipse cx="56" cy="110" rx="10" ry="6.5" fill="#f9a8d4" opacity=".85" />
      <ellipse cx="144" cy="110" rx="10" ry="6.5" fill="#f9a8d4" opacity=".85" />
      {/* beak + smile */}
      <path d="M93 103 Q100 99 107 103 L100 114Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" />
      {mouth}
      {/* feet */}
      <path d="M80 212 l-6 8 M86 213 v9 M92 212 l6 8" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M108 212 l-6 8 M114 213 v9 M120 212 l6 8" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round" />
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
