import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Avatar, Bar, Empty, Mascot, PageHead } from '../components/ui';
import { levelProgress } from '../lib/xp';
import { activityIcon, totals, weakTopics, weeklyXp } from '../lib/analytics';
import { fmtDate, todayStr, daysBetween } from '../lib/util';
import { AiStatusChip } from './shared';
import { repo } from '../data/repo';
import { makeSeed } from '../data/seed';

export function Dashboard() {
  const { db, save, saveSettings, toast } = useStore(); const nav = useNavigate();
  const recent = db.activity.slice().sort((a, b) => b.at - a.at).slice(0, 8);
  const open = db.activity.flatMap(a => (a.openAnswers ?? []).map(o => ({ a, o, q: db.questions.find(q => q.id === o.questionId) }))).sort((x, y) => y.a.at - x.a.at).slice(0, 6);
  const today = todayStr();
  const tests = db.sets.filter(s => s.kind === 'test' && s.dueDate && s.dueDate >= today);
  return (
    <div className="col" style={{ gap: 18 }}>
      <div className="card glow hero teacher-hero" style={{ gridTemplateColumns: '150px 1fr auto' }}>
        <div className="mascot-wrap"><Mascot size={140} /></div>
        <div><h1>Welcome to Mission Control, <span className="grad-text">{db.settings.teacherName}</span> 🛰️</h1><p className="muted mt-s">Guiding the explorers: {db.students.map(s => s.name).join(' & ')}.</p><div className="row wrap mt-s"><AiStatusChip />{repo.mode === 'local' && <span className="chip warn">Demo storage — connect Supabase for permanent records</span>}</div></div>
        <div className="col" style={{ gap: 8 }}>
          <Link to="/studio/creator" className="btn hot">🧪 Open Galaxy Game Lab</Link>
          <Link to="/studio/ai" className="btn primary">✨ Generate questions</Link>
          <Link to="/studio/topics" className="btn">📚 Add learning material</Link>
        </div>
      </div>
      {db.subjects.length === 0 && <div className="card row between wrap" style={{ borderColor: 'var(--cyan)' }}>
        <div><h3>🌱 Your universe is empty</h3><p className="small muted">Load the starter content (English, Mathematics, Science with topics, 33 questions and 10 ready-made games), or start from scratch in Manage Subjects.</p></div>
        <button className="btn primary" onClick={async () => { const s = makeSeed(); for (const x of s.subjects) await save('subject', x); for (const x of s.topics) await save('topic', x); for (const x of s.questions) await save('question', x); for (const x of s.sets) await save('set', x); for (const x of s.games) await save('game', x); await saveSettings({ ...s.settings, teacherName: db.settings.teacherName }); toast('Starter content loaded'); }}>Load starter content</button>
      </div>}
      <div className="grid g4">
        {[['📚', db.subjects.filter(s => !s.archived).length, 'subjects'], ['🗂️', db.topics.length, 'topics'], ['❓', db.questions.length, 'questions'], ['🎮', db.games.filter(g => !g.isTemplate).length, 'games']].map(([i, n, l]) => <div key={l as string} className="card"><div className="stat"><div className="ico">{i}</div><div><b>{n}</b><span>{l}</span></div></div></div>)}
      </div>
      <div className="grid g2">
        {db.students.map(s => { const T = totals(db, s.id); const lp = levelProgress(s.xp); const w = weakTopics(db, s.id, 2); return (
          <div key={s.id} className="card" style={{ borderColor: s.color + '88' }}>
            <div className="row"><Avatar s={s} size="lg" /><div className="grow"><h2>{s.name}</h2><div className="small muted">Level {lp.level} · {s.xp} XP · 🔥 {s.streak} · 🏅 {s.badges.length}</div><div className="mt-s"><Bar value={lp.pct} /></div></div></div>
            <div className="grid g3 mt small">
              <div className="list-item" style={{ flexDirection: 'column' }}><b>{T.acc}%</b><span className="tiny muted">accuracy</span></div>
              <div className="list-item" style={{ flexDirection: 'column' }}><b>{weeklyXp(db, s.id)}</b><span className="tiny muted">XP this week</span></div>
              <div className="list-item" style={{ flexDirection: 'column' }}><b>{T.minutes}m</b><span className="tiny muted">time spent</span></div>
            </div>
            <div className="small mt">Needs practice: {w.length ? w.map(x => <span key={x.topic.id} className="chip warn" style={{ marginRight: 4 }}>{x.topic.title}</span>) : <span className="muted">nothing flagged 🎉</span>}</div>
            <button className="btn sm mt" onClick={() => nav(`/studio/analytics?s=${s.id}`)}>View analytics →</button>
          </div>); })}
      </div>
      <div className="grid g3">
        <div className="card span2">
          <h3>🕘 Latest student activity</h3>
          {recent.length ? <div className="list">{recent.map(a => { const s = db.students.find(x => x.id === a.studentId); return <div key={a.id} className="list-item"><span>{activityIcon(a)}</span>{s && <Avatar s={s} size="sm" />}<div className="grow"><b className="small">{s?.name} · {a.title}</b><div className="tiny muted">{fmtDate(a.at)} · {a.total ? `${a.correct}/${a.total} correct` : `${a.score} pts`}</div></div><span className="chip violet">+{a.xp} XP</span></div>; })}</div> : <Empty title="No activity yet" icon="🛰️">Students' work will appear here.</Empty>}
        </div>
        <div className="col">
          <div className="card"><h3>📅 Upcoming tests</h3>{tests.length ? <div className="list">{tests.map(t => <div key={t.id} className="list-item"><span>📝</span><b className="small grow">{t.title}</b><span className="chip warn">{daysBetween(today, t.dueDate!)}d</span></div>)}</div> : <p className="small muted">None scheduled. <Link to="/studio/tests">Create one</Link></p>}</div>
          <div className="card"><h3>📨 Open answers to review</h3>{open.length ? <div className="list">{open.map(({ a, o, q }, i) => <details key={i} className="list-item" style={{ display: 'block' }}><summary className="small" style={{ cursor: 'pointer' }}><b>{db.students.find(s => s.id === a.studentId)?.name}</b> · {q?.prompt.slice(0, 50)}</summary><p className="small mt-s" style={{ whiteSpace: 'pre-wrap' }}>{o.text}</p>{q?.rubric && <p className="tiny muted mt-s">Rubric: {q.rubric}</p>}</details>)}</div> : <p className="small muted">No open-ended answers yet.</p>}</div>
        </div>
      </div>
    </div>
  );
}
export { PageHead };
