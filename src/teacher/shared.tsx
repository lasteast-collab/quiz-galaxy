import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Trash2, Pencil, Upload, Download } from 'lucide-react';
import type { Difficulty, ExerciseSet, Question, QuestionType } from '../types';
import { useStore } from '../store';
import { Field, Modal, Avatar } from '../components/ui';
import { TYPE_ICONS, TYPE_LABELS, correctText } from '../engine/grading';
import { aiStatus, generateQuestions, hasSource, type AiStatus } from '../lib/ai';
import { downloadFile, readFileText, uid } from '../lib/util';
import { importQuestions, CSV_TEMPLATE } from './importers';
import { QuestionEditor } from './QuestionEditor';

export function AiStatusChip() {
  const [s, setS] = useState<AiStatus | null>(null);
  useEffect(() => { aiStatus().then(setS); }, []);
  if (!s) return null;
  return s.mode === 'live' ? <span className="chip ok">● AI live · {s.provider} {s.model}</span> : <span className="chip warn" title={s.reason}>🧪 Demo mode (rule-based, no AI model)</span>;
}

export const qLabel = (q: Question) => q.prompt || q.text?.replace(/\[\[(.+?)\]\]/g, '___') || '(untitled)';

/** AI / demo question generation with review before saving. */
export function GeneratorPanel({ subjectId, topicId, onSaved, compact }: { subjectId: string; topicId: string; onSaved?: (qs: Question[]) => void; compact?: boolean }) {
  const { db, save, toast } = useStore();
  const [count, setCount] = useState(6);
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [types, setTypes] = useState<QuestionType[]>(['mcq', 'truefalse', 'fill', 'short']);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Question[]>([]);
  const [note, setNote] = useState<string>('');
  const [edit, setEdit] = useState<Question | null>(null);
  const source = hasSource(db, [topicId]);
  const run = async () => {
    setBusy(true); setNote('');
    try { const r = await generateQuestions(db, { subjectId, topicId, count, types, difficulty: diff }); setDraft(r.questions); setNote(r.note ?? ''); if (!r.questions.length) toast('Nothing could be generated — add more vocabulary/notes to the topic.', 'err'); }
    catch (e) { toast((e as Error).message, 'err'); }
    setBusy(false);
  };
  const saveAll = async () => { for (const q of draft) await save('question', q); toast(`${draft.length} questions added to the bank`); onSaved?.(draft); setDraft([]); };
  return (
    <div className="col">
      {!source && <div className="demo-banner">📚 This topic has no study material yet. Add an explanation, notes, vocabulary or upload a file in <b>Manage Topics</b> — the generator only uses your materials.</div>}
      <div className={`grid ${compact ? 'g3' : 'g4'}`}>
        <Field label={`How many: ${count}`}><input type="range" min={1} max={20} value={count} onChange={e => setCount(+e.target.value)} /></Field>
        <Field label="Difficulty"><select className="input" value={diff} onChange={e => setDiff(e.target.value as Difficulty)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
        <div className="row end" style={{ alignItems: 'flex-end', gridColumn: compact ? undefined : 'span 2' }}><button className="btn hot" disabled={busy || !topicId || !types.length} onClick={run}><Sparkles size={16} /> {busy ? 'Generating…' : 'Generate questions'}</button></div>
      </div>
      <Field label="Question types"><div className="row wrap" style={{ gap: 6 }}>{(['mcq', 'truefalse', 'fill', 'short', 'matching', 'word_order', 'sentence_order', 'math', 'dragdrop', 'reading'] as QuestionType[]).map(t => <button key={t} className={`chip chip-btn ${types.includes(t) ? 'on' : ''}`} onClick={() => setTypes(x => x.includes(t) ? x.filter(y => y !== t) : [...x, t])}>{TYPE_ICONS[t]} {TYPE_LABELS[t]}</button>)}</div></Field>
      {note && <div className="demo-banner">🧪 {note}</div>}
      {draft.length > 0 && <div className="card" style={{ background: 'rgba(0,0,0,.2)' }}>
        <div className="row between mb"><b>Review {draft.length} generated questions</b><div className="row"><button className="btn sm ghost" onClick={() => setDraft([])}>Discard</button><button className="btn sm primary" onClick={saveAll}>Save all to bank</button></div></div>
        <div className="list">{draft.map(q => <div key={q.id} className="list-item"><span>{TYPE_ICONS[q.type]}</span><div className="grow"><b className="small">{qLabel(q)}</b><div className="tiny muted">✔ {correctText(q)}</div></div><span className="chip tiny">{q.source === 'ai' ? 'AI' : 'demo'}</span><button className="btn icon ghost" onClick={() => setEdit(q)} aria-label="Edit"><Pencil size={15} /></button><button className="btn icon ghost" onClick={() => setDraft(d => d.filter(x => x.id !== q.id))} aria-label="Remove"><Trash2 size={15} /></button></div>)}</div>
      </div>}
      {edit && <QuestionEditor initial={edit} onClose={() => setEdit(null)} onSaved={q => { setDraft(d => d.filter(x => x.id !== q.id)); onSaved?.([q]); }} />}
    </div>
  );
}

/** Import questions from CSV/JSON into a topic. */
export function ImportPanel({ subjectId, topicId, onSaved }: { subjectId: string; topicId: string; onSaved?: (qs: Question[]) => void }) {
  const { save, toast } = useStore();
  const [res, setRes] = useState<{ ok: Question[]; errors: string[] } | null>(null);
  return (
    <div className="col">
      <p className="small muted">Upload a <b>.csv</b> (Excel → Save as CSV) or <b>.json</b> file. Questions go into the selected topic.</p>
      <div className="row wrap">
        <label className="btn primary"><Upload size={16} /> Choose file<input type="file" accept=".csv,.json,.txt" hidden disabled={!topicId} onChange={async e => { const f = e.target.files?.[0]; if (!f) return; setRes(importQuestions(await readFileText(f), f.name, subjectId, topicId)); e.target.value = ''; }} /></label>
        <button className="btn ghost" onClick={() => downloadFile('question-template.csv', CSV_TEMPLATE, 'text/csv')}><Download size={16} /> CSV template</button>
      </div>
      {res && <div className="card" style={{ background: 'rgba(0,0,0,.2)' }}>
        <b>{res.ok.length} questions ready</b>{res.errors.length > 0 && <span className="chip err" style={{ marginLeft: 8 }}>{res.errors.length} skipped</span>}
        {res.errors.length > 0 && <ul className="tiny muted">{res.errors.slice(0, 8).map((e, i) => <li key={i}>{e}</li>)}</ul>}
        <div className="list mt-s" style={{ maxHeight: 220, overflow: 'auto' }}>{res.ok.map(q => <div key={q.id} className="list-item small">{TYPE_ICONS[q.type]} {qLabel(q)}</div>)}</div>
        <button className="btn primary mt" disabled={!res.ok.length} onClick={async () => { for (const q of res.ok) await save('question', q); toast(`Imported ${res.ok.length} questions`); onSaved?.(res.ok); setRes(null); }}>Import {res.ok.length} questions</button>
      </div>}
    </div>
  );
}

/** Checkbox picker over the question bank. */
export function QuestionPicker({ subjectId, topicIds, selected, onChange }: { subjectId?: string; topicIds?: string[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const { db } = useStore();
  const [type, setType] = useState(''); const [diff, setDiff] = useState(''); const [text, setText] = useState('');
  const pool = useMemo(() => db.questions.filter(q => (!subjectId || q.subjectId === subjectId) && (!topicIds?.length || topicIds.includes(q.topicId)) && (!type || q.type === type) && (!diff || q.difficulty === diff) && (!text || qLabel(q).toLowerCase().includes(text.toLowerCase()))), [db.questions, subjectId, topicIds, type, diff, text]);
  const all = pool.every(q => selected.includes(q.id));
  return (
    <div className="col">
      <div className="row wrap">
        <input className="input grow" style={{ minWidth: 160 }} placeholder="Search…" value={text} onChange={e => setText(e.target.value)} />
        <select className="input" style={{ width: 'auto' }} value={type} onChange={e => setType(e.target.value)}><option value="">All types</option>{Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input" style={{ width: 'auto' }} value={diff} onChange={e => setDiff(e.target.value)}><option value="">All levels</option><option>easy</option><option>medium</option><option>hard</option></select>
        <button className="btn sm" onClick={() => onChange(all ? selected.filter(id => !pool.some(q => q.id === id)) : [...new Set([...selected, ...pool.map(q => q.id)])])}>{all ? 'Clear' : 'Select'} all ({pool.length})</button>
      </div>
      <div className="list" style={{ maxHeight: 340, overflow: 'auto' }}>
        {pool.map(q => <label key={q.id} className="list-item clickable"><input type="checkbox" className="check" style={{ width: 18, height: 18 }} checked={selected.includes(q.id)} onChange={e => onChange(e.target.checked ? [...selected, q.id] : selected.filter(x => x !== q.id))} /><span>{TYPE_ICONS[q.type]}</span><div className="grow"><span className="small">{qLabel(q)}</span><div className="tiny dim">{db.topics.find(t => t.id === q.topicId)?.title} · {q.difficulty}</div></div></label>)}
        {!pool.length && <p className="small muted">No questions match. Create some in the Exercise Builder or with the AI Question Generator.</p>}
      </div>
      <span className="small muted">{selected.length} selected</span>
    </div>
  );
}

export function AssignPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { db } = useStore();
  return <div className="row wrap">{db.students.map(s => <button key={s.id} type="button" className={`btn ${value.includes(s.id) ? 'primary' : ''}`} onClick={() => onChange(value.includes(s.id) ? value.filter(x => x !== s.id) : [...value, s.id])}><Avatar s={s} size="sm" /> {s.name}</button>)}<button type="button" className="btn ghost sm" onClick={() => onChange(db.students.map(s => s.id))}>Both</button></div>;
}

export function SetEditor({ initial, kind, onClose }: { initial?: ExerciseSet; kind: 'exercise' | 'test'; onClose: () => void }) {
  const { db, save, toast } = useStore();
  const [s, setS] = useState<ExerciseSet>(initial ?? { id: uid('set'), title: '', subjectId: db.subjects[0]?.id ?? '', questionIds: [], kind, timePerQuestion: kind === 'test' ? 60 : 0, totalTime: 0, assignedTo: db.students.map(x => x.id), showHints: kind === 'exercise', createdAt: Date.now() });
  const set = (p: Partial<ExerciseSet>) => setS(x => ({ ...x, ...p }));
  return (
    <Modal wide title={initial ? `Edit ${kind}` : kind === 'test' ? 'New practice test' : 'New exercise set'} onClose={onClose}
      footer={<button className="btn primary" disabled={!s.title.trim() || !s.questionIds.length} onClick={async () => { await save('set', s); toast('Saved'); onClose(); }}>Save</button>}>
      <div className="col">
        <div className="grid g3">
          <Field label="Title"><input className="input" value={s.title} onChange={e => set({ title: e.target.value })} placeholder={kind === 'test' ? 'Unit 3 Practice Test' : 'Fractions warm-up'} /></Field>
          <Field label="Subject"><select className="input" value={s.subjectId} onChange={e => set({ subjectId: e.target.value, topicId: undefined, questionIds: [] })}>{db.subjects.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <Field label="Topic (optional)"><select className="input" value={s.topicId ?? ''} onChange={e => set({ topicId: e.target.value || undefined })}><option value="">All topics</option>{db.topics.filter(t => t.subjectId === s.subjectId).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
          <Field label="Seconds per question (0 = no timer)"><input className="input" type="number" min={0} value={s.timePerQuestion ?? 0} onChange={e => set({ timePerQuestion: +e.target.value })} /></Field>
          {kind === 'test' && <Field label="Total time in minutes (0 = none)"><input className="input" type="number" min={0} value={s.totalTime ?? 0} onChange={e => set({ totalTime: +e.target.value })} /></Field>}
          {kind === 'test' && <Field label="Test date (shows a countdown)"><input className="input" type="date" value={s.dueDate ?? ''} onChange={e => set({ dueDate: e.target.value || undefined })} /></Field>}
        </div>
        <div className="row wrap between"><Field label="Assign to"><AssignPicker value={s.assignedTo} onChange={v => set({ assignedTo: v })} /></Field><label className="check"><input type="checkbox" checked={s.showHints} onChange={e => set({ showHints: e.target.checked })} /> Allow hints</label></div>
        <Field label="Questions"><QuestionPicker subjectId={s.subjectId} topicIds={s.topicId ? [s.topicId] : undefined} selected={s.questionIds} onChange={ids => set({ questionIds: ids })} /></Field>
      </div>
    </Modal>
  );
}
