import { askConfirm } from '../components/confirm';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X, Sparkles } from 'lucide-react';
import type { Question } from '../types';
import { QuestionView, Feedback } from './QuestionView';
import { useFinish, ResultScreen, playRewards, type FinishResult } from './finish';
import { useStore } from '../store';
import { Bar } from '../components/ui';
import { explainMistake } from '../lib/ai';
import { sfx } from '../lib/sound';
import { fmtTime } from '../lib/util';
import type { Answer } from './grading';

export interface RunConfig {
  title: string; questions: Question[]; refId?: string; kind: 'exercise' | 'test'; subjectId?: string;
  timePerQuestion?: number; totalMinutes?: number; showHints?: boolean;
}

/** Runs an exercise set or test using the shared QuestionView. */
export function PracticeRunner({ cfg, onExit }: { cfg: RunConfig; onExit: () => void }) {
  const { me, db } = useStore();
  const finish = useFinish();
  const [i, setI] = useState(0);
  const [log, setLog] = useState<{ q: Question; correct: boolean | null; given?: string }[]>([]);
  const [current, setCurrent] = useState<{ correct: boolean | null; given: string } | null>(null);
  const [res, setRes] = useState<FinishResult | null>(null);
  const [left, setLeft] = useState(cfg.timePerQuestion || 0);
  const [totalLeft, setTotalLeft] = useState((cfg.totalMinutes || 0) * 60);
  const [why, setWhy] = useState<{ text: string; demo: boolean } | 'loading' | null>(null);
  const start = useRef(Date.now());
  const isTest = cfg.kind === 'test';
  const q = cfg.questions[i];

  const answer = (a: Answer, correct: boolean | null) => {
    if (current) return;
    correct === null ? sfx.click() : correct ? sfx.correct() : sfx.wrong();
    const given = typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a ?? '');
    setCurrent({ correct, given });
    setLog(l => [...l, { q, correct, given }]);
    if (isTest) setTimeout(() => next([...log, { q, correct, given }]), 450);
  };

  const done = async (final: typeof log) => {
    if (!me) return;
    const r = await finish({ studentId: me.id, kind: cfg.kind, refId: cfg.refId, title: cfg.title, subjectId: cfg.subjectId, answers: final, seconds: (Date.now() - start.current) / 1000 });
    r.correct >= r.total * 0.8 ? sfx.win() : sfx.lose();
    playRewards(r.notes, 1.1);
    setRes(r);
  };

  const next = (final = log) => {
    setWhy(null);
    if (i + 1 >= cfg.questions.length) { done(final); return; }
    setCurrent(null); setI(i + 1); setLeft(cfg.timePerQuestion || 0);
  };

  // per-question timer
  useEffect(() => {
    if (!cfg.timePerQuestion || current || res) return;
    if (left <= 0) { answer(null, q.type === 'open' ? null : false); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t);
  }, [left, current, res]);
  useEffect(() => { if (cfg.timePerQuestion && !current && !res && left > 0 && left <= 5) left <= 3 ? sfx.tickUrgent() : sfx.tick(); }, [left]);
  // whole-test timer
  useEffect(() => {
    if (!cfg.totalMinutes || res) return;
    if (totalLeft <= 0) { const rest = cfg.questions.slice(log.length).map(q => ({ q, correct: q.type === 'open' ? null : false as boolean | null })); done([...log, ...rest]); return; }
    const t = setTimeout(() => setTotalLeft(s => s - 1), 1000); return () => clearTimeout(t);
  }, [totalLeft, res]);

  if (!me) return null;
  if (!cfg.questions.length) return <div className="card"><p>This activity has no questions yet.</p><button className="btn mt" onClick={onExit}>Back</button></div>;
  if (res) return <ResultScreen title={isTest ? 'Test complete!' : 'Practice complete!'} res={res} onExit={onExit} review={log} studentXp={db.students.find(s => s.id === me.id)?.xp} onAgain={() => { setI(0); setLog([]); setCurrent(null); setRes(null); setLeft(cfg.timePerQuestion || 0); setTotalLeft((cfg.totalMinutes || 0) * 60); start.current = Date.now(); }} />;

  const tp = cfg.timePerQuestion ? (left / cfg.timePerQuestion) * 100 : 0;
  return (
    <div className="q-wrap">
      <div className="row between mb">
        <button className="btn icon ghost" onClick={async () => (await askConfirm('Leave this activity? Progress will not be saved.')) && onExit()} aria-label="Quit"><X /></button>
        <div className="grow"><div className="row between small muted" style={{ marginBottom: 6 }}><b>{cfg.title}</b><span>Question {i + 1} / {cfg.questions.length}</span></div><Bar value={((i + (current ? 1 : 0)) / cfg.questions.length) * 100} tone="cyan" /></div>
        {cfg.totalMinutes ? <span className="hud-pill">⏳ {fmtTime(totalLeft)}</span> : null}
        {cfg.timePerQuestion ? <div className="timer-ring" style={{ '--p': tp, '--tc': left <= 5 ? '#f43f5e' : '#22d3ee' } as React.CSSProperties}>{left}</div> : null}
      </div>
      <div className="card glow q-card">
        <div className="row between mb"><span className="chip violet">{q.difficulty}</span>{isTest && <span className="chip warn">Test mode · results at the end</span>}</div>
        <QuestionView q={q} onAnswer={answer} locked={!!current} allowHint={cfg.showHints !== false && !isTest} />
        {current && !isTest && <Feedback q={q} correct={current.correct} extra={current.correct === false && (
          <div className="mt-s">
            {why === null && <button className="btn sm" onClick={async () => { setWhy('loading'); setWhy(await explainMistake(db, q, current.given)); }}><Sparkles size={15} /> Why was I wrong?</button>}
            {why === 'loading' && <span className="small muted">Thinking…</span>}
            {why && why !== 'loading' && <div className="small mt-s">🦉 {why.text}{why.demo && <span className="tiny dim"> (demo mode – teacher's explanation)</span>}</div>}
          </div>
        )} />}
        {current && !isTest && <div className="row end mt"><button className="btn primary lg" onClick={() => next()} autoFocus>{i + 1 >= cfg.questions.length ? 'See results' : 'Next'} <ArrowRight size={18} /></button></div>}
      </div>
    </div>
  );
}
