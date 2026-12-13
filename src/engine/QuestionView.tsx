import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { Lightbulb, Check, RotateCcw } from 'lucide-react';
import type { Question } from '../types';
import { checkAnswer, correctText, type Answer } from './grading';
import { shuffle } from '../lib/util';
import { sfx } from '../lib/sound';
import { Md } from '../components/ui';

/**
 * The single reusable question renderer used by Practice, Tests AND every game.
 * Calls `onAnswer(answer, correct)` once; the parent decides what feedback/scoring to show.
 */
export function QuestionView({ q, onAnswer, locked, allowHint = true, compact }: {
  q: Question; onAnswer: (a: Answer, correct: boolean | null) => void; locked?: boolean; allowHint?: boolean; compact?: boolean;
}) {
  const [hint, setHint] = useState(false);
  useEffect(() => setHint(false), [q.id]);
  const submit = (a: Answer) => { if (!locked) onAnswer(a, checkAnswer(q, a)); };
  return (
    <div className="fade-in" key={q.id}>
      {q.passage && <Passage text={q.passage} />}
      {q.image && <img className="q-image" src={q.image} alt="Question illustration" />}
      {q.type !== 'fill' && <div className="q-prompt" style={compact ? { fontSize: 20, margin: '4px 0 14px' } : undefined}>{q.prompt}</div>}
      {q.type === 'fill' && q.prompt && <div className="muted small" style={{ textAlign: 'center', marginBottom: 8 }}>{q.prompt}</div>}
      <Body q={q} submit={submit} locked={!!locked} />
      {allowHint && q.hint && !locked && (
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          {hint ? <span className="chip warn">💡 {q.hint}</span> : <button className="btn sm ghost" onClick={() => setHint(true)}><Lightbulb size={16} /> Show hint</button>}
        </div>
      )}
    </div>
  );
}

function Body({ q, submit, locked }: { q: Question; submit: (a: Answer) => void; locked: boolean }) {
  switch (q.type) {
    case 'mcq': case 'image': case 'reading': return <Choice q={q} submit={submit} locked={locked} />;
    case 'truefalse': return <TrueFalse q={q} submit={submit} locked={locked} />;
    case 'fill': return <Fill q={q} submit={submit} locked={locked} />;
    case 'matching': return <Matching q={q} submit={submit} locked={locked} />;
    case 'dragdrop': return <DragDrop q={q} submit={submit} locked={locked} />;
    case 'sentence_order': case 'word_order': return <Ordering q={q} submit={submit} locked={locked} />;
    case 'short': case 'math': return <Typed q={q} submit={submit} locked={locked} />;
    case 'open': return <Open submit={submit} locked={locked} />;
  }
}

type P = { q: Question; submit: (a: Answer) => void; locked: boolean };

/** Reading passage. Lines written as "a · b · c" are shown as a table (e.g. a timetable). */
function Passage({ text }: { text: string }) {
  const lines = text.split('\n');
  const rows = lines.filter(l => l.split(' · ').length >= 3);
  if (rows.length < 2) return <div className="passage">{text}</div>;
  const title = lines.filter(l => l.trim() && !rows.includes(l));
  const [head, ...body] = rows.map(r => r.split(' · '));
  return (
    <div className="passage" style={{ whiteSpace: 'normal' }}>
      {title.map((t, i) => <b key={i} style={{ display: 'block', marginBottom: 8 }}>🚆 {t}</b>)}
      <div className="table-wrap"><table className="table timetable"><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
    </div>
  );
}

function Choice({ q, submit, locked }: P) {
  const [sel, setSel] = useState<number | null>(null);
  return <div className="q-opts">{(q.options || []).map((o, i) => {
    const cls = locked ? (i === q.correctIndex ? 'right' : i === sel ? 'wrong' : '') : sel === i ? 'sel' : '';
    return <button key={i} className={`opt ${cls}`} disabled={locked} onClick={() => { setSel(i); submit(i); }}>{o}</button>;
  })}</div>;
}

function TrueFalse({ q, submit, locked }: P) {
  const [sel, setSel] = useState<boolean | null>(null);
  return <div className="q-opts">{[true, false].map(v => {
    const cls = locked ? (v === q.correctBool ? 'right' : v === sel ? 'wrong' : '') : '';
    return <button key={String(v)} className={`opt ${cls}`} disabled={locked} style={{ fontSize: 20 }} onClick={() => { setSel(v); submit(v); }}>{v ? '✔ True' : '✘ False'}</button>;
  })}</div>;
}

function Fill({ q, submit, locked }: P) {
  const parts = (q.text || '').split(/\[\[.+?\]\]/);
  const [vals, setVals] = useState<string[]>(Array(parts.length - 1).fill(''));
  return (
    <form onSubmit={e => { e.preventDefault(); submit(vals); }}>
      <div className="q-prompt" style={{ lineHeight: 2.1 }}>
        {parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 && <input className="input blank-input" aria-label={`Blank ${i + 1}`} value={vals[i]} disabled={locked} autoFocus={i === 0} autoCapitalize="off" autoComplete="off" onChange={e => setVals(v => v.map((x, j) => j === i ? e.target.value : x))} />}</span>)}
      </div>
      {!locked && <div style={{ textAlign: 'center' }}><button className="btn primary lg" disabled={vals.some(v => !v.trim())}><Check size={18} /> Check</button></div>}
    </form>
  );
}

function Typed({ q, submit, locked }: P) {
  const [v, setV] = useState('');
  return (
    <form className="row" style={{ maxWidth: 460, margin: '0 auto' }} onSubmit={e => { e.preventDefault(); if (v.trim()) submit(v); }}>
      <input className="input grow" style={{ fontSize: 20, textAlign: 'center', fontWeight: 800 }} inputMode={q.type === 'math' ? 'decimal' : 'text'} placeholder={q.type === 'math' ? 'Your answer…' : 'Type your answer…'} value={v} disabled={locked} autoFocus autoComplete="off" onChange={e => setV(e.target.value)} />
      {q.unit && <span className="muted">{q.unit}</span>}
      {!locked && <button className="btn primary lg" disabled={!v.trim()}><Check size={18} /></button>}
    </form>
  );
}

function Open({ submit, locked }: Omit<P, 'q'>) {
  const [v, setV] = useState('');
  return (
    <div className="col">
      <textarea className="input" rows={5} placeholder="Write your answer here…" value={v} disabled={locked} onChange={e => setV(e.target.value)} />
      {!locked && <button className="btn primary" disabled={v.trim().length < 3} onClick={() => submit(v)}>Submit for teacher review</button>}
    </div>
  );
}

const PAIR_COLORS = ['#22d3ee', '#f472b6', '#fbbf24', '#a3e635', '#c084fc', '#fb923c', '#60a5fa', '#f87171'];
function Matching({ q, submit, locked }: P) {
  const pairs = q.pairs || [];
  const rights = useMemo(() => shuffle(pairs.map(p => p.right)), [q.id]);
  const [map, setMap] = useState<Record<string, string>>({});
  const [selL, setSelL] = useState<string | null>(null);
  const colorOf = (left: string) => PAIR_COLORS[pairs.findIndex(p => p.left === left) % PAIR_COLORS.length];
  const leftFor = (right: string) => Object.keys(map).find(k => map[k] === right);
  const pickRight = (r: string) => {
    if (locked || !selL) return;
    sfx.match();
    setMap(m => { const n = { ...m }; for (const k in n) if (n[k] === r) delete n[k]; n[selL] = r; return n; }); setSelL(null);
  };
  return (
    <div>
      <div className="muted small" style={{ textAlign: 'center', marginBottom: 10 }}>Tap a word on the left, then its match on the right.</div>
      <div className="grid g2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="match-col">{pairs.map(p => {
          const c = map[p.left] ? colorOf(p.left) : undefined;
          const wrong = locked && map[p.left] !== p.right;
          return <button key={p.left} disabled={locked} className={`match-btn ${selL === p.left ? 'sel' : ''}`} style={{ borderColor: locked ? (wrong ? '#fb7185' : '#4ade80') : c, boxShadow: c ? `inset 6px 0 0 ${c}` : undefined }} onClick={() => { sfx.pop(); setSelL(p.left); }}>{p.left}</button>;
        })}</div>
        <div className="match-col">{rights.map(r => {
          const l = leftFor(r); const c = l ? colorOf(l) : undefined;
          return <button key={r} disabled={locked} className="match-btn" style={{ borderColor: c, boxShadow: c ? `inset -6px 0 0 ${c}` : undefined }} onClick={() => pickRight(r)}>{r}</button>;
        })}</div>
      </div>
      {!locked && <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
        <button className="btn ghost" onClick={() => setMap({})}><RotateCcw size={16} /> Reset</button>
        <button className="btn primary lg" disabled={Object.keys(map).length < pairs.length} onClick={() => submit(map)}><Check size={18} /> Check</button>
      </div>}
      {locked && <div className="small muted mt-s" style={{ textAlign: 'center' }}>{correctText(q)}</div>}
    </div>
  );
}

function DragDrop({ q, submit, locked }: P) {
  const buckets = q.buckets || [];
  const items = useMemo(() => shuffle(buckets.flatMap(b => b.items)), [q.id]);
  const [place, setPlace] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const drop = (bucket: string, item = picked) => { if (!item || locked) return; sfx.place(); setPlace(p => ({ ...p, [item]: bucket })); setPicked(null); setOver(null); };
  const correctBucket = (it: string) => buckets.find(b => b.items.includes(it))?.name;
  const tok = (it: string) => (
    <span key={it} className={`token ${picked === it ? 'picked' : ''}`} draggable={!locked}
      style={locked ? { borderColor: place[it] === correctBucket(it) ? '#4ade80' : '#fb7185' } : undefined}
      onDragStart={(e: DragEvent) => { e.dataTransfer.setData('text/plain', it); setPicked(it); }}
      onClick={() => { if (locked) return; sfx.pop(); setPicked(picked === it ? null : it); }}>{it}</span>
  );
  return (
    <div>
      <div className="muted small" style={{ textAlign: 'center', marginBottom: 10 }}>Drag each item into a group — or tap an item, then tap a group.</div>
      <div className="drop-zone" style={{ marginBottom: 12, borderStyle: 'solid', borderColor: 'transparent', justifyContent: 'center' }}
        onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const it = e.dataTransfer.getData('text/plain'); setPlace(p => { const n = { ...p }; delete n[it]; return n; }); setPicked(null); }}>
        {items.filter(it => !place[it]).map(tok)}
        {items.every(it => place[it]) && <span className="dim small">All items placed ✨</span>}
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(buckets.length, 3)}, 1fr)` }}>
        {buckets.map(b => (
          <div key={b.name} className={`drop-zone ${over === b.name ? 'over' : ''}`} style={{ minHeight: 120, flexDirection: 'column', alignItems: 'stretch', cursor: picked ? 'pointer' : undefined }}
            onClick={() => drop(b.name)} onDragOver={e => { e.preventDefault(); setOver(b.name); }} onDragLeave={() => setOver(null)}
            onDrop={e => { e.preventDefault(); drop(b.name, e.dataTransfer.getData('text/plain')); }}>
            <b style={{ textAlign: 'center' }}>{b.name}</b>
            <div className="row wrap" style={{ gap: 8 }}>{items.filter(it => place[it] === b.name).map(tok)}</div>
          </div>
        ))}
      </div>
      {!locked && <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
        <button className="btn ghost" onClick={() => setPlace({})}><RotateCcw size={16} /> Reset</button>
        <button className="btn primary lg" disabled={items.some(it => !place[it])} onClick={() => submit(place)}><Check size={18} /> Check</button>
      </div>}
    </div>
  );
}

function Ordering({ q, submit, locked }: P) {
  const seq = q.sequence || [];
  const pool = useMemo(() => { let s = shuffle(seq.map((x, i) => ({ x, i }))); if (s.every((o, i) => o.i === i) && s.length > 1) s = [...s.slice(1), s[0]]; return s; }, [q.id]);
  const [chosen, setChosen] = useState<number[]>([]); // indexes into pool
  const words = q.type === 'word_order';
  return (
    <div>
      <div className="muted small" style={{ textAlign: 'center', marginBottom: 10 }}>Tap the {words ? 'words' : 'items'} in the correct order. Tap again to remove.</div>
      <div className={words ? 'drop-zone' : 'col'} style={words ? { justifyContent: 'center', minHeight: 70, marginBottom: 14 } : { marginBottom: 14, minHeight: 60 }}>
        {chosen.map((pi, k) => words
          ? <span key={pi} className="token" style={locked ? { borderColor: pool[pi].x === seq[k] ? '#4ade80' : '#fb7185' } : undefined} onClick={() => !locked && setChosen(c => c.filter(x => x !== pi))}>{pool[pi].x}</span>
          : <div key={pi} className="order-item" style={{ cursor: locked ? 'default' : 'pointer', borderColor: locked ? (pool[pi].x === seq[k] ? '#4ade80' : '#fb7185') : undefined }} onClick={() => !locked && setChosen(c => c.filter(x => x !== pi))}><span className="num">{k + 1}</span>{pool[pi].x}</div>)}
        {!chosen.length && <span className="dim small" style={{ alignSelf: 'center' }}>Your answer appears here</span>}
      </div>
      <div className={words ? 'row wrap' : 'col'} style={{ justifyContent: 'center' }}>
        {pool.map((o, pi) => words
          ? <span key={pi} className={`token ${chosen.includes(pi) ? 'used' : ''}`} onClick={() => { if (locked) return; sfx.place(); setChosen(c => [...c, pi]); }}>{o.x}</span>
          : <button key={pi} className="order-item" disabled={locked || chosen.includes(pi)} style={{ opacity: chosen.includes(pi) ? .3 : 1, textAlign: 'left', color: 'inherit' }} onClick={() => { sfx.place(); setChosen(c => [...c, pi]); }}>{o.x}</button>)}
      </div>
      {!locked && <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
        <button className="btn ghost" onClick={() => setChosen([])}><RotateCcw size={16} /> Reset</button>
        <button className="btn primary lg" disabled={chosen.length < seq.length} onClick={() => submit(chosen.map(i => pool[i].x))}><Check size={18} /> Check</button>
      </div>}
    </div>
  );
}

/** Standard feedback panel after answering. */
export function Feedback({ q, correct, extra }: { q: Question; correct: boolean | null; extra?: React.ReactNode }) {
  const tone = correct === null ? 'neutral' : correct ? 'ok' : 'bad';
  return (
    <div className={`feedback ${tone}`}>
      <div className="f-ico">{correct === null ? '📨' : correct ? '🎉' : '💪'}</div>
      <div className="grow">
        <b style={{ fontSize: 17 }}>{correct === null ? 'Answer saved for your teacher!' : correct ? 'Correct! Amazing!' : 'Not quite — keep going!'}</b>
        {correct === false && <div className="small mt-s">Correct answer: <b>{correctText(q)}</b></div>}
        {q.explanation && correct !== null && <div className="small mt-s muted"><Md text={q.explanation} /></div>}
        {extra}
      </div>
    </div>
  );
}
