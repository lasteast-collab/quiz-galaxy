import { useCallback, type ReactNode } from 'react';
import type { Activity, Question } from '../types';
import { useStore } from '../store';
import { bestPrevious, computeXp, levelFor, levelProgress } from '../lib/xp';
import { sfx } from '../lib/sound';
import { Bar, Confetti, Mascot, Ring } from '../components/ui';
import { correctText } from './grading';

export interface FinishArgs {
  studentId: string; kind: Activity['kind']; refId?: string; title: string; subjectId?: string;
  answers: { q: Question; correct: boolean | null; given?: string }[]; score?: number; seconds: number;
  won?: boolean; opponentId?: string; duo?: boolean;
}
export interface FinishResult { xp: number; lines: string[]; notes: string[]; correct: number; total: number; improved: boolean }

/** Shared "end of activity" pipeline for exercises, tests and all games. */
export function useFinish() {
  const { db, record } = useStore();
  return useCallback(async (a: FinishArgs): Promise<FinishResult> => {
    const graded = a.answers.filter(x => x.correct !== null);
    const correct = graded.filter(x => x.correct).length; const total = graded.length;
    const prev = bestPrevious(db, a.studentId, a.refId);
    const improved = prev !== null && total > 0 && correct / total > prev;
    const { xp, lines } = computeXp({ answers: a.answers, won: a.won, improved, duo: a.duo });
    const before = db.students.find(s => s.id === a.studentId)?.xp ?? 0;
    const { activity, notes } = await record({
      studentId: a.studentId, kind: a.kind, refId: a.refId, title: a.title, subjectId: a.subjectId,
      score: a.score ?? correct, correct, total, seconds: Math.round(a.seconds), xp,
      answers: a.answers.map(x => ({ questionId: x.q.id, topicId: x.q.topicId, correct: x.correct })),
      opponentId: a.opponentId, won: a.won, improved,
      openAnswers: a.answers.filter(x => x.q.type === 'open' && x.given).map(x => ({ questionId: x.q.id, text: x.given! })),
    });
    const lvl = levelFor(before + activity.xp);
    if (lvl > levelFor(before)) notes.unshift(`⬆️ Level up! Level ${lvl}`);
    return { xp: activity.xp, lines, notes, correct, total, improved };
  }, [db, record]);
}

/** Celebrate rewards one after another: streak, mission, badge, level-up. */
export function playRewards(notes: string[], startDelay = 0.8) {
  const seq: (() => void)[] = [];
  if (notes.some(n => n.includes('streak'))) seq.push(sfx.streak);
  if (notes.some(n => n.includes('mission'))) seq.push(sfx.coin);
  if (notes.some(n => n.includes('badge'))) seq.push(sfx.badge);
  if (notes.some(n => n.includes('Level up'))) seq.push(sfx.levelUp);
  seq.forEach((f, i) => setTimeout(f, (startDelay + i * 0.9) * 1000));
}

export function ResultScreen({ title, res, onAgain, onExit, review, extra, studentXp }: {
  title: ReactNode; res: FinishResult; onAgain?: () => void; onExit: () => void; review?: { q: Question; correct: boolean | null }[]; extra?: ReactNode; studentXp?: number;
}) {
  const p = res.total ? Math.round((res.correct / res.total) * 100) : 100;
  const great = p >= 80; const lp = studentXp !== undefined ? levelProgress(studentXp) : null;
  return (
    <div className="card glow result-hero fade-in" style={{ maxWidth: 760, margin: '0 auto' }}>
      {great && <Confetti />}
      <div className="row" style={{ justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
        <Mascot size={120} mood={great ? 'wow' : p >= 50 ? 'happy' : 'think'} wave={great} />
        <div>
          <h2 style={{ fontSize: 30 }}>{title}</h2>
          <p className="muted mt-s">{great ? 'Outstanding work! 🌟' : p >= 50 ? 'Nice effort — you\'re improving! 🚀' : 'Every mistake is a step forward. Try again! 💪'}</p>
          {res.improved && <span className="chip ok mt-s">📈 New personal best!</span>}
        </div>
        <Ring value={p} label={`${res.correct}/${res.total} correct`} />
      </div>
      {extra}
      <div className="card mt" style={{ textAlign: 'left', background: 'rgba(255,255,255,.04)' }}>
        <div className="row between"><b style={{ fontSize: 22 }} className="grad-text">+{res.xp} XP</b>{lp && <span className="chip violet">Level {lp.level}</span>}</div>
        {lp && <div className="mt-s"><Bar value={lp.pct} /></div>}
        <div className="row wrap mt-s" style={{ gap: 6 }}>{[...res.lines, ...res.notes].map((l, i) => <span key={i} className="chip">{l}</span>)}</div>
      </div>
      {review && review.length > 0 && (
        <details className="mt" style={{ textAlign: 'left' }}>
          <summary className="btn sm ghost">Review answers</summary>
          <div className="list mt-s">{review.map(({ q, correct }, i) => (
            <div key={i} className="list-item"><span>{correct === null ? '📨' : correct ? '✅' : '❌'}</span><div className="grow"><b className="small">{q.prompt || q.text?.replace(/\[\[(.+?)\]\]/g, '___')}</b><div className="tiny muted">{correctText(q)}</div></div></div>
          ))}</div>
        </details>
      )}
      <div className="row mt" style={{ justifyContent: 'center' }}>
        {onAgain && <button className="btn hot lg" onClick={onAgain}>Play again</button>}
        <button className="btn lg" onClick={onExit}>Done</button>
      </div>
    </div>
  );
}
