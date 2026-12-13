import { askConfirm } from '../components/confirm';
import { useState } from 'react';
import { RotateCcw, Award } from 'lucide-react';
import { useStore } from '../store';
import { repo } from '../data/repo';
import { Avatar, AvatarPicker, COLORS, Field, Modal, PageHead } from '../components/ui';
import { BADGES, levelProgress } from '../lib/xp';
import type { Student } from '../types';

export function StudentsPage() {
  const { db, saveStudent, resetStudent, adjustXp, toast } = useStore();
  const [edit, setEdit] = useState<Student | null>(null);
  const [xpFor, setXpFor] = useState<Student | null>(null);
  const [delta, setDelta] = useState(50); const [reason, setReason] = useState('Great effort in class! 🌟');
  return (
    <div>
      <PageHead title="Manage Students" sub="Exactly two private student accounts. No public registration." />
      {repo.mode === 'supabase' && <div className="demo-banner mb">🔐 Sign-in emails and passwords are managed in Supabase → Authentication (see README). Here you edit each student's profile, XP and rewards.</div>}
      <div className="grid g2">
        {db.students.map(s => { const lp = levelProgress(s.xp); return (
          <div key={s.id} className="card glow">
            <div className="row stu-card-row"><Avatar s={s} size="xl" /><div className="grow"><h2>{s.name}</h2><p className="small muted">{s.bio || 'No bio yet'}</p><div className="row wrap mt-s"><span className="chip violet">Level {lp.level}</span><span className="chip">{s.xp} XP</span><span className="chip">🔥 {s.streak}</span>{repo.mode === 'local' && <span className="chip">🔑 Passcode {s.pin}</span>}{repo.mode === 'netlify' && <span className="chip">🔑 Passcode set</span>}</div></div></div>
            <div className="mt"><b className="small">Badges</b><div className="row wrap mt-s" style={{ gap: 6 }}>{BADGES.map(b => { const has = s.badges.some(x => x.id === b.id); return <button key={b.id} title={`${b.name}: ${b.desc}. Click to ${has ? 'remove' : 'award'}.`} className={`chip chip-btn ${has ? 'on' : ''}`} style={{ opacity: has ? 1 : .5 }} onClick={() => { saveStudent({ ...s, badges: has ? s.badges.filter(x => x.id !== b.id) : [...s.badges, { id: b.id, at: Date.now() }] }); toast(has ? `Removed ${b.name}` : `Awarded ${b.icon} ${b.name}`); }}>{b.icon} {b.name}</button>; })}</div></div>
            <div className="row wrap mt">
              <button className="btn" onClick={() => setEdit(s)}>✏️ Edit profile</button>
              <button className="btn" onClick={() => setXpFor(s)}><Award size={16} /> Adjust XP</button>
              <button className="btn danger" onClick={async () => { if (await askConfirm(`Reset ALL progress for ${s.name}? This deletes their activity history, XP, streak and badges. This cannot be undone.`)) { await resetStudent(s.id); toast(`${s.name}'s progress was reset`); } }}><RotateCcw size={16} /> Reset progress</button>
            </div>
          </div>); })}
      </div>
      {edit && <Modal title={`Edit ${edit.name}`} onClose={() => setEdit(null)} footer={<button className="btn primary" disabled={!edit.name.trim() || (repo.mode === 'local' && !/^\d{4}$/.test(edit.pin)) || (repo.mode === 'netlify' && edit.pin !== '' && !/^\d{4}$/.test(edit.pin))} onClick={async () => { await saveStudent(edit); toast('Saved'); setEdit(null); }}>Save</button>}>
        <div className="col">
          <div className="grid g2"><Field label="Name"><input className="input" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></Field>{repo.mode !== 'supabase' && <Field label={repo.mode === 'netlify' ? 'New passcode (4 digits) — leave empty to keep the current one' : 'Passcode (4 digits) — set a new one if forgotten'}><input className="input" inputMode="numeric" maxLength={4} value={edit.pin} onChange={e => setEdit({ ...edit, pin: e.target.value.replace(/\D/g, '') })} /></Field>}</div>
          <div className="field"><span>Avatar</span><AvatarPicker value={edit.avatar} onChange={a => setEdit({ ...edit, avatar: a })} /></div>
          <Field label="Colour"><div className="row wrap">{COLORS.map(c => <button key={c} aria-label={c} onClick={() => setEdit({ ...edit, color: c })} style={{ width: 30, height: 30, borderRadius: '50%', background: c, border: edit.color === c ? '3px solid #fff' : 0 }} />)}</div></Field>
          <Field label="Bio"><input className="input" value={edit.bio ?? ''} onChange={e => setEdit({ ...edit, bio: e.target.value })} /></Field>
        </div>
      </Modal>}
      {xpFor && <Modal title={`Adjust XP for ${xpFor.name}`} onClose={() => setXpFor(null)} footer={<button className="btn primary" disabled={!delta} onClick={async () => { await adjustXp(xpFor.id, delta, reason); toast(`${delta > 0 ? '+' : ''}${delta} XP for ${xpFor.name}`); setXpFor(null); }}>Apply</button>}>
        <div className="col"><div className="row wrap">{[-50, -10, 10, 25, 50, 100].map(v => <button key={v} className={`btn sm ${delta === v ? 'primary' : ''}`} onClick={() => setDelta(v)}>{v > 0 ? '+' : ''}{v}</button>)}</div>
          <Field label="Amount"><input className="input" type="number" value={delta} onChange={e => setDelta(+e.target.value)} /></Field>
          <Field label="Reason (the student sees this in their history)"><input className="input" value={reason} onChange={e => setReason(e.target.value)} /></Field></div>
      </Modal>}
    </div>
  );
}
