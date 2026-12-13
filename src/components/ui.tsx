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

/** "Nova" — the friendly green space-explorer alien mascot (pure SVG, animated with CSS). Tap her to say hi! */
export function Mascot({ size = 180, mood = 'happy', wave = true }: { size?: number; mood?: 'happy' | 'wow' | 'think' | 'sad'; wave?: boolean }) {
  const [boing, setBoing] = useState(0);
  const look = mood === 'think' ? { x: -4, y: -6 } : { x: 2, y: 2 };
  const iris = mood === 'wow' ? 15 : 13.5;
  const eye = (cx: number, tilt: number) => (
    <g>
      <ellipse cx={cx} cy="84" rx="19" ry="23" transform={`rotate(${tilt} ${cx} 84)`} fill="#ffffff" />
      <g className="eye">
        <ellipse cx={cx + look.x} cy={86 + look.y} rx={iris} ry={iris + 3} fill="url(#al-iris)" />
        <ellipse cx={cx + look.x} cy={87 + look.y} rx={iris - 6} ry={iris - 4} fill="#0b1240" />
      </g>
      <circle cx={cx + look.x + 5} cy={79 + look.y} r="5.5" fill="#fff" />
      <circle cx={cx + look.x - 5} cy={93 + look.y} r="2.4" fill="#fff" opacity=".9" />
    </g>
  );
  const mouth = mood === 'wow'
    ? <ellipse cx="102" cy="124" rx="8" ry="9" fill="#7f1d1d" />
    : mood === 'think'
      ? <path d="M92 122 Q102 127 112 121" stroke="#14532d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      : <><path d="M84 114 Q103 140 122 113 Q103 121 84 114Z" fill="#7f1d1d" /><path d="M93 126 Q103 134 113 125 Q103 120 93 126Z" fill="#fb7185" /></>;
  return (
    <svg className={`mascot ${boing % 2 ? 'boing' : boing ? 'boing2' : ''}`} width={size} height={size * 1.15} viewBox="0 0 200 230" role="img" aria-label="Nova the alien mascot — tap to say hi"
      onClick={() => { sfx.greet(); setBoing(b => b + 1); }} style={{ cursor: 'pointer' }}>
      <defs>
        <radialGradient id="al-skin" cx="38%" cy="30%"><stop offset="0" stopColor="#d9f99d" /><stop offset=".55" stopColor="#84cc16" /><stop offset="1" stopColor="#4d7c0f" /></radialGradient>
        <radialGradient id="al-iris" cx="45%" cy="35%"><stop offset="0" stopColor="#60a5fa" /><stop offset=".6" stopColor="#1d4ed8" /><stop offset="1" stopColor="#172554" /></radialGradient>
        <radialGradient id="al-bulb" cx="35%" cy="30%"><stop offset="0" stopColor="#f7fee7" /><stop offset=".5" stopColor="#bef264" /><stop offset="1" stopColor="#65a30d" /></radialGradient>
        <linearGradient id="al-suit" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset="1" stopColor="#c7d2fe" /></linearGradient>
        <linearGradient id="al-cup" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0" /><stop offset="1" stopColor="#94a3b8" /></linearGradient>
        <filter id="al-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      <ellipse cx="100" cy="223" rx="48" ry="6" fill="rgba(56,189,248,.25)" />
      {/* antennae with glowing tips */}
      <path d="M78 46 Q66 22 54 12" stroke="#65a30d" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M124 44 Q136 20 150 10" stroke="#65a30d" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[[52, 11], [152, 9]].map(([x, y], k) => <g key={k}>
        <circle cx={x} cy={y} r="13" fill="#bef264" opacity=".55" filter="url(#al-glow)"><animate attributeName="opacity" values=".3;.75;.3" dur={`${1.6 + k * .4}s`} repeatCount="indefinite" /></circle>
        <circle cx={x} cy={y} r="8.5" fill="url(#al-bulb)" />
      </g>)}
      {/* body: space suit */}
      <path d="M62 150 Q58 136 74 132 L126 132 Q142 136 138 150 L142 204 Q100 214 58 204Z" fill="url(#al-suit)" />
      <path d="M62 176 Q100 186 138 176 L140 190 Q100 200 60 190Z" fill="#1e3a8a" opacity=".85" />
      <path d="M100 136 V204" stroke="#1e3a8a" strokeWidth="3" opacity=".35" />
      <ellipse cx="100" cy="137" rx="30" ry="8" fill="#1e3a8a" />
      <ellipse cx="100" cy="137" rx="30" ry="8" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
      <ellipse cx="100" cy="137" rx="30" ry="8" fill="none" stroke="#38bdf8" strokeWidth="6" opacity=".35" filter="url(#al-glow)" />
      {/* star badge */}
      <circle cx="80" cy="160" r="11" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="2.5" />
      <path d="M80 152.5 l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fde047" />
      {/* boots */}
      <rect x="70" y="204" width="24" height="14" rx="7" fill="#1e3a8a" /><rect x="106" y="204" width="24" height="14" rx="7" fill="#1e3a8a" />
      <rect x="72" y="212" width="20" height="3" rx="1.5" fill="#38bdf8" opacity=".8" /><rect x="108" y="212" width="20" height="3" rx="1.5" fill="#38bdf8" opacity=".8" />
      {/* left arm holding a glowing tablet */}
      <path d="M140 152 Q158 166 150 184" stroke="url(#al-suit)" strokeWidth="16" fill="none" strokeLinecap="round" />
      <g transform="rotate(-10 150 182)">
        <rect x="132" y="166" width="38" height="46" rx="6" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
        <rect x="137" y="171" width="28" height="36" rx="3" fill="#0c4a6e" />
        <rect x="137" y="171" width="28" height="36" rx="3" fill="#38bdf8" opacity=".25" filter="url(#al-glow)" />
        <path d="M140 184 l11-6 11 6-11 6z" fill="#7dd3fc" /><path d="M145 187 v6 q6 4 12 0 v-6" fill="#38bdf8" /><path d="M160 185 v7" stroke="#fde047" strokeWidth="1.6" /><circle cx="160" cy="193" r="1.6" fill="#fde047" />
      </g>
      <circle cx="134" cy="196" r="7" fill="url(#al-skin)" />
      {/* right arm waving hello */}
      <g className={wave ? 'wave' : ''}>
        <path d="M64 152 Q36 146 24 126" stroke="url(#al-suit)" strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M27 133 Q24 127 20 126" stroke="#38bdf8" strokeWidth="3" fill="none" />
        <g fill="url(#al-skin)" transform="translate(-12 8)">
          <ellipse cx="32" cy="104" rx="13" ry="12" />
          <rect x="16" y="84" width="7" height="18" rx="3.5" transform="rotate(-20 19 93)" />
          <rect x="25" y="78" width="7" height="20" rx="3.5" transform="rotate(-6 28 88)" />
          <rect x="34" y="78" width="7" height="20" rx="3.5" transform="rotate(8 37 88)" />
          <rect x="42" y="88" width="7" height="16" rx="3.5" transform="rotate(30 45 96)" />
        </g>
      </g>
      {/* head */}
      <path d="M100 38 C142 38 160 66 158 96 C156 128 130 142 100 142 C70 142 44 128 42 96 C40 66 58 38 100 38Z" fill="url(#al-skin)" />
      <circle cx="122" cy="52" r="5" fill="#65a30d" opacity=".45" /><circle cx="132" cy="60" r="3" fill="#65a30d" opacity=".45" /><circle cx="114" cy="46" r="3" fill="#65a30d" opacity=".4" />
      {/* headphones */}
      <path d="M46 92 Q44 34 100 30 Q156 34 154 92" stroke="#1e3a8a" strokeWidth="7" fill="none" strokeLinecap="round" />
      {[[44, 98], [156, 98]].map(([x, y], k) => <g key={k}>
        <ellipse cx={x} cy={y} rx="14" ry="18" fill="url(#al-cup)" stroke="#1e3a8a" strokeWidth="3" />
        <circle cx={x} cy={y} r="8" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx={x} cy={y} r="9" fill="none" stroke="#38bdf8" strokeWidth="5" opacity=".45" filter="url(#al-glow)" />
      </g>)}
      {/* eyebrows */}
      {mood !== 'think' && <><path d="M64 58 Q76 50 90 57" stroke="#3f6212" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M112 56 Q126 49 138 57" stroke="#3f6212" strokeWidth="4" fill="none" strokeLinecap="round" /></>}
      {eye(77, -6)}{eye(124, 6)}
      {/* cheeks + mouth */}
      <ellipse cx="66" cy="114" rx="8" ry="5" fill="#f472b6" opacity=".45" /><ellipse cx="138" cy="114" rx="8" ry="5" fill="#f472b6" opacity=".45" />
      {mouth}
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

export const EMOJI_AVATARS = ['👩‍🚀', '🦄', '🐱', '🦊', '🐼', '🐯', '🦁', '🐸', '🐧', '🐙', '🦋', '🐲', '👽', '🦉', '👾', '🧚', '🧜‍♀️', '🦸‍♀️', '🧙‍♀️', '🌟', '🌈'];
export const SUBJECT_ICONS = ['📘', '🧮', '🔭', '🌍', '🏛️', '🧪', '🎨', '🎵', '💻', '📐', '🌱', '🗣️', '✍️', '🕌', '✡️', '📜', '🧬', '⚽', '🗺️', '💡'];
export const COLORS = ['#8b5cf6', '#a855f7', '#e14bd8', '#f43f5e', '#f59e0b', '#22c55e', '#10b981', '#22d3ee', '#3b82f6', '#6366f1'];

export function Md({ text }: { text: string }) {
  // Minimal, safe markdown: **bold**, *italic*, line breaks. No HTML injection.
  return <div className="md">{text.split(/\n{2,}/).map((p, i) => <p key={i}>{p.split('\n').map((line, j) => <span key={j}>{j > 0 && <br />}{inline(line)}</span>)}</p>)}</div>;
}
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g).map((t, i) => t.startsWith('**') ? <b key={i}>{t.slice(2, -2)}</b> : (t.startsWith('*') || t.startsWith('_')) && t.length > 2 ? <i key={i}>{t.slice(1, -1)}</i> : t);
}
