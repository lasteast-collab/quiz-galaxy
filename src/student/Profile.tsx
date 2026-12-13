import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Trophy } from 'lucide-react';
import { useStore } from '../store';
import { repo } from '../data/repo';
import { Avatar, COLORS, EMOJI_AVATARS, Field, PageHead } from '../components/ui';
import { levelProgress } from '../lib/xp';
import { totals, actsOf, activityIcon } from '../lib/analytics';
import { fmtDate } from '../lib/util';

export function ProfilePage() {
  const { me, db, saveStudent, logout, toast } = useStore();
  const st = me!;
  const [bio, setBio] = useState(st.bio ?? '');
  const [pin, setPin] = useState('');
  const T = totals(db, st.id); const lp = levelProgress(st.xp);
  const hist = actsOf(db, st.id).slice().reverse();
  return (
    <div className="col" style={{ gap: 18 }}>
      <PageHead title="Profile"><Link to="/u/achievements" className="btn"><Trophy size={16} /> Achievements</Link><button className="btn danger" onClick={logout}><LogOut size={16} /> Sign out</button></PageHead>
      <div className="grid g3">
        <div className="card glow col" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Avatar s={st} size="xl" />
          <h2>{st.name}</h2>
          <span className="chip violet">Level {lp.level} · {st.xp} XP</span>
          <div className="grid g2 mt" style={{ width: '100%' }}>
            <div className="list-item" style={{ flexDirection: 'column' }}><b>{st.streak}🔥</b><span className="tiny muted">streak</span></div>
            <div className="list-item" style={{ flexDirection: 'column' }}><b>{st.badges.length}🏅</b><span className="tiny muted">badges</span></div>
            <div className="list-item" style={{ flexDirection: 'column' }}><b>{T.games}🎮</b><span className="tiny muted">games</span></div>
            <div className="list-item" style={{ flexDirection: 'column' }}><b>{T.tests}📝</b><span className="tiny muted">tests</span></div>
          </div>
        </div>
        <div className="card span2 col">
          <h3>🎨 Customize</h3>
          <Field label="Avatar"><div className="row wrap" style={{ gap: 8 }}>{EMOJI_AVATARS.map(a => <button key={a} className={`btn icon ${st.avatar === a ? 'primary' : ''}`} style={{ fontSize: 22, width: 46, height: 46 }} onClick={() => saveStudent({ ...st, avatar: a })}>{a}</button>)}</div></Field>
          <Field label="Colour"><div className="row wrap" style={{ gap: 8 }}>{COLORS.map(c => <button key={c} aria-label={c} onClick={() => saveStudent({ ...st, color: c })} style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: st.color === c ? '3px solid white' : '2px solid transparent', boxShadow: `0 0 12px ${c}` }} />)}</div></Field>
          <Field label="About me"><div className="row"><input className="input grow" maxLength={80} placeholder="I love space and puzzles…" value={bio} onChange={e => setBio(e.target.value)} /><button className="btn" onClick={() => { saveStudent({ ...st, bio }); toast('Saved!'); }}>Save</button></div></Field>
          {repo.mode === 'local' && <Field label="Change PIN"><div className="row"><input className="input grow" inputMode="numeric" maxLength={4} placeholder="New 4-digit PIN" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))} /><button className="btn" disabled={pin.length !== 4} onClick={() => { saveStudent({ ...st, pin }); setPin(''); toast('PIN updated'); }}>Update</button></div></Field>}
        </div>
      </div>
      <div className="grid g2">
        <div className="card"><h3>🎮 Game history</h3><div className="list" style={{ maxHeight: 340, overflow: 'auto' }}>{hist.filter(a => a.kind === 'game' || a.kind === 'battle').map(a => <div key={a.id} className="list-item"><span>{activityIcon(a)}</span><div className="grow"><b className="small">{a.title}</b><div className="tiny muted">{fmtDate(a.at)}{a.opponentId ? ` · vs ${db.students.find(s => s.id === a.opponentId)?.name}` : ''}</div></div><span className="chip">{a.score} pts</span>{a.won && <span className="chip ok">🏆</span>}</div>)}{!hist.some(a => a.kind === 'game' || a.kind === 'battle') && <p className="small muted">No games yet.</p>}</div></div>
        <div className="card"><h3>📝 Test history</h3><div className="list" style={{ maxHeight: 340, overflow: 'auto' }}>{hist.filter(a => a.kind === 'test').map(a => <div key={a.id} className="list-item"><span>📝</span><div className="grow"><b className="small">{a.title}</b><div className="tiny muted">{fmtDate(a.at)}</div></div><span className="chip">{a.correct}/{a.total}</span></div>)}{!hist.some(a => a.kind === 'test') && <p className="small muted">No tests yet.</p>}</div></div>
      </div>
    </div>
  );
}
