import { askConfirm } from '../components/confirm';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Copy, Archive, Trash2, ArrowUp, ArrowDown, Upload, X } from 'lucide-react';
import { useStore } from '../store';
import { COLORS, Empty, Field, Modal, PageHead, SUBJECT_ICONS } from '../components/ui';
import { coverStyle } from '../student/Subjects';
import { readFileDataUrl, readFileText, uid } from '../lib/util';
import type { Subject, Topic } from '../types';

export function SubjectsAdmin() {
  const { db, save, remove, toast } = useStore();
  const [edit, setEdit] = useState<Subject | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const nav = useNavigate();
  const list = db.subjects.filter(s => !!s.archived === showArchived).sort((a, b) => a.order - b.order);
  const duplicate = async (s: Subject) => {
    const ns: Subject = { ...s, id: uid('s'), name: `${s.name} (copy)`, order: db.subjects.length, createdAt: Date.now() };
    await save('subject', ns);
    for (const t of db.topics.filter(t => t.subjectId === s.id)) {
      const nt: Topic = { ...structuredClone(t), id: uid('t'), subjectId: ns.id }; await save('topic', nt);
      for (const q of db.questions.filter(q => q.topicId === t.id)) await save('question', { ...structuredClone(q), id: uid('q'), subjectId: ns.id, topicId: nt.id });
    }
    toast(`Duplicated ${s.name} with its topics and questions`);
  };
  const del = async (s: Subject) => {
    const topics = db.topics.filter(t => t.subjectId === s.id); const qs = db.questions.filter(q => q.subjectId === s.id); const games = db.games.filter(g => g.subjectId === s.id); const sets = db.sets.filter(x => x.subjectId === s.id);
    if (!(await askConfirm(`Delete "${s.name}" permanently?\n\nThis also deletes ${topics.length} topics, ${qs.length} questions, ${sets.length} exercise sets/tests and ${games.length} games. Student history is kept. Tip: use Archive to hide it instead.`))) return;
    for (const x of games) await remove('game', x.id); for (const x of sets) await remove('set', x.id); for (const x of qs) await remove('question', x.id); for (const x of topics) await remove('topic', x.id);
    await remove('subject', s.id); toast('Subject deleted');
  };
  const move = async (s: Subject, dir: -1 | 1) => { const i = list.indexOf(s); const o = list[i + dir]; if (!o) return; await save('subject', { ...s, order: o.order }); await save('subject', { ...o, order: s.order }); };
  return (
    <div>
      <PageHead title="Manage Subjects" sub="Create unlimited subjects with their own icon, colour and cover.">
        <label className="check small"><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} /> Show archived</label>
        <button className="btn primary" onClick={() => setEdit({ id: uid('s'), name: '', description: '', icon: '📘', color: COLORS[db.subjects.length % COLORS.length], order: db.subjects.length, createdAt: Date.now() })}><Plus size={16} /> New subject</button>
      </PageHead>
      {list.length ? <div className="grid auto">{list.map((s, i) => (
        <div key={s.id} className="card subject-card" style={{ cursor: 'default' }}>
          <div className="cover" style={coverStyle(s)}>{!s.cover && s.icon}</div>
          <div style={{ padding: 16 }}>
            <div className="row between"><h3 style={{ margin: 0 }}>{s.icon} {s.name}</h3><span style={{ width: 16, height: 16, borderRadius: 6, background: s.color }} /></div>
            <p className="small muted mt-s">{s.description || '—'}</p>
            <div className="tiny dim mt-s">{db.topics.filter(t => t.subjectId === s.id).length} topics · {db.questions.filter(q => q.subjectId === s.id).length} questions · {db.games.filter(g => g.subjectId === s.id).length} games</div>
            <div className="row wrap mt" style={{ gap: 6 }}>
              <button className="btn sm" onClick={() => setEdit(s)}><Pencil size={14} /> Edit</button>
              <button className="btn sm" onClick={() => nav(`/studio/topics?s=${s.id}`)}>Topics</button>
              <button className="btn sm icon" title="Move up" disabled={!i} onClick={() => move(s, -1)}><ArrowUp size={14} /></button>
              <button className="btn sm icon" title="Move down" disabled={i === list.length - 1} onClick={() => move(s, 1)}><ArrowDown size={14} /></button>
              <button className="btn sm icon" title="Duplicate" onClick={() => duplicate(s)}><Copy size={14} /></button>
              <button className="btn sm icon" title={s.archived ? 'Unarchive' : 'Archive'} onClick={async () => { await save('subject', { ...s, archived: !s.archived }); toast(s.archived ? 'Restored' : 'Archived — hidden from students'); }}><Archive size={14} /></button>
              <button className="btn sm icon danger" title="Delete" onClick={() => del(s)}><Trash2 size={14} /></button>
            </div>
          </div>
        </div>))}</div> : <Empty icon="📚" title={showArchived ? 'No archived subjects' : 'No subjects yet'}>Create your first subject to get started.</Empty>}
      {edit && <Modal title={db.subjects.some(s => s.id === edit.id) ? 'Edit subject' : 'New subject'} onClose={() => setEdit(null)} footer={<button className="btn primary" disabled={!edit.name.trim()} onClick={async () => { await save('subject', edit); toast('Subject saved'); setEdit(null); }}>Save subject</button>}>
        <div className="col">
          <div className="cover" style={{ ...coverStyle(edit), height: 120 }}>{!edit.cover && edit.icon}</div>
          <div className="grid g2"><Field label="Name"><input className="input" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} placeholder="e.g. Hebrew" autoFocus /></Field>
            <Field label="Cover image"><div className="row"><label className="btn sm"><Upload size={14} /> Upload<input type="file" accept="image/*" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) setEdit({ ...edit, cover: await readFileDataUrl(f, 1200) }); }} /></label>{edit.cover && <button className="btn sm ghost" onClick={() => setEdit({ ...edit, cover: undefined })}>Remove</button>}</div></Field></div>
          <Field label="Description"><textarea className="input" rows={2} style={{ minHeight: 60 }} value={edit.description} onChange={e => setEdit({ ...edit, description: e.target.value })} /></Field>
          <Field label="Icon"><div className="row wrap" style={{ gap: 6 }}>{SUBJECT_ICONS.map(ic => <button key={ic} className={`btn icon ${edit.icon === ic ? 'primary' : ''}`} style={{ fontSize: 20 }} onClick={() => setEdit({ ...edit, icon: ic })}>{ic}</button>)}<input className="input" style={{ width: 70, textAlign: 'center' }} value={edit.icon} onChange={e => setEdit({ ...edit, icon: e.target.value.slice(0, 4) })} aria-label="Custom emoji" /></div></Field>
          <Field label="Colour theme"><div className="row wrap">{COLORS.map(c => <button key={c} aria-label={c} onClick={() => setEdit({ ...edit, color: c })} style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: edit.color === c ? '3px solid #fff' : 0, boxShadow: `0 0 10px ${c}` }} />)}<input type="color" value={edit.color} onChange={e => setEdit({ ...edit, color: e.target.value })} /></div></Field>
        </div>
      </Modal>}
    </div>
  );
}

export function blankTopic(subjectId: string, order: number): Topic { return { id: uid('t'), subjectId, title: '', chapter: '', order, explanation: '', notes: '', examples: [], vocabulary: [], images: [], materials: [] }; }

export function TopicsAdmin() {
  const { db, save, remove, toast } = useStore();
  const [params] = useSearchParams();
  const [sid, setSid] = useState(params.get('s') || db.subjects[0]?.id || '');
  const [edit, setEdit] = useState<Topic | null>(null);
  const topics = db.topics.filter(t => t.subjectId === sid).sort((a, b) => a.order - b.order);
  const move = async (t: Topic, dir: -1 | 1) => { const i = topics.indexOf(t); const o = topics[i + dir]; if (!o) return; await save('topic', { ...t, order: o.order }); await save('topic', { ...o, order: t.order }); };
  const del = async (t: Topic) => { const qs = db.questions.filter(q => q.topicId === t.id); if (!(await askConfirm(`Delete topic "${t.title}" and its ${qs.length} questions? This cannot be undone.`))) return; for (const q of qs) await remove('question', q.id); await remove('topic', t.id); toast('Topic deleted'); };
  if (!db.subjects.length) return <Empty title="Create a subject first" />;
  return (
    <div>
      <PageHead title="Manage Topics" sub="Chapters, explanations, notes, vocabulary, images and uploaded materials.">
        <button className="btn primary" disabled={!sid} onClick={() => setEdit(blankTopic(sid, topics.length ? Math.max(...topics.map(t => t.order)) + 1 : 0))}><Plus size={16} /> New topic</button>
      </PageHead>
      <div className="row wrap mb">{db.subjects.map(s => <button key={s.id} className={`chip chip-btn ${sid === s.id ? 'on' : ''}`} onClick={() => setSid(s.id)}>{s.icon} {s.name}{s.archived ? ' (archived)' : ''}</button>)}</div>
      {topics.length ? <div className="list">{topics.map((t, i) => (
        <div key={t.id} className="card row topic-row" style={{ padding: 14 }}>
          <div className="col" style={{ gap: 4 }}><button className="btn icon sm ghost" disabled={!i} onClick={() => move(t, -1)} aria-label="Move up"><ArrowUp size={14} /></button><button className="btn icon sm ghost" disabled={i === topics.length - 1} onClick={() => move(t, 1)} aria-label="Move down"><ArrowDown size={14} /></button></div>
          <div className="grow"><div className="tiny muted">{t.chapter}</div><b style={{ fontSize: 17 }}>{t.title}</b>
            <div className="row wrap mt-s" style={{ gap: 6 }}><span className="chip tiny">❓ {db.questions.filter(q => q.topicId === t.id).length} questions</span><span className="chip tiny">🔤 {t.vocabulary.length} words</span><span className="chip tiny">📎 {t.materials.length} files</span><span className="chip tiny">🖼️ {t.images.length} images</span>{!t.explanation && !t.notes && !t.materials.length && <span className="chip warn tiny">No material — AI can't use it yet</span>}</div></div>
          <div className="row wrap topic-actions" style={{ gap: 6 }}>
            <button className="btn sm" onClick={() => setEdit(t)}><Pencil size={14} /> Edit</button>
            <button className="btn sm icon" title="Duplicate" onClick={async () => { await save('topic', { ...structuredClone(t), id: uid('t'), title: t.title + ' (copy)', order: topics.length }); toast('Topic duplicated'); }}><Copy size={14} /></button>
            <button className="btn sm icon danger" title="Delete" onClick={() => del(t)}><Trash2 size={14} /></button>
          </div>
        </div>))}</div> : <Empty icon="🗂️" title="No topics in this subject yet" />}
      {edit && <TopicEditor t={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function TopicEditor({ t: initial, onClose }: { t: Topic; onClose: () => void }) {
  const { db, save, toast } = useStore();
  const [t, setT] = useState(initial);
  const [vocabText, setVocabText] = useState(initial.vocabulary.map(v => `${v.term}: ${v.definition}`).join('\n'));
  const [paste, setPaste] = useState({ name: '', text: '' });
  const set = (p: Partial<Topic>) => setT(x => ({ ...x, ...p }));
  const parseVocab = (s: string) => s.split('\n').map(l => { const m = l.match(/^(.+?)\s*[:=–—-]\s*(.+)$/); return m ? { term: m[1].trim(), definition: m[2].trim() } : null; }).filter(Boolean) as Topic['vocabulary'];
  return (
    <Modal wide title={initial.title ? `Edit: ${initial.title}` : 'New topic'} onClose={onClose} footer={<button className="btn primary" disabled={!t.title.trim()} onClick={async () => { await save('topic', { ...t, vocabulary: parseVocab(vocabText) }); toast('Topic saved'); onClose(); }}>Save topic</button>}>
      <div className="col">
        <div className="grid g3"><Field label="Title"><input className="input" value={t.title} autoFocus onChange={e => set({ title: e.target.value })} /></Field><Field label="Chapter / unit"><input className="input" value={t.chapter ?? ''} onChange={e => set({ chapter: e.target.value })} /></Field>
          <Field label="Subject"><select className="input" value={t.subjectId} onChange={e => set({ subjectId: e.target.value })}>{db.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field></div>
        <Field label="Explanation (what students read first; **bold** supported)"><textarea className="input" rows={4} value={t.explanation} onChange={e => set({ explanation: e.target.value })} /></Field>
        <Field label="Study notes"><textarea className="input" rows={4} value={t.notes} onChange={e => set({ notes: e.target.value })} placeholder={'• Key point one\n• Key point two'} /></Field>
        <div className="grid g2">
          <Field label="Examples (one per line)"><textarea className="input" rows={4} value={t.examples.join('\n')} onChange={e => set({ examples: e.target.value.split('\n').filter(x => x.trim()) })} /></Field>
          <Field label={`Vocabulary — "word: meaning" per line (${parseVocab(vocabText).length} found)`}><textarea className="input" rows={4} value={vocabText} onChange={e => setVocabText(e.target.value)} placeholder={'orbit: path around a star\ngravity: force that pulls things together'} /></Field>
        </div>
        <Field label="Images"><div className="row wrap">{t.images.map((src, i) => <div key={i} style={{ position: 'relative' }}><img src={src} alt="" style={{ height: 80, borderRadius: 10 }} /><button className="btn icon sm danger" style={{ position: 'absolute', top: 2, right: 2, width: 26, height: 26, minHeight: 0 }} onClick={() => set({ images: t.images.filter((_, j) => j !== i) })}><X size={12} /></button></div>)}
          <label className="btn sm"><Upload size={14} /> Add image<input type="file" accept="image/*" hidden multiple onChange={async e => { const fs = [...(e.target.files ?? [])]; const urls = await Promise.all(fs.map(f => readFileDataUrl(f))); set({ images: [...t.images, ...urls] }); }} /></label></div></Field>
        <Field label="Learning materials — the AI Tutor and generator use these as their source">
          <div className="col">
            {t.materials.map(m => <div key={m.id} className="list-item"><span>📄</span><b className="small grow">{m.name}</b><span className="tiny muted">{m.text.length.toLocaleString()} chars</span><button className="btn icon sm ghost" onClick={() => set({ materials: t.materials.filter(x => x.id !== m.id) })}><Trash2 size={14} /></button></div>)}
            <div className="row wrap"><label className="btn sm"><Upload size={14} /> Upload text file (.txt, .md, .csv)<input type="file" accept=".txt,.md,.csv,.json,.html" hidden multiple onChange={async e => { const fs = [...(e.target.files ?? [])]; const ms = await Promise.all(fs.map(async f => ({ id: uid('m'), name: f.name, text: (await readFileText(f)).replace(/<[^>]+>/g, ' ').slice(0, 60000), addedAt: Date.now() }))); set({ materials: [...t.materials, ...ms] }); }} /></label><span className="tiny muted">For PDF / Word: copy the text and paste it below.</span></div>
            <div className="row"><input className="input" style={{ maxWidth: 220 }} placeholder="Material name" value={paste.name} onChange={e => setPaste({ ...paste, name: e.target.value })} /><textarea className="input grow" rows={2} style={{ minHeight: 44 }} placeholder="Paste text from a textbook page, worksheet, PDF…" value={paste.text} onChange={e => setPaste({ ...paste, text: e.target.value })} /><button className="btn sm" disabled={!paste.text.trim()} onClick={() => { set({ materials: [...t.materials, { id: uid('m'), name: paste.name || 'Pasted notes', text: paste.text, addedAt: Date.now() }] }); setPaste({ name: '', text: '' }); }}>Add</button></div>
          </div>
        </Field>
      </div>
    </Modal>
  );
}
