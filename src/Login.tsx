import { useState } from 'react';
import { sfx } from './lib/sound';
import { Delete, ShieldCheck } from 'lucide-react';
import { useStore } from './store';
import { repo } from './data/repo';
import { Avatar } from './components/ui';

export function Login() {
  return (
    <div className="login-wrap">
      <div className="col" style={{ alignItems: 'center', gap: 18, width: 'min(900px, 100%)' }}>
        <div className="splash">
          <img src={`${import.meta.env.BASE_URL}home-splash.webp`} srcSet={`${import.meta.env.BASE_URL}home-splash-768.webp 768w, ${import.meta.env.BASE_URL}home-splash.webp 1280w`} sizes="(max-width: 800px) 100vw, 860px"
            alt="Quiz Galaxy — Explore. Learn. Conquer. Nova the alien waves hello in front of a glowing planet." width={1280} height={853} />
          <div className="bubble splash-bubble">Hi! I'm Nova 👽 Who's ready to explore? ✨</div>
        </div>
        {repo.mode === 'supabase' ? <EmailLogin /> : <PinLogin />}
      </div>
    </div>
  );
}

function EmailLogin() {
  const { loginEmail } = useStore();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  return (
    <form className="card glow col" style={{ width: 'min(420px, 100%)' }} onSubmit={async e => { e.preventDefault(); setBusy(true); setErr(''); try { await loginEmail(email, pw); } catch (x) { setErr((x as Error).message); } setBusy(false); }}>
      <h2>Sign in</h2>
      <p className="small muted">Private platform — accounts are created by the teacher.</p>
      <input className="input" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required />
      <input className="input" type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" required />
      {err && <div className="chip err">{err}</div>}
      <button className="btn primary lg" disabled={busy}>{busy ? 'Signing in…' : 'Launch into Quiz Galaxy 🚀'}</button>
    </form>
  );
}

function PinLogin() {
  const { db, loginLocal } = useStore();
  const [who, setWho] = useState<string | null>(null);
  const [pin, setPin] = useState(''); const [err, setErr] = useState('');
  const submit = async (p: string) => {
    try { await loginLocal(who === 'teacher' ? 'teacher' : 'student', p, who === 'teacher' ? undefined : who!); sfx.start(); }
    catch (e) { sfx.wrong(); setErr((e as Error).message.replace('PIN', 'passcode')); setPin(''); }
  };
  const press = (d: string) => { sfx.click(); setErr(''); const p = (pin + d).slice(0, 4); setPin(p); if (p.length === 4) setTimeout(() => submit(p), 120); };
  return (
    <>
      <div className="demo-banner" style={{ maxWidth: 640 }}>🧪 <span><b>Demo Mode</b> — data is saved in this browser only. Connect Supabase (see README) for permanent, secure records and real AI.<br /><span className="tiny">Demo passcodes: Aya 1111 · Dareen 2222 · Teacher 0000 — change yours any time in Profile (students) or Settings (teacher).</span></span></div>
      <div className="row wrap" style={{ justifyContent: 'center', gap: 16 }}>
        {db.students.map(s => <button key={s.id} className={`who ${who === s.id ? 'on' : ''}`} onClick={() => { setWho(s.id); setPin(''); setErr(''); }}><Avatar s={s} size="lg" /><b style={{ fontSize: 20 }}>{s.name}</b><span className="tiny muted">Student</span></button>)}
        <button className={`who ${who === 'teacher' ? 'on' : ''}`} onClick={() => { setWho('teacher'); setPin(''); setErr(''); }}><div className="avatar lg" style={{ '--c': '#334155' } as React.CSSProperties}><ShieldCheck size={40} /></div><b style={{ fontSize: 20 }}>{db.settings.teacherName}</b><span className="tiny muted">Mission Control</span></button>
      </div>
      {who && (
        <div className="card glow col fade-in" style={{ alignItems: 'center', width: 'min(340px,100%)' }}>
          <b>Enter your 4-digit passcode</b>
          <div className="pin-dots">{[0, 1, 2, 3].map(i => <i key={i} className={i < pin.length ? 'f' : ''} />)}</div>
          {err && <span className="chip err">{err}</span>}
          <div className="keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => <button key={d} onClick={() => press(d)}>{d}</button>)}
            <span /><button onClick={() => press('0')}>0</button><button onClick={() => setPin(p => p.slice(0, -1))} aria-label="Delete"><Delete /></button>
          </div>
          <input className="input" style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} aria-label="Passcode" inputMode="numeric" autoFocus value={pin} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setPin(v); if (v.length === 4) submit(v); }} />
        </div>
      )}
    </>
  );
}
