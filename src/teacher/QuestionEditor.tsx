import { useState } from 'react';
import { Plus, Trash2, Eye } from 'lucide-react';
import type { Difficulty, Question, QuestionType } from '../types';
import { useStore } from '../store';
import { Field, Modal } from '../components/ui';
import { TYPE_ICONS, TYPE_LABELS, validateQuestion, blanksOf } from '../engine/grading';
import { QuestionView, Feedback } from '../engine/QuestionView';
import { readFileDataUrl, uid } from '../lib/util';

export function blankQuestion(subjectId = '', topicId = '', type: QuestionType = 'mcq'): Question {
  return { id: uid('q'), subjectId, topicId, type, prompt: '', difficulty: 'easy', options: ['', '', '', ''], correctIndex: 0, correctBool: true, text: '', pairs: [{ left: '', right: '' }, { left: '', right: '' }, { left: '', right: '' }], buckets: [{ name: '', items: [] }, { name: '', items: [] }], sequence: ['', '', ''], accepted: [''], source: 'manual', createdAt: Date.now() };
}

/** Strip editor scaffolding that doesn't belong to the chosen type. */
export function cleanQuestion(q: Question): Question {
  const base: Question = { id: q.id, subjectId: q.subjectId, topicId: q.topicId, type: q.type, prompt: q.prompt.trim(), difficulty: q.difficulty, explanation: q.explanation?.trim() || undefined, hint: q.hint?.trim() || undefined, image: q.image, source: q.source, createdAt: q.createdAt };
  switch (q.type) {
    case 'mcq': case 'image': case 'reading': {
      const opts = (q.options || []).map(o => o.trim()); const correct = opts[q.correctIndex ?? 0]; const kept = opts.filter(Boolean);
      return { ...base, options: kept, correctIndex: Math.max(0, kept.indexOf(correct)), passage: q.type === 'reading' ? q.passage : undefined, image: q.type === 'image' ? q.image : q.image };
    }
    case 'truefalse': return { ...base, correctBool: q.correctBool };
    case 'fill': return { ...base, text: q.text };
    case 'matching': return { ...base, pairs: (q.pairs || []).filter(p => p.left.trim() && p.right.trim()).map(p => ({ left: p.left.trim(), right: p.right.trim() })) };
    case 'dragdrop': return { ...base, buckets: (q.buckets || []).filter(b => b.name.trim()).map(b => ({ name: b.name.trim(), items: b.items.map(i => i.trim()).filter(Boolean) })) };
    case 'sentence_order': case 'word_order': return { ...base, sequence: (q.sequence || []).map(s => s.trim()).filter(Boolean) };
    case 'short': return { ...base, accepted: (q.accepted || []).map(s => s.trim()).filter(Boolean) };
    case 'math': return { ...base, numeric: q.numeric, tolerance: q.tolerance ?? 0, unit: q.unit };
    case 'open': return { ...base, rubric: q.rubric };
  }
}

export function QuestionEditor({ initial, onClose, onSaved, lockTopic }: { initial: Question; onClose: () => void; onSaved?: (q: Question) => void; lockTopic?: boolean }) {
  const { db, save, toast } = useStore();
  const [q, setQ] = useState<Question>(() => ({ ...blankQuestion(initial.subjectId, initial.topicId, initial.type), ...initial }));
  const [preview, setPreview] = useState(false);
  const [pv, setPv] = useState<boolean | null | undefined>(undefined);
  const [split, setSplit] = useState('');
  const set = (p: Partial<Question>) => setQ(x => ({ ...x, ...p }));
  const err = validateQuestion(cleanQuestion(q));
  const topics = db.topics.filter(t => t.subjectId === q.subjectId);
  const submit = async () => { if (err) return toast(err, 'err'); const c = cleanQuestion(q); await save('question', c); toast('Question saved'); onSaved?.(c); onClose(); };

  const list = (arr: string[], key: 'options' | 'sequence' | 'accepted', label: string, mark?: boolean) => (
    <Field label={label}><div className="col" style={{ gap: 8 }}>
      {arr.map((o, i) => <div key={i} className="row">
        {mark && <input type="radio" name="correct" checked={q.correctIndex === i} onChange={() => set({ correctIndex: i })} aria-label="Correct option" style={{ width: 20, height: 20, accentColor: '#22c55e' }} />}
        {key === 'sequence' && <span className="chip">{i + 1}</span>}
        <input className="input grow" value={o} placeholder={key === 'sequence' ? (q.type === 'word_order' ? 'Word' : 'Sentence / item') : key === 'accepted' ? 'Accepted answer' : `Option ${i + 1}`} onChange={e => set({ [key]: arr.map((x, j) => j === i ? e.target.value : x) } as Partial<Question>)} />
        <button className="btn icon ghost" onClick={() => set({ [key]: arr.filter((_, j) => j !== i), ...(mark && q.correctIndex === i ? { correctIndex: 0 } : {}) } as Partial<Question>)} aria-label="Remove"><Trash2 size={16} /></button>
      </div>)}
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => set({ [key]: [...arr, ''] } as Partial<Question>)}><Plus size={15} /> Add</button>
      {key === 'sequence' && q.type === 'word_order' && <div className="row"><input className="input grow" placeholder="…or type the whole sentence here" value={split} onChange={e => setSplit(e.target.value)} /><button className="btn sm" disabled={!split.trim()} onClick={() => { set({ sequence: split.trim().replace(/[.!?]$/, '').split(/\s+/) }); setSplit(''); }}>Split into words</button></div>}
    </div></Field>
  );

  return (
    <Modal wide title={<>{TYPE_ICONS[q.type]} {initial.prompt || initial.text ? 'Edit question' : 'New question'}</>} onClose={onClose}
      footer={<><button className="btn" onClick={() => { setPreview(p => !p); setPv(undefined); }}><Eye size={16} /> {preview ? 'Back to edit' : 'Preview'}</button><button className="btn primary" onClick={submit} disabled={!!err}>Save question</button></>}>
      {preview ? <div className="card" style={{ background: 'rgba(0,0,0,.2)' }}>
        {err ? <p className="chip err">{err}</p> : <><QuestionView key={String(pv)} q={cleanQuestion(q)} locked={pv !== undefined} onAnswer={(_a, c) => setPv(c)} />{pv !== undefined && <><Feedback q={cleanQuestion(q)} correct={pv} /><button className="btn sm mt" onClick={() => setPv(undefined)}>Try again</button></>}</>}
      </div> : (
        <div className="col">
          <div className="grid g4">
            <Field label="Type"><select className="input" value={q.type} onChange={e => set({ type: e.target.value as QuestionType })}>{(Object.keys(TYPE_LABELS) as QuestionType[]).map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {TYPE_LABELS[t]}</option>)}</select></Field>
            <Field label="Subject"><select className="input" disabled={lockTopic} value={q.subjectId} onChange={e => set({ subjectId: e.target.value, topicId: db.topics.find(t => t.subjectId === e.target.value)?.id ?? '' })}>{db.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            <Field label="Topic"><select className="input" disabled={lockTopic} value={q.topicId} onChange={e => set({ topicId: e.target.value })}><option value="">—</option>{topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
            <Field label="Difficulty"><select className="input" value={q.difficulty} onChange={e => set({ difficulty: e.target.value as Difficulty })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
          </div>
          {q.type === 'reading' && <Field label="Reading passage"><textarea className="input" rows={5} value={q.passage || ''} onChange={e => set({ passage: e.target.value })} /></Field>}
          {q.type === 'fill'
            ? <Field label="Sentence — wrap each answer in [[double brackets]]; alternatives with |"><textarea className="input" rows={2} value={q.text || ''} placeholder="The capital of France is [[Paris]]. 2 + 2 = [[4|four]]" onChange={e => set({ text: e.target.value })} /><span className="tiny muted">{blanksOf(q.text).length} blank(s) found</span></Field>
            : <Field label="Question"><textarea className="input" rows={2} style={{ minHeight: 60 }} value={q.prompt} onChange={e => set({ prompt: e.target.value })} /></Field>}
          {q.type === 'fill' && <Field label="Instruction (optional)"><input className="input" value={q.prompt} placeholder="Complete the sentence." onChange={e => set({ prompt: e.target.value })} /></Field>}
          {(q.type === 'image' || q.type === 'mcq') && <Field label={q.type === 'image' ? 'Image (required)' : 'Image (optional)'}><div className="row">
            {q.image && <img src={q.image} alt="" style={{ height: 64, borderRadius: 10 }} />}
            <input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) set({ image: await readFileDataUrl(f) }); }} />
            <input className="input grow" placeholder="…or paste an image URL" value={q.image?.startsWith('data:') ? '' : q.image || ''} onChange={e => set({ image: e.target.value || undefined })} />
            {q.image && <button className="btn sm ghost" onClick={() => set({ image: undefined })}>Remove</button>}
          </div></Field>}
          {(q.type === 'mcq' || q.type === 'image' || q.type === 'reading') && list(q.options || [], 'options', 'Options — select the correct one', true)}
          {q.type === 'truefalse' && <Field label="Correct answer"><div className="row">{[true, false].map(v => <button key={String(v)} className={`btn ${q.correctBool === v ? 'primary' : ''}`} onClick={() => set({ correctBool: v })}>{v ? 'True' : 'False'}</button>)}</div></Field>}
          {q.type === 'matching' && <Field label="Pairs"><div className="col" style={{ gap: 8 }}>{(q.pairs || []).map((p, i) => <div key={i} className="row"><input className="input grow" placeholder="Left" value={p.left} onChange={e => set({ pairs: q.pairs!.map((x, j) => j === i ? { ...x, left: e.target.value } : x) })} /><span>↔</span><input className="input grow" placeholder="Right" value={p.right} onChange={e => set({ pairs: q.pairs!.map((x, j) => j === i ? { ...x, right: e.target.value } : x) })} /><button className="btn icon ghost" onClick={() => set({ pairs: q.pairs!.filter((_, j) => j !== i) })}><Trash2 size={16} /></button></div>)}<button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => set({ pairs: [...(q.pairs || []), { left: '', right: '' }] })}><Plus size={15} /> Add pair</button></div></Field>}
          {q.type === 'dragdrop' && <Field label="Groups — items separated by commas"><div className="col" style={{ gap: 8 }}>{(q.buckets || []).map((b, i) => <div key={i} className="row"><input className="input" style={{ width: 200 }} placeholder="Group name" value={b.name} onChange={e => set({ buckets: q.buckets!.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} /><input className="input grow" placeholder="item 1, item 2, item 3" defaultValue={b.items.join(', ')} onBlur={e => set({ buckets: q.buckets!.map((x, j) => j === i ? { ...x, items: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : x) })} /><button className="btn icon ghost" onClick={() => set({ buckets: q.buckets!.filter((_, j) => j !== i) })}><Trash2 size={16} /></button></div>)}<button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => set({ buckets: [...(q.buckets || []), { name: '', items: [] }] })}><Plus size={15} /> Add group</button></div></Field>}
          {(q.type === 'sentence_order' || q.type === 'word_order') && list(q.sequence || [], 'sequence', 'Items in the CORRECT order (students see them shuffled)')}
          {q.type === 'short' && list(q.accepted || [], 'accepted', 'Accepted answers (not case-sensitive)')}
          {q.type === 'math' && <div className="grid g3"><Field label="Correct number"><input className="input" type="number" step="any" value={q.numeric ?? ''} onChange={e => set({ numeric: e.target.value === '' ? undefined : Number(e.target.value) })} /></Field><Field label="Tolerance ±"><input className="input" type="number" step="any" min={0} value={q.tolerance ?? 0} onChange={e => set({ tolerance: Number(e.target.value) })} /></Field><Field label="Unit (optional)"><input className="input" value={q.unit || ''} onChange={e => set({ unit: e.target.value })} /></Field></div>}
          {q.type === 'open' && <Field label="Rubric / what a good answer includes"><textarea className="input" rows={2} value={q.rubric || ''} onChange={e => set({ rubric: e.target.value })} /></Field>}
          <div className="grid g2">
            <Field label="Hint (optional)"><input className="input" value={q.hint || ''} onChange={e => set({ hint: e.target.value })} /></Field>
            <Field label="Explanation shown after answering"><input className="input" value={q.explanation || ''} onChange={e => set({ explanation: e.target.value })} /></Field>
          </div>
          {err && <span className="chip warn" style={{ alignSelf: 'flex-start' }}>⚠ {err}</span>}
        </div>
      )}
    </Modal>
  );
}
