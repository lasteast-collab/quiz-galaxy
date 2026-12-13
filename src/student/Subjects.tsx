import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, Play } from 'lucide-react';
import { useStore } from '../store';
import { Bar, Empty, Md, PageHead } from '../components/ui';
import { subjectMastery, topicMastery, bestPct } from '../lib/analytics';
import { tmeta } from '../games/meta';
import { shuffle } from '../lib/util';
import type { Subject } from '../types';

export const coverStyle = (s: Subject) => s.cover ? { backgroundImage: `linear-gradient(180deg,transparent,rgba(10,8,40,.7)),url(${s.cover})` } : { background: `radial-gradient(circle at 30% 20%, ${s.color}, ${s.color}55 45%, #120e45)` };

export function SubjectsPage() {
  const { db, me } = useStore(); const nav = useNavigate();
  const subjects = db.subjects.filter(s => !s.archived).sort((a, b) => a.order - b.order);
  return (
    <div>
      <PageHead title="My Subjects" sub="Pick a subject to study, practise and play." />
      {subjects.length ? <div className="grid auto">{subjects.map(s => { const m = subjectMastery(db, me!.id, s.id); return (
        <div key={s.id} className="card subject-card" onClick={() => nav(`/u/subjects/${s.id}`)} role="link" tabIndex={0} onKeyDown={e => e.key === 'Enter' && nav(`/u/subjects/${s.id}`)}>
          <div className="cover" style={coverStyle(s)}>{!s.cover && <span>{s.icon}</span>}</div>
          <div style={{ padding: 16 }}>
            <div className="row between"><h3 style={{ margin: 0 }}>{s.cover && s.icon} {s.name}</h3><b style={{ color: s.color }}>{m}%</b></div>
            <p className="small muted mt-s">{s.description}</p>
            <div className="mt-s"><Bar value={m} tone="violet" /></div>
            <div className="tiny dim mt-s">{db.topics.filter(t => t.subjectId === s.id).length} topics · {db.questions.filter(q => q.subjectId === s.id).length} questions · {db.games.filter(g => g.subjectId === s.id && g.published).length} games</div>
          </div>
        </div>); })}</div> : <Empty icon="📭" title="No subjects yet">Your teacher will add subjects soon.</Empty>}
    </div>
  );
}

export function SubjectPage() {
  const { id } = useParams(); const { db, me } = useStore(); const nav = useNavigate();
  const s = db.subjects.find(x => x.id === id);
  if (!s) return <Empty title="Subject not found" />;
  const topics = db.topics.filter(t => t.subjectId === s.id).sort((a, b) => a.order - b.order);
  const sets = db.sets.filter(x => x.subjectId === s.id && x.assignedTo.includes(me!.id));
  const games = db.games.filter(g => g.subjectId === s.id && g.published && !g.isTemplate && g.assignedTo.includes(me!.id));
  return (
    <div className="col" style={{ gap: 18 }}>
      <Link to="/u/subjects" className="btn ghost sm" style={{ alignSelf: 'flex-start' }}><ArrowLeft size={16} /> Subjects</Link>
      <div className="card glow" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="cover" style={{ ...coverStyle(s), height: 160, justifyContent: 'start', padding: 22, alignItems: 'end', display: 'flex' }}>
          <div style={{ fontSize: 15 }}><span style={{ fontSize: 48 }}>{s.icon}</span><h1>{s.name}</h1><p className="muted">{s.description}</p></div>
        </div>
      </div>
      <div className="grid g3">
        <div className="card span2">
          <h3>🗂️ Topics</h3>
          {topics.length ? <div className="list">{topics.map(t => { const m = topicMastery(db, me!.id, t.id); return (
            <div key={t.id} className="list-item clickable" onClick={() => nav(`/u/topic/${t.id}`)}>
              <div className="grow"><div className="tiny muted">{t.chapter}</div><b>{t.title}</b><div className="mt-s" style={{ maxWidth: 320 }}><Bar value={m} tone="cyan" /></div></div>
              <span className="chip">{m}% mastered</span>
            </div>); })}</div> : <Empty title="No topics yet" />}
        </div>
        <div className="col">
          <div className="card"><h3>📝 Exercises & tests</h3>{sets.length ? <div className="list">{sets.map(x => { const b = bestPct(db, me!.id, x.id); return <div key={x.id} className="list-item clickable" onClick={() => nav(`/u/run/${x.id}`)}><span>{x.kind === 'test' ? '📝' : '✏️'}</span><div className="grow"><b className="small">{x.title}</b><div className="tiny muted">{x.questionIds.length} questions{b !== null ? ` · best ${b}%` : ''}</div></div><Play size={16} /></div>; })}</div> : <p className="small muted">Nothing assigned yet.</p>}</div>
          <div className="card"><h3>🎮 Games</h3>{games.length ? <div className="list">{games.map(g => <div key={g.id} className="list-item clickable" onClick={() => nav(`/u/games/${g.id}`)}><span style={{ fontSize: 22 }}>{tmeta(g.template).icon}</span><b className="small grow">{g.name}</b><Play size={16} /></div>)}</div> : <p className="small muted">No games yet.</p>}</div>
        </div>
      </div>
    </div>
  );
}

export function TopicPage() {
  const { id } = useParams(); const { db, me } = useStore(); const nav = useNavigate();
  const [tab, setTab] = useState<'learn' | 'vocab' | 'materials' | 'play'>('learn');
  const [flipped, setFlipped] = useState<number[]>([]);
  const t = db.topics.find(x => x.id === id);
  if (!t) return <Empty title="Topic not found" />;
  const s = db.subjects.find(x => x.id === t.subjectId)!;
  const qs = db.questions.filter(q => q.topicId === t.id);
  const games = db.games.filter(g => g.topicIds.includes(t.id) && g.published && !g.isTemplate && g.assignedTo.includes(me!.id));
  const practise = (n = 10) => nav('/u/run/custom', { state: { title: `${t.title} practice`, questionIds: shuffle(qs).slice(0, n).map(q => q.id), subjectId: s.id } });
  return (
    <div className="col" style={{ gap: 16 }}>
      <Link to={`/u/subjects/${s.id}`} className="btn ghost sm" style={{ alignSelf: 'flex-start' }}><ArrowLeft size={16} /> {s.name}</Link>
      <PageHead title={<>{s.icon} {t.title}</>} sub={`${t.chapter ? t.chapter + ' · ' : ''}${topicMastery(db, me!.id, t.id)}% mastered`}>
        <button className="btn primary" disabled={!qs.length} onClick={() => practise()}><Play size={16} /> Practise ({Math.min(10, qs.length)})</button>
        <button className="btn" onClick={() => nav(`/u/tutor?topic=${t.id}`)}><Bot size={16} /> Ask AI Tutor</button>
      </PageHead>
      <div className="tabs">{(['learn', 'vocab', 'materials', 'play'] as const).map(k => <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{{ learn: '📖 Learn', vocab: `🔤 Vocabulary (${t.vocabulary.length})`, materials: `📎 Materials (${t.materials.length})`, play: `🎮 Games (${games.length})` }[k]}</button>)}</div>
      {tab === 'learn' && <div className="grid g2">
        <div className="card"><h3>💡 Explanation</h3>{t.explanation ? <Md text={t.explanation} /> : <p className="muted">No explanation yet.</p>}</div>
        <div className="card"><h3>🗒️ Study notes</h3>{t.notes ? <Md text={t.notes} /> : <p className="muted">No notes yet.</p>}</div>
        {t.examples.length > 0 && <div className="card"><h3>✨ Examples</h3><div className="list">{t.examples.map((e, i) => <div key={i} className="list-item">{e}</div>)}</div></div>}
        {t.images.length > 0 && <div className="card"><h3>🖼️ Images</h3><div className="grid g2">{t.images.map((src, i) => <img key={i} src={src} alt="" style={{ width: '100%', borderRadius: 14 }} />)}</div></div>}
      </div>}
      {tab === 'vocab' && (t.vocabulary.length ? <><p className="small muted">Tap a card to flip it.</p><div className="grid auto-s">{t.vocabulary.map((v, i) => (
        <button key={i} className={`mcard ${flipped.includes(i) ? 'flip' : ''}`} style={{ aspectRatio: '4/3' }} onClick={() => setFlipped(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i])}>
          <div className="inner"><div className="face front" style={{ fontSize: 20 }}>{v.term}</div><div className="face back">{v.definition}</div></div>
        </button>))}</div></> : <Empty title="No vocabulary for this topic" />)}
      {tab === 'materials' && (t.materials.length ? <div className="col">{t.materials.map(m => <details key={m.id} className="card"><summary style={{ cursor: 'pointer', fontWeight: 800 }}>📄 {m.name}</summary><div className="passage mt" style={{ maxHeight: 400, overflow: 'auto' }}>{m.text}</div></details>)}</div> : <Empty title="No uploaded materials" />)}
      {tab === 'play' && (games.length ? <div className="grid auto-s">{games.map(g => { const m = tmeta(g.template); return <button key={g.id} className="game-card" onClick={() => nav(`/u/games/${g.id}`)}><div className="gc-art" style={{ background: m.grad }}><span>{m.icon}</span></div><div className="gc-body"><b>{g.name}</b><span className="tiny muted">{m.tagline}</span></div></button>; })}</div> : <Empty icon="🎮" title="No games for this topic yet" />)}
    </div>
  );
}
