import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useStore } from '../store';
import { Field, Mascot, Md } from '../components/ui';
import { aiStatus, tutorReply, type AiStatus, type ChatMsg } from '../lib/ai';
import { weakTopics } from '../lib/analytics';

const QUICK = [
  { icon: '📖', label: 'Explain this topic', text: 'Explain this topic to me.' },
  { icon: '🪶', label: 'Make it simpler', text: 'Can you explain it in a simpler way?' },
  { icon: '✨', label: 'Give me an example', text: 'Give me an example.' },
  { icon: '💡', label: 'Give me a hint', text: 'Give me a hint for a practice question.' },
  { icon: '📝', label: 'Quiz me', text: 'Create a short practice quiz for me.' },
  { icon: '🎯', label: 'What should I revise?', text: 'What should I revise next?' },
];

export function TutorPage() {
  const { db, me, toast } = useStore();
  const [params] = useSearchParams();
  const initialTopic = params.get('topic') || db.topics.find(t => db.subjects.some(s => s.id === t.subjectId && !s.archived))?.id || '';
  const [topicId, setTopicId] = useState(initialTopic);
  const topic = db.topics.find(t => t.id === topicId);
  const [subjectId, setSubjectId] = useState(topic?.subjectId ?? '');
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { aiStatus().then(setStatus); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, busy]);
  useEffect(() => { setMsgs([{ role: 'assistant', content: topic ? `Hi ${me!.name}! 👋 I'm Nova, your alien tutor 👽, here to help with **${topic.title}**. Ask me anything about it, or tap a quick action below.` : 'Choose a topic so I know what to help with!' }]); }, [topicId]);

  const send = async (text: string) => {
    if (!text.trim() || busy || !topic) return;
    if (/revise|what should i/i.test(text)) {
      const w = weakTopics(db, me!.id, 3);
      setMsgs(m => [...m, { role: 'user', content: text }, { role: 'assistant', content: w.length ? `Based on your results, I'd revise:\n\n${w.map(x => `• **${x.topic.title}** — ${x.acc === null ? 'not practised yet' : `${x.acc}% accuracy`}`).join('\n')}\n\nOpen **Practice → Weak spots** for a workout! 💪` : 'You\'re doing brilliantly across your topics! Try a harder game or a Boss Battle. 👾' }]);
      setInput(''); return;
    }
    const history: ChatMsg[] = [...msgs, { role: 'user', content: text }];
    setMsgs(history); setInput(''); setBusy(true);
    try { const r = await tutorReply(db, [topic.id], history.filter((_, i) => i > 0).slice(-12), me!.name); setMsgs(m => [...m, r]); }
    catch (e) { toast((e as Error).message, 'err'); setMsgs(m => [...m, { role: 'assistant', content: 'Sorry, I couldn\'t reach the AI service just now. Please try again in a moment.' }]); }
    setBusy(false);
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div className="row between wrap">
        <div><h1>👽 AI Tutor</h1><p className="muted">Answers come from your teacher's lessons for the topic you pick.</p></div>
        {status && (status.mode === 'live' ? <span className="chip ok">● AI connected</span> : <span className="chip warn" title={status.reason}>🧪 Demo mode — answers built from teacher notes</span>)}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(220px, 280px) minmax(0,1fr)', gap: 16 }} data-tutor>
        <div className="card col tutor-side" style={{ alignItems: 'center' }}>
          <Mascot size={150} mood={busy ? 'think' : 'happy'} />
          <Field label="Subject" style={{ width: '100%' }}><select className="input" value={subjectId} onChange={e => { setSubjectId(e.target.value); const t = db.topics.find(x => x.subjectId === e.target.value); setTopicId(t?.id ?? ''); }}>{db.subjects.filter(s => !s.archived).map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</select></Field>
          <Field label="Topic" style={{ width: '100%' }}><select className="input" value={topicId} onChange={e => setTopicId(e.target.value)}>{db.topics.filter(t => t.subjectId === subjectId).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
          <div className="col tutor-quick" style={{ width: '100%', gap: 8 }}>{QUICK.map(q => <button key={q.label} className="btn sm" style={{ justifyContent: 'flex-start' }} disabled={busy || !topic} onClick={() => send(q.text)}>{q.icon} {q.label}</button>)}</div>
        </div>
        <div className="card glow col" style={{ minHeight: 'min(520px, 70vh)', maxHeight: 'calc(100vh - 220px)' }}>
          <div className="chat grow">
            {msgs.map((m, i) => <div key={i} className={`msg ${m.role}`}><Md text={m.content} /></div>)}
            {busy && <div className="msg assistant typing"><span /><span /><span /></div>}
            <div ref={end} />
          </div>
          <form className="row" onSubmit={e => { e.preventDefault(); send(input); }}>
            <input className="input grow" placeholder={topic ? `Ask me anything about ${topic.title}…` : 'Pick a topic first'} value={input} onChange={e => setInput(e.target.value)} disabled={!topic} />
            <button className="btn primary icon" style={{ width: 46, height: 46 }} disabled={busy || !input.trim()} aria-label="Send"><Send size={18} /></button>
          </form>
        </div>
      </div>
      <style>{`@media (max-width: 760px){ [data-tutor]{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
