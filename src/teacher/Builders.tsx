import { askConfirm } from '../components/confirm';
import { useMemo, useState } from 'react';
import { Plus, Pencil, Copy, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import { Avatar, Empty, Field, PageHead } from '../components/ui';
import { TYPE_ICONS, TYPE_LABELS, correctText } from '../engine/grading';
import { QuestionEditor, blankQuestion } from './QuestionEditor';
import { GeneratorPanel, ImportPanel, SetEditor, AiStatusChip, qLabel } from './shared';
import { uid, fmtDate } from '../lib/util';
import type { ExerciseSet, Question, QuestionType } from '../types';
import { bestPct } from '../lib/analytics';

function SubjectTopicSelect({ sid, tid, setSid, setTid, allowAll }: { sid: string; tid: string; setSid: (s: string) => void; setTid: (t: string) => void; allowAll?: boolean }) {
  const { db } = useStore();
  return <>
    <Field label="Subject"><select className="input" value={sid} onChange={e => { setSid(e.target.value); setTid(allowAll ? '' : db.topics.find(t => t.subjectId === e.target.value)?.id ?? ''); }}>{allowAll && <option value="">All subjects</option>}{db.subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</select></Field>
    <Field label="Topic"><select className="input" value={tid} onChange={e => setTid(e.target.value)}>{allowAll && <option value="">All topics</option>}{db.topics.filter(t => !sid || t.subjectId === sid).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
  </>;
}

export function ExerciseBuilder() {
  const { db, save, remove, toast } = useStore();
  const [tab, setTab] = useState<'bank' | 'sets' | 'import'>('bank');
  const [sid, setSid] = useState(''); const [tid, setTid] = useState(''); const [type, setType] = useState('');
  const [edit, setEdit] = useState<Question | null>(null);
  const [newType, setNewType] = useState<QuestionType>('mcq');
  const [setEdit_, setSetEdit] = useState<ExerciseSet | 'new' | null>(null);
  const qs = useMemo(() => db.questions.filter(q => (!sid || q.subjectId === sid) && (!tid || q.topicId === tid) && (!type || q.type === type)).sort((a, b) => b.createdAt - a.createdAt), [db.questions, sid, tid, type]);
  const sets = db.sets.filter(s => s.kind === 'exercise');
  const fallbackSid = sid || db.subjects[0]?.id || ''; const fallbackTid = tid || db.topics.find(t => t.subjectId === fallbackSid)?.id || '';
  return (
    <div>
      <PageHead title="Exercise Builder" sub="All 12 question types · build reusable exercise sets.">
        {tab === 'bank' && <><select className="input" style={{ width: 'auto' }} value={newType} onChange={e => setNewType(e.target.value as QuestionType)}>{(Object.keys(TYPE_LABELS) as QuestionType[]).map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {TYPE_LABELS[t]}</option>)}</select><button className="btn primary" disabled={!fallbackTid} onClick={() => setEdit(blankQuestion(fallbackSid, fallbackTid, newType))}><Plus size={16} /> New question</button></>}
        {tab === 'sets' && <button className="btn primary" onClick={() => setSetEdit('new')}><Plus size={16} /> New exercise set</button>}
      </PageHead>
      <div className="tabs">{(['bank', 'sets', 'import'] as const).map(k => <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{{ bank: `❓ Question bank (${db.questions.length})`, sets: `📋 Exercise sets (${sets.length})`, import: '📥 Import from file' }[k]}</button>)}</div>
      {tab === 'bank' && <>
        <div className="grid g4 mb"><SubjectTopicSelect sid={sid} tid={tid} setSid={setSid} setTid={setTid} allowAll /><Field label="Type"><select className="input" value={type} onChange={e => setType(e.target.value)}><option value="">All types</option>{Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field><div className="row" style={{ alignItems: 'flex-end' }}><span className="small muted">{qs.length} questions</span></div></div>
        {qs.length ? <div className="card table-wrap" style={{ padding: 6 }}><table className="table"><thead><tr><th>Type</th><th>Question</th><th className="hide-sm">Answer</th><th className="hide-sm">Topic</th><th>Level</th><th className="hide-sm">Source</th><th /></tr></thead><tbody>
          {qs.map(q => <tr key={q.id}><td title={TYPE_LABELS[q.type]}>{TYPE_ICONS[q.type]}</td><td style={{ maxWidth: 340 }}><span className="clamp3">{qLabel(q)}</span></td><td className="small muted hide-sm" style={{ maxWidth: 220 }}>{correctText(q).slice(0, 70)}</td><td className="small hide-sm">{db.topics.find(t => t.id === q.topicId)?.title}</td><td><span className="chip tiny">{q.difficulty}</span></td><td className="tiny muted hide-sm">{q.source ?? 'manual'}</td>
            <td><div className="row" style={{ gap: 4 }}><button className="btn icon sm ghost" onClick={() => setEdit(q)} aria-label="Edit"><Pencil size={14} /></button><button className="btn icon sm ghost" onClick={async () => { await save('question', { ...structuredClone(q), id: uid('q'), createdAt: Date.now() }); toast('Duplicated'); }} aria-label="Duplicate"><Copy size={14} /></button><button className="btn icon sm ghost" onClick={async () => { if (await askConfirm('Delete this question?')) { await remove('question', q.id); for (const s of db.sets.filter(s => s.questionIds.includes(q.id))) await save('set', { ...s, questionIds: s.questionIds.filter(x => x !== q.id) }); } }} aria-label="Delete"><Trash2 size={14} /></button></div></td></tr>)}
        </tbody></table></div> : <Empty icon="❓" title="No questions match" />}
      </>}
      {tab === 'sets' && <SetList sets={sets} onEdit={setSetEdit} />}
      {tab === 'import' && <div className="card"><div className="grid g2 mb"><SubjectTopicSelect sid={fallbackSid} tid={fallbackTid} setSid={setSid} setTid={setTid} /></div><ImportPanel subjectId={fallbackSid} topicId={fallbackTid} onSaved={() => setTab('bank')} /></div>}
      {edit && <QuestionEditor initial={edit} onClose={() => setEdit(null)} />}
      {setEdit_ && <SetEditor kind="exercise" initial={setEdit_ === 'new' ? undefined : setEdit_} onClose={() => setSetEdit(null)} />}
    </div>
  );
}

function SetList({ sets, onEdit }: { sets: ExerciseSet[]; onEdit: (s: ExerciseSet) => void }) {
  const { db, save, remove, toast } = useStore();
  if (!sets.length) return <Empty icon="📋" title="Nothing here yet" />;
  return <div className="grid auto">{sets.map(s => (
    <div key={s.id} className="card">
      <div className="row between"><span style={{ fontSize: 26 }}>{s.kind === 'test' ? '📝' : '✏️'}</span>{s.dueDate && <span className="chip warn">📅 {s.dueDate}</span>}</div>
      <h3 className="mt-s">{s.title}</h3>
      <div className="small muted">{db.subjects.find(x => x.id === s.subjectId)?.name} · {s.questionIds.length} questions{s.timePerQuestion ? ` · ${s.timePerQuestion}s/q` : ''}{s.totalTime ? ` · ${s.totalTime} min` : ''}</div>
      <div className="row wrap mt-s" style={{ gap: 6 }}>{db.students.map(st => { const b = bestPct(db, st.id, s.id); return <span key={st.id} className={`chip ${s.assignedTo.includes(st.id) ? '' : 'dim'}`} style={{ opacity: s.assignedTo.includes(st.id) ? 1 : .4 }}><Avatar s={st} size="sm" /> {b !== null ? `${b}%` : s.assignedTo.includes(st.id) ? 'not done' : 'not assigned'}</span>; })}</div>
      <div className="row mt" style={{ gap: 6 }}><button className="btn sm" onClick={() => onEdit(s)}><Pencil size={14} /> Edit</button><button className="btn sm icon" title="Duplicate" onClick={async () => { await save('set', { ...s, id: uid('set'), title: s.title + ' (copy)', createdAt: Date.now() }); toast('Duplicated'); }}><Copy size={14} /></button><button className="btn sm icon danger" onClick={async () => (await askConfirm(`Delete "${s.title}"?`)) && remove('set', s.id)}><Trash2 size={14} /></button><span className="tiny dim" style={{ marginLeft: 'auto' }}>{fmtDate(s.createdAt)}</span></div>
    </div>))}</div>;
}

export function TestBuilder() {
  const { db } = useStore();
  const [edit, setEdit] = useState<ExerciseSet | 'new' | null>(null);
  return (
    <div>
      <PageHead title="Test Builder" sub="Practice tests with timers and a test date — students see a countdown on their dashboard."><button className="btn primary" onClick={() => setEdit('new')}><Plus size={16} /> New practice test</button></PageHead>
      <SetList sets={db.sets.filter(s => s.kind === 'test')} onEdit={setEdit} />
      {edit && <SetEditor kind="test" initial={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

export function AiGenerator() {
  const { db, save, toast } = useStore();
  const [sid, setSid] = useState(db.subjects[0]?.id ?? ''); const [tid, setTid] = useState(db.topics.find(t => t.subjectId === sid)?.id ?? '');
  const [last, setLast] = useState<Question[]>([]);
  return (
    <div>
      <PageHead title="AI Question Generator" sub="Generates questions only from the materials you added to a topic. Review everything before it reaches students."><AiStatusChip /></PageHead>
      <div className="card glow">
        <div className="grid g2 mb"><SubjectTopicSelect sid={sid} tid={tid} setSid={setSid} setTid={setTid} /></div>
        {tid ? <GeneratorPanel subjectId={sid} topicId={tid} onSaved={qs => setLast(l => [...l, ...qs])} /> : <Empty title="Add a topic to this subject first" />}
      </div>
      {last.length > 0 && <div className="card mt row between wrap"><span>✅ {last.length} new questions saved to the bank.</span><button className="btn primary" onClick={async () => { await save('set', { id: uid('set'), title: `${db.topics.find(t => t.id === tid)?.title} – generated practice`, subjectId: sid, topicId: tid, questionIds: last.map(q => q.id), kind: 'exercise', timePerQuestion: 0, assignedTo: db.students.map(s => s.id), showHints: true, createdAt: Date.now() }); toast('Exercise set created & assigned to both students'); setLast([]); }}>Turn them into an exercise set</button></div>}
    </div>
  );
}
