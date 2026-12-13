import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { useStore } from '../store';
import { Empty, Field, PageHead } from '../components/ui';
import { PracticeRunner, type RunConfig } from '../engine/PracticeRunner';
import { bestPct, mistakes, weakTopics } from '../lib/analytics';
import { daysBetween, shuffle, todayStr } from '../lib/util';
import type { Difficulty, Question } from '../types';

export function PracticePage() {
  const { db, me } = useStore(); const nav = useNavigate();
  const [subj, setSubj] = useState(''); const [topic, setTopic] = useState(''); const [diff, setDiff] = useState<Difficulty | ''>(''); const [n, setN] = useState(8);
  const sets = db.sets.filter(s => s.assignedTo.includes(me!.id)).sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'test' ? -1 : 1));
  const subjects = db.subjects.filter(s => !s.archived);
  const pool = db.questions.filter(q => (!subj || q.subjectId === subj) && (!topic || q.topicId === topic) && (!diff || q.difficulty === diff) && subjects.some(s => s.id === q.subjectId));
  const wrong = mistakes(db, me!.id);
  const weak = weakTopics(db, me!.id, 3);
  const go = (title: string, qs: Question[], subjectId?: string) => nav('/u/run/custom', { state: { title, questionIds: qs.map(q => q.id), subjectId } });
  const today = todayStr();
  return (
    <div className="col" style={{ gap: 18 }}>
      <PageHead title="Practice" sub="Exercises from your teacher, quick drills and smart review." />
      <div className="grid g3">
        <button className="tile t-blue" onClick={() => { const qs = shuffle(db.questions.filter(q => weak.some(w => w.topic.id === q.topicId))).slice(0, 10); qs.length && go('Weak spots workout', qs); }} disabled={!weak.length}><span className="t-ico">🎯</span><b>Weak spots</b><span>{weak.length ? weak.map(w => w.topic.title).join(', ') : 'No weak spots yet!'}</span></button>
        <button className="tile t-pink" onClick={() => wrong.length && go('Fix my mistakes', shuffle(wrong).slice(0, 10))} disabled={!wrong.length}><span className="t-ico">🔁</span><b>Fix my mistakes</b><span>{wrong.length} question{wrong.length === 1 ? '' : 's'} to retry</span></button>
        <button className="tile t-green" onClick={() => { const qs = shuffle(db.questions.filter(q => q.type !== 'open' && subjects.some(s => s.id === q.subjectId))).slice(0, 5); qs.length && go('Lightning round', qs); }}><span className="t-ico">⚡</span><b>Lightning round</b><span>5 random questions</span></button>
      </div>
      <div className="grid g2">
        <div className="card">
          <h3>📋 Assigned by your teacher</h3>
          {sets.length ? <div className="list">{sets.map(s => { const b = bestPct(db, me!.id, s.id); const d = s.dueDate ? daysBetween(today, s.dueDate) : null; return (
            <div key={s.id} className="list-item clickable" onClick={() => nav(`/u/run/${s.id}`)}>
              <span style={{ fontSize: 22 }}>{s.kind === 'test' ? '📝' : '✏️'}</span>
              <div className="grow"><b>{s.title}</b><div className="tiny muted">{db.subjects.find(x => x.id === s.subjectId)?.name} · {s.questionIds.length} questions{s.timePerQuestion ? ` · ${s.timePerQuestion}s each` : ''}{s.totalTime ? ` · ${s.totalTime} min` : ''}</div></div>
              {d !== null && d >= 0 && <span className="chip warn">{d === 0 ? 'Today' : `in ${d}d`}</span>}
              {b !== null ? <span className={`chip ${b >= 80 ? 'ok' : ''}`}>Best {b}%</span> : <span className="chip cyan">New</span>}
            </div>); })}</div> : <Empty icon="📭" title="Nothing assigned right now" />}
        </div>
        <div className="card">
          <h3>🛠️ Build your own practice</h3>
          <div className="grid g2">
            <Field label="Subject"><select className="input" value={subj} onChange={e => { setSubj(e.target.value); setTopic(''); }}><option value="">All subjects</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</select></Field>
            <Field label="Topic"><select className="input" value={topic} onChange={e => setTopic(e.target.value)}><option value="">All topics</option>{db.topics.filter(t => !subj || t.subjectId === subj).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
            <Field label="Difficulty"><select className="input" value={diff} onChange={e => setDiff(e.target.value as Difficulty)}><option value="">Mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
            <Field label={`Questions: ${n}`}><input type="range" min={3} max={20} value={n} onChange={e => setN(+e.target.value)} /></Field>
          </div>
          <div className="row between mt"><span className="small muted">{pool.length} questions available</span><button className="btn primary" disabled={!pool.length} onClick={() => go('Custom practice', shuffle(pool).slice(0, n), subj || undefined)}><Play size={16} /> Start</button></div>
        </div>
      </div>
    </div>
  );
}

export function RunSet() {
  const { id } = useParams(); const { db } = useStore(); const nav = useNavigate(); const loc = useLocation();
  // Freeze the question list once, so saving results (which updates the store) never reshuffles mid-run.
  const cfg = useMemo<RunConfig | null>(() => {
    const pick = (ids: string[]) => ids.map(x => db.questions.find(q => q.id === x)).filter(Boolean) as Question[];
    if (id === 'custom') {
      const st = loc.state as { title: string; questionIds: string[]; subjectId?: string } | null;
      return st ? { title: st.title, questions: pick(st.questionIds), kind: 'exercise', subjectId: st.subjectId, showHints: true } : null;
    }
    const set = db.sets.find(s => s.id === id); if (!set) return null;
    const qs = pick(set.questionIds);
    return { title: set.title, questions: set.kind === 'test' ? qs : shuffle(qs), refId: set.id, kind: set.kind, subjectId: set.subjectId, timePerQuestion: set.timePerQuestion, totalMinutes: set.totalTime, showHints: set.showHints };
  }, [id, loc.key]);
  if (!cfg) return <Empty title="Nothing to practise here"><button className="btn mt" onClick={() => nav('/u/practice')}>Back to Practice</button></Empty>;
  return <PracticeRunner key={`${id}-${loc.key}`} cfg={cfg} onExit={() => nav(-1)} />;
}
