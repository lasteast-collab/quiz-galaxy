import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Db, Game, Question, Student, VocabItem } from '../types';
import { QuestionView } from '../engine/QuestionView';
import { correctText, type Answer } from '../engine/grading';
import { DIFF_MULT } from '../lib/xp';
import { shuffle } from '../lib/util';
import { sfx } from '../lib/sound';
import { Avatar } from '../components/ui';

/* ───────────── Shared game engine: every template is built from these pieces. ───────────── */

export type Player = Pick<Student, 'id' | 'name' | 'avatar' | 'color'>;
export interface PlayerResult { player: Player; answers: { q: Question; correct: boolean | null }[]; score: number }
export interface GameProps { game: Game; deck: Question[]; vocab: VocabItem[]; players: Player[]; onDone: (r: PlayerResult[]) => void; preview?: boolean }

const DIFF_ORDER = { easy: 0, medium: 1, hard: 2 } as const;

export function buildDeck(db: Db, game: Game, opts: { sortByDifficulty?: boolean; limit?: number } = {}) {
  let pool = game.questionIds.length ? game.questionIds.map(id => db.questions.find(q => q.id === id)).filter(Boolean) as Question[] : db.questions.filter(q => game.topicIds.includes(q.topicId));
  pool = pool.filter(q => q.type !== 'open');
  if (game.settings.difficulty !== 'mixed') { const f = pool.filter(q => q.difficulty === game.settings.difficulty); if (f.length >= 3) pool = f; }
  pool = shuffle(pool);
  if (opts.sortByDifficulty) pool.sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
  return pool.slice(0, opts.limit ?? Math.max(1, game.settings.numQuestions));
}

export function buildVocab(db: Db, game: Game): VocabItem[] {
  const out: VocabItem[] = [];
  for (const t of db.topics.filter(t => game.topicIds.includes(t.id))) out.push(...t.vocabulary.filter(v => v.term && v.definition));
  const qs = game.questionIds.length ? db.questions.filter(q => game.questionIds.includes(q.id)) : db.questions.filter(q => game.topicIds.includes(q.topicId));
  for (const q of qs) {
    if (q.type === 'matching') out.push(...(q.pairs || []).map(p => ({ term: p.left, definition: p.right })));
    if ((q.type === 'short') && q.accepted?.[0]) out.push({ term: q.accepted[0], definition: q.prompt });
    if (q.type === 'math' && q.numeric !== undefined) out.push({ term: String(q.numeric), definition: q.prompt });
    if ((q.type === 'mcq') && q.options && (q.options[q.correctIndex ?? 0]?.length ?? 99) <= 22) out.push({ term: q.options[q.correctIndex ?? 0], definition: q.prompt });
  }
  const seen = new Set<string>();
  return shuffle(out.filter(v => { const k = v.term.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }));
}

export function pointsFor(game: Game, q: Question, correct: boolean | null, secsLeft?: number) {
  const s = game.settings;
  if (!correct) return correct === false ? -s.pointsWrong : 0;
  let p = Math.round(s.pointsCorrect * DIFF_MULT[q.difficulty]);
  if (s.speedBonus && s.timePerQuestion && secsLeft !== undefined) p += Math.round(s.pointsCorrect * 0.5 * (secsLeft / s.timePerQuestion));
  return p;
}

/** Per-question countdown. Returns seconds left; calls onExpire at 0. */
export function useCountdown(seconds: number, active: boolean, key: unknown, onExpire: () => void) {
  const [left, setLeft] = useState(seconds);
  const cb = useRef(onExpire); cb.current = onExpire;
  useEffect(() => setLeft(seconds), [key, seconds]);
  useEffect(() => {
    if (!seconds || !active) return;
    if (left <= 0) { cb.current(); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t);
  }, [left, active, seconds]);
  return left;
}

/** Game clock for the whole game (duration in minutes, 0 = none). */
export function useGameClock(minutes: number, onEnd: () => void) {
  const [left, setLeft] = useState(minutes * 60);
  const cb = useRef(onEnd); cb.current = onEnd;
  useEffect(() => { if (!minutes) return; if (left <= 0) { cb.current(); return; } const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t); }, [left, minutes]);
  return minutes ? left : null;
}

/** Score keeping for 1–2 players with turn rotation (refs keep results in sync for onDone). */
export function usePlayers(players: Player[]) {
  const sRef = useRef<number[]>(players.map(() => 0));
  const aRef = useRef<PlayerResult['answers'][]>(players.map(() => []));
  const [turn, setTurn] = useState(0);
  const [, force] = useState(0);
  const add = (pi: number, q: Question | null, correct: boolean | null, pts: number) => {
    sRef.current = sRef.current.map((v, i) => i === pi ? Math.max(0, v + pts) : v);
    if (q) aRef.current = aRef.current.map((v, i) => i === pi ? [...v, { q, correct }] : v);
    force(x => x + 1);
  };
  const nextTurn = () => setTurn(t => (t + 1) % players.length);
  const results = (): PlayerResult[] => players.map((p, i) => ({ player: p, score: sRef.current[i], answers: aRef.current[i] }));
  return { scores: sRef.current, answers: aRef.current, turn, setTurn, add, nextTurn, results };
}

/** A question inside a game: QuestionView + timer + short feedback, then "Continue". */
export function QuestionPanel({ q, game, onResolved, label, compact }: { q: Question; game: Game; label?: ReactNode; compact?: boolean; onResolved: (correct: boolean | null, secsLeft: number) => void }) {
  const [state, setState] = useState<{ correct: boolean | null; left: number } | null>(null);
  const limit = game.settings.timePerQuestion;
  const left = useCountdown(limit, !state, q.id, () => resolve(false));
  useEffect(() => setState(null), [q.id]);
  useEffect(() => { if (limit && !state && left > 0 && left <= 5 && game.settings.sound) left <= 3 ? sfx.tickUrgent() : sfx.tick(); }, [left]);
  function resolve(correct: boolean | null) {
    if (state) return;
    if (game.settings.sound) correct ? sfx.correct() : sfx.wrong();
    setState({ correct, left });
  }
  return (
    <div className="card q-card fade-in" style={{ background: 'rgba(10,8,40,.55)' }}>
      <div className="row between" style={{ marginBottom: 6 }}>
        <div>{label}</div>
        <div className="row">{<span className="chip violet">{q.difficulty}</span>}{limit > 0 && !state && <div className="timer-ring" style={{ '--p': (left / limit) * 100, '--tc': left <= 5 ? '#f43f5e' : '#22d3ee' } as CSSProperties}>{left}</div>}</div>
      </div>
      <QuestionView q={q} compact={compact} locked={!!state} onAnswer={(_a: Answer, c) => resolve(c)} />
      {state && (
        <div className={`feedback ${state.correct ? 'ok' : 'bad'}`}>
          <div className="f-ico">{state.correct ? '🎉' : '💥'}</div>
          <div className="grow"><b>{state.correct ? 'Correct!' : left <= 0 && limit ? 'Time\'s up!' : 'Not this time!'}</b>{!state.correct && <div className="small">Answer: <b>{correctText(q)}</b></div>}{q.explanation && <div className="small muted">{q.explanation}</div>}</div>
          <button className="btn primary" autoFocus onClick={() => onResolved(state.correct, state.left)}>Continue →</button>
        </div>
      )}
    </div>
  );
}

export function Scoreboard({ players, scores, turn, extra }: { players: Player[]; scores: number[]; turn?: number; extra?: (i: number) => ReactNode }) {
  if (players.length === 1) return <div className="row" style={{ justifyContent: 'center' }}><div className="player-card"><Avatar s={players[0]} /><b>{players[0].name}</b><span className="score-badge">{scores[0]}</span>{extra?.(0)}</div></div>;
  return (
    <div className="row" style={{ justifyContent: 'center', gap: 'clamp(10px,4vw,40px)' }}>
      {players.map((p, i) => <div key={p.id} style={{ display: 'contents' }}>
        {i === 1 && <div className="vs">VS</div>}
        <div className={`player-card ${turn === i ? 'turn' : ''}`}><Avatar s={p} size="lg" /><b>{p.name}</b><span className="score-badge" style={i ? { background: 'linear-gradient(135deg,#0ea5e9,#2563eb)' } : undefined}>{scores[i]}</span>{extra?.(i)}{turn === i && <span className="chip cyan tiny">Your turn!</span>}</div>
      </div>)}
    </div>
  );
}

export function NotEnough({ what, onDone }: { what: string; onDone: () => void }) {
  return <div className="empty"><div className="e-ico">🧩</div><b>Not enough content for this game</b><div className="small mt-s">{what}</div><button className="btn mt" onClick={onDone}>Back</button></div>;
}
