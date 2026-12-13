import { askConfirm } from '../components/confirm';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Copy, Pencil, Play, Trash2, BarChart3, Eye, EyeOff, Plus } from 'lucide-react';
import { useStore } from '../store';
import { Avatar, Empty, Field, Modal, PageHead } from '../components/ui';
import { TEMPLATES, tmeta } from '../games/meta';
import { GamePlayer } from '../games/GamePlayer';
import { buildVocab } from '../games/engine';
import { defaultGameSettings } from '../data/seed';
import { GeneratorPanel, ImportPanel, QuestionPicker, AssignPicker } from './shared';
import { QuestionEditor, blankQuestion } from './QuestionEditor';
import { uid, fmtDate } from '../lib/util';
import type { Game, GameSettings } from '../types';

const STEPS = ['Subject', 'Topic', 'Game type', 'Questions', 'Customize', 'Preview', 'Publish'];
const THEMES: { id: GameSettings['theme']; name: string; bg: string }[] = [
  { id: 'nebula', name: 'Nebula', bg: 'linear-gradient(160deg,#7c3aed,#1a1158)' }, { id: 'neon', name: 'Neon Arcade', bg: 'linear-gradient(160deg,#e14bd8,#2a0b4a)' },
  { id: 'aurora', name: 'Aurora', bg: 'linear-gradient(160deg,#22d3ee,#06324a)' }, { id: 'sunset', name: 'Sunset', bg: 'linear-gradient(160deg,#fb923c,#4a1838)' },
];

export function GameCreator() {
  const { id } = useParams(); const { db, save, toast } = useStore(); const nav = useNavigate();
  const existing = db.games.find(g => g.id === id);
  const [g, setG] = useState<Game>(() => existing ? structuredClone(existing) : { id: uid('g'), name: '', template: 'quiz_battle', subjectId: '', topicIds: [], questionIds: [], settings: { ...defaultGameSettings }, assignedTo: db.students.map(s => s.id), competitive: true, published: true, createdAt: Date.now() });
  const [step, setStep] = useState(existing ? 3 : 0);
  const [qMode, setQMode] = useState<'auto' | 'pick' | 'manual' | 'ai' | 'import'>(existing?.questionIds.length ? 'pick' : 'auto');
  const [newQ, setNewQ] = useState(false);
  const set = (p: Partial<Game>) => setG(x => ({ ...x, ...p }));
  const S = (p: Partial<GameSettings>) => setG(x => ({ ...x, settings: { ...x.settings, ...p } }));
  const m = tmeta(g.template);
  const pool = g.questionIds.length ? g.questionIds.length : db.questions.filter(q => g.topicIds.includes(q.topicId) && q.type !== 'open').length;
  const vocabN = buildVocab(db, g).length;
  const canNext = [!!g.subjectId, g.topicIds.length > 0, !!g.template, pool > 0 || (m.source === 'vocab' && vocabN >= 3), true, true, !!g.name.trim()][step];
  const addQ = (ids: string[]) => { setQMode('pick'); set({ questionIds: [...new Set([...(g.questionIds.length ? g.questionIds : db.questions.filter(q => g.topicIds.includes(q.topicId) && q.type !== 'open').map(q => q.id)), ...ids])] }); };
  const publish = async (asTemplate = false) => {
    const out: Game = { ...g, name: g.name.trim() || `${m.name}: ${db.topics.find(t => t.id === g.topicIds[0])?.title ?? ''}`, isTemplate: asTemplate || undefined, id: asTemplate && existing && !existing.isTemplate ? uid('g') : g.id, published: asTemplate ? false : g.published };
    await save('game', out); toast(asTemplate ? 'Saved as a reusable template' : g.published ? 'Game published! 🚀' : 'Game saved as draft'); nav('/studio/library');
  };

  return (
    <div>
      <PageHead title={<>🧪 Galaxy Game Lab</>} sub="Build a complete educational game in 7 steps — no programming needed.">{existing && <span className="chip violet">Editing: {existing.name}</span>}</PageHead>
      <div className="card glow">
        <div className="steps mb">{STEPS.map((s, i) => <div key={s} style={{ display: 'contents' }}>{i > 0 && <div className="step-line" />}<button className={`step ${i === step ? 'on' : i < step ? 'done' : ''}`} onClick={() => i <= step && setStep(i)}><span className="dot">{i < step ? '✓' : i + 1}</span>{s}</button></div>)}</div>

        {step === 0 && <div className="grid auto-s">{db.subjects.filter(s => !s.archived).map(s => <button key={s.id} className={`pick ${g.subjectId === s.id ? 'on' : ''}`} onClick={() => set({ subjectId: s.id, topicIds: g.subjectId === s.id ? g.topicIds : [], questionIds: [] })}><div style={{ fontSize: 34 }}>{s.icon}</div><b>{s.name}</b><div className="tiny muted">{db.topics.filter(t => t.subjectId === s.id).length} topics</div></button>)}</div>}

        {step === 1 && <div><p className="small muted mb">Choose one or more topics. Questions and vocabulary come from these.</p><div className="grid auto-s">{db.topics.filter(t => t.subjectId === g.subjectId).map(t => { const on = g.topicIds.includes(t.id); return <button key={t.id} className={`pick ${on ? 'on' : ''}`} onClick={() => set({ topicIds: on ? g.topicIds.filter(x => x !== t.id) : [...g.topicIds, t.id], questionIds: [] })}><div className="tiny muted">{t.chapter}</div><b>{t.title}</b><div className="tiny muted">{db.questions.filter(q => q.topicId === t.id).length} questions · {t.vocabulary.length} words</div></button>; })}</div>{!db.topics.some(t => t.subjectId === g.subjectId) && <Empty title="This subject has no topics yet" />}</div>}

        {step === 2 && <div className="grid auto">{TEMPLATES.map(t => <button key={t.id} className={`game-card ${g.template === t.id ? 'on' : ''}`} style={g.template === t.id ? { borderColor: 'var(--cyan)', boxShadow: '0 0 24px rgba(34,211,238,.45)' } : undefined} onClick={() => set({ template: t.id, settings: { ...g.settings, mode: t.supportsDuo ? g.settings.mode : 'single' } })}>
          <div className="gc-art" style={{ background: t.grad, height: 90 }}><span style={{ fontSize: 48 }}>{t.icon}</span></div>
          <div className="gc-body"><b>{t.name}</b><span className="tiny muted">{t.desc}</span><div className="row wrap" style={{ gap: 4 }}>{t.supportsDuo && <span className="chip tiny">👥 2-player</span>}<span className="chip tiny">{t.source === 'vocab' ? '🔤 uses vocabulary' : '❓ uses questions'}</span></div></div>
        </button>)}</div>}

        {step === 3 && <div className="col">
          {m.source === 'vocab' && <div className="demo-banner">🔤 {m.name} uses vocabulary pairs: the topic vocabulary list plus matching/short-answer questions. Currently available: <b>&nbsp;{vocabN}&nbsp;</b> pairs{vocabN < 3 && ' — add vocabulary in Manage Topics'}.</div>}
          <div className="tabs">{([['auto', '⚡ All topic questions'], ['pick', '☑️ Choose existing'], ['manual', '✍️ Write manually'], ['ai', '✨ Generate with AI'], ['import', '📥 Import file']] as const).map(([k, l]) => <button key={k} className={`tab ${qMode === k ? 'on' : ''}`} onClick={() => { setQMode(k); if (k === 'auto') set({ questionIds: [] }); }}>{l}</button>)}</div>
          {qMode === 'auto' && <div className="card" style={{ background: 'rgba(0,0,0,.2)' }}><b>{pool} questions</b> from the selected topics will be used, shuffled each game. New questions you add to these topics later are included automatically.</div>}
          {qMode === 'pick' && <QuestionPicker subjectId={g.subjectId} topicIds={g.topicIds} selected={g.questionIds} onChange={ids => set({ questionIds: ids })} />}
          {qMode === 'manual' && <div className="col"><p className="small muted">New questions are saved to the bank and added to this game.</p><button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => setNewQ(true)}><Plus size={16} /> Write a question</button>{g.questionIds.length > 0 && <span className="small">{g.questionIds.length} questions selected for this game.</span>}</div>}
          {qMode === 'ai' && <GeneratorPanel compact subjectId={g.subjectId} topicId={g.topicIds[0]} onSaved={qs => addQ(qs.map(q => q.id))} />}
          {qMode === 'import' && <ImportPanel subjectId={g.subjectId} topicId={g.topicIds[0]} onSaved={qs => addQ(qs.map(q => q.id))} />}
          {newQ && <QuestionEditor initial={blankQuestion(g.subjectId, g.topicIds[0])} onClose={() => setNewQ(false)} onSaved={q => addQ([q.id])} />}
        </div>}

        {step === 4 && <div className="col">
          <div className="grid g4">
            <Field label="Difficulty"><select className="input" value={g.settings.difficulty} onChange={e => S({ difficulty: e.target.value as GameSettings['difficulty'] })}><option value="mixed">Mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
            <Field label={`Number of questions/rounds: ${g.settings.numQuestions}`}><input type="range" min={3} max={30} value={g.settings.numQuestions} onChange={e => S({ numQuestions: +e.target.value })} /></Field>
            <Field label="Seconds per question (0 = none)"><input className="input" type="number" min={0} max={300} value={g.settings.timePerQuestion} onChange={e => S({ timePerQuestion: +e.target.value })} /></Field>
            <Field label="Game duration, minutes (0 = none)"><input className="input" type="number" min={0} max={60} value={g.settings.duration} onChange={e => S({ duration: +e.target.value })} /></Field>
            <Field label="Points per correct answer"><input className="input" type="number" min={0} value={g.settings.pointsCorrect} onChange={e => S({ pointsCorrect: +e.target.value })} /></Field>
            <Field label="Points lost per wrong answer"><input className="input" type="number" min={0} value={g.settings.pointsWrong} onChange={e => S({ pointsWrong: +e.target.value })} /></Field>
            {(g.template === 'survival' || g.template === 'boss_battle') && <Field label="Allowed mistakes / lives"><input className="input" type="number" min={1} max={10} value={g.settings.maxMistakes} onChange={e => S({ maxMistakes: +e.target.value })} /></Field>}
            <Field label="Players"><select className="input" value={g.settings.mode} disabled={!m.supportsDuo} onChange={e => S({ mode: e.target.value as GameSettings['mode'] })}><option value="both">Solo or 2-player</option><option value="single">Single-player only</option><option value="duo">2-player only</option></select></Field>
          </div>
          <div className="row wrap"><label className="check"><input type="checkbox" checked={g.settings.speedBonus} onChange={e => S({ speedBonus: e.target.checked })} /> Speed bonus for fast answers</label><label className="check"><input type="checkbox" checked={g.settings.sound} onChange={e => S({ sound: e.target.checked })} /> Sound effects</label></div>
          <Field label="Visual theme"><div className="row wrap">{THEMES.map(t => <button key={t.id} className={`pick ${g.settings.theme === t.id ? 'on' : ''}`} style={{ background: t.bg, minWidth: 130 }} onClick={() => S({ theme: t.id })}><b>{t.name}</b></button>)}</div></Field>
        </div>}

        {step === 5 && <GamePlayer key={JSON.stringify(g.settings) + g.questionIds.length} game={g} preview onExit={() => setStep(6)} />}

        {step === 6 && <div className="col">
          <div className="grid g2"><Field label="Game name"><input className="input" value={g.name} autoFocus placeholder={`${m.name}: ${db.topics.find(t => t.id === g.topicIds[0])?.title ?? ''}`} onChange={e => set({ name: e.target.value })} /></Field>
            <Field label="Assign to"><AssignPicker value={g.assignedTo} onChange={v => set({ assignedTo: v })} /></Field></div>
          <div className="row wrap"><label className="check"><input type="checkbox" checked={g.published} onChange={e => set({ published: e.target.checked })} /> Publish now (visible in students' Game Zone)</label>
            <label className="check"><input type="checkbox" disabled={!m.supportsDuo} checked={g.competitive && m.supportsDuo} onChange={e => set({ competitive: e.target.checked })} /> Allow two-player competition</label></div>
          <div className="card" style={{ background: 'rgba(0,0,0,.2)' }}><b>Summary:</b> {m.icon} {m.name} · {db.subjects.find(s => s.id === g.subjectId)?.name} › {g.topicIds.map(t => db.topics.find(x => x.id === t)?.title).join(', ')} · {g.questionIds.length || 'all'} questions · {g.settings.numQuestions} rounds · {g.settings.timePerQuestion ? `${g.settings.timePerQuestion}s/q` : 'no timer'} · theme {g.settings.theme}</div>
          <div className="row end"><button className="btn" onClick={() => publish(true)}>Save as template</button><button className="btn hot lg" disabled={!g.name.trim()} onClick={() => publish(false)}>{g.published ? 'Save & publish 🚀' : 'Save draft'}</button></div>
        </div>}

        {step !== 5 && <div className="row between mt"><button className="btn ghost" disabled={!step} onClick={() => setStep(s => s - 1)}><ArrowLeft size={16} /> Back</button>{step < 6 && <button className="btn primary" disabled={!canNext} onClick={() => setStep(s => s + 1)}>{step === 4 ? 'Preview game' : 'Next'} <ArrowRight size={16} /></button>}</div>}
        {step === 5 && <div className="row end mt"><button className="btn primary" onClick={() => setStep(6)}>Looks good — continue <ArrowRight size={16} /></button></div>}
      </div>
    </div>
  );
}

export function GameLibrary() {
  const { db, save, remove, toast } = useStore(); const nav = useNavigate();
  const [preview, setPreview] = useState<Game | null>(null);
  const [stats, setStats] = useState<Game | null>(null);
  const [reuse, setReuse] = useState<Game | null>(null);
  const games = db.games.filter(g => !g.isTemplate); const templates = db.games.filter(g => g.isTemplate);
  const dup = async (g: Game, patch: Partial<Game> = {}) => { const n = { ...structuredClone(g), id: uid('g'), name: g.name + ' (copy)', createdAt: Date.now(), isTemplate: undefined, ...patch }; await save('game', n); return n; };
  if (preview) return <GamePlayer game={preview} preview onExit={() => setPreview(null)} />;
  const card = (g: Game) => { const m = tmeta(g.template); const plays = db.activity.filter(a => a.refId === g.id).length; return (
    <div key={g.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="gc-art" style={{ background: m.grad, height: 90, display: 'grid', placeItems: 'center', fontSize: 46, position: 'relative' }}>{m.icon}{!g.isTemplate && <span className={`chip ${g.published ? 'ok' : ''}`} style={{ position: 'absolute', top: 10, right: 10 }}>{g.published ? 'Published' : 'Draft'}</span>}</div>
      <div style={{ padding: 14 }}>
        <b style={{ fontSize: 17 }}>{g.name}</b>
        <div className="tiny muted">{m.name} · {db.subjects.find(s => s.id === g.subjectId)?.name} · {plays} plays</div>
        <div className="row wrap mt-s" style={{ gap: 4 }}>{g.assignedTo.map(id => { const s = db.students.find(x => x.id === id); return s && <Avatar key={id} s={s} size="sm" />; })}{g.competitive && <span className="chip tiny">👥</span>}</div>
        <div className="row wrap mt" style={{ gap: 6 }}>
          {g.isTemplate ? <button className="btn sm primary" onClick={async () => { const n = await dup(g, { name: g.name.replace(/ \(copy\)$/, ''), published: false }); nav(`/studio/creator/${n.id}`); }}>Use template</button> : <>
            <button className="btn sm" onClick={() => nav(`/studio/creator/${g.id}`)}><Pencil size={14} /> Edit</button>
            <button className="btn sm icon" title="Preview" onClick={() => setPreview(g)}><Play size={14} /></button>
            <button className="btn sm icon" title="Results" onClick={() => setStats(g)}><BarChart3 size={14} /></button>
            <button className="btn sm icon" title={g.published ? 'Unpublish' : 'Publish'} onClick={async () => { await save('game', { ...g, published: !g.published }); toast(g.published ? 'Unpublished' : 'Published'); }}>{g.published ? <EyeOff size={14} /> : <Eye size={14} />}</button>
            <button className="btn sm icon" title="Duplicate" onClick={async () => { await dup(g); toast('Duplicated'); }}><Copy size={14} /></button>
            <button className="btn sm" title="Reuse with another subject" onClick={() => setReuse(g)}>♻️ Reuse</button></>}
          <button className="btn sm icon danger" title="Delete" onClick={async () => (await askConfirm(`Delete "${g.name}"?`)) && remove('game', g.id)}><Trash2 size={14} /></button>
        </div>
      </div>
    </div>); };
  return (
    <div className="col" style={{ gap: 18 }}>
      <PageHead title="Game Library" sub="Every game you've built. Edit, duplicate, reuse with another subject, preview and see results."><button className="btn hot" onClick={() => nav('/studio/creator')}><Plus size={16} /> New game</button></PageHead>
      {games.length ? <div className="grid auto">{games.map(card)}</div> : <Empty icon="🎮" title="No games yet" />}
      <h2>🧩 Saved templates</h2>
      {templates.length ? <div className="grid auto">{templates.map(card)}</div> : <p className="small muted">Use “Save as template” in the Galaxy Game Lab to keep a reusable setup (game type + settings).</p>}
      {stats && <GameStats g={stats} onClose={() => setStats(null)} />}
      {reuse && <ReuseModal g={reuse} onClose={() => setReuse(null)} onDone={async (subjectId, topicIds) => { const n = await dup(reuse, { subjectId, topicIds, questionIds: [], name: `${reuse.name} – ${db.subjects.find(s => s.id === subjectId)?.name}` }); setReuse(null); nav(`/studio/creator/${n.id}`); }} />}
    </div>
  );
}

function ReuseModal({ g, onClose, onDone }: { g: Game; onClose: () => void; onDone: (s: string, t: string[]) => void }) {
  const { db } = useStore(); const [sid, setSid] = useState(db.subjects.find(s => s.id !== g.subjectId)?.id ?? g.subjectId); const [tids, setTids] = useState<string[]>([]);
  return <Modal title={`Reuse “${g.name}”`} onClose={onClose} footer={<button className="btn primary" disabled={!tids.length} onClick={() => onDone(sid, tids)}>Create copy & open</button>}>
    <p className="small muted mb">Keeps the game type and all settings, with questions from a different subject.</p>
    <Field label="Subject"><select className="input" value={sid} onChange={e => { setSid(e.target.value); setTids([]); }}>{db.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
    <div className="row wrap mt">{db.topics.filter(t => t.subjectId === sid).map(t => <button key={t.id} className={`chip chip-btn ${tids.includes(t.id) ? 'on' : ''}`} onClick={() => setTids(x => x.includes(t.id) ? x.filter(y => y !== t.id) : [...x, t.id])}>{t.title}</button>)}</div>
  </Modal>;
}

function GameStats({ g, onClose }: { g: Game; onClose: () => void }) {
  const { db } = useStore();
  const plays = db.activity.filter(a => a.refId === g.id).sort((a, b) => b.at - a.at);
  return <Modal wide title={`Results — ${g.name}`} onClose={onClose}>
    <div className="grid g2">{db.students.map(s => { const p = plays.filter(a => a.studentId === s.id); const acc = p.reduce((n, a) => n + a.total, 0) ? Math.round(p.reduce((n, a) => n + a.correct, 0) / p.reduce((n, a) => n + a.total, 0) * 100) : 0; return (
      <div key={s.id} className="card"><div className="row"><Avatar s={s} /><b>{s.name}</b></div><div className="grid g3 mt small"><div className="list-item" style={{ flexDirection: 'column' }}><b>{p.length}</b>plays</div><div className="list-item" style={{ flexDirection: 'column' }}><b>{p.length ? Math.max(...p.map(a => a.score)) : '—'}</b>best</div><div className="list-item" style={{ flexDirection: 'column' }}><b>{acc}%</b>accuracy</div></div><div className="small muted mt-s">Wins: {p.filter(a => a.won).length}</div></div>); })}</div>
    <div className="table-wrap mt"><table className="table"><thead><tr><th>Date</th><th>Student</th><th>Score</th><th>Correct</th><th>Mode</th></tr></thead><tbody>{plays.map(a => <tr key={a.id}><td>{fmtDate(a.at)}</td><td>{db.students.find(s => s.id === a.studentId)?.name}</td><td>{a.score}</td><td>{a.correct}/{a.total}</td><td>{a.opponentId ? `vs ${db.students.find(s => s.id === a.opponentId)?.name}${a.won ? ' 🏆' : ''}` : 'solo'}</td></tr>)}</tbody></table>{!plays.length && <p className="small muted">Not played yet.</p>}</div>
  </Modal>;
}
