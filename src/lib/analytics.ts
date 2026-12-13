import type { Activity, Db } from '../types';
import { todayStr } from './util';

export const actsOf = (db: Db, sid: string) => db.activity.filter(a => a.studentId === sid && a.kind !== 'xp_adjust');

export function topicStats(db: Db, sid: string) {
  const m = new Map<string, { correct: number; total: number }>();
  for (const a of actsOf(db, sid)) for (const x of a.answers) {
    if (x.correct === null || !x.topicId) continue;
    const s = m.get(x.topicId) ?? { correct: 0, total: 0 }; s.total++; if (x.correct) s.correct++; m.set(x.topicId, s);
  }
  return db.topics.map(t => { const s = m.get(t.id) ?? { correct: 0, total: 0 }; return { topic: t, ...s, acc: s.total ? Math.round((s.correct / s.total) * 100) : null }; });
}

/** Mastery = share of the subject's questions this student has answered correctly at least once. */
export function subjectMastery(db: Db, sid: string, subjectId: string) {
  const qs = db.questions.filter(q => q.subjectId === subjectId && q.type !== 'open');
  if (!qs.length) return 0;
  const ok = new Set(actsOf(db, sid).flatMap(a => a.answers).filter(x => x.correct).map(x => x.questionId));
  return Math.round((qs.filter(q => ok.has(q.id)).length / qs.length) * 100);
}
export function topicMastery(db: Db, sid: string, topicId: string) {
  const qs = db.questions.filter(q => q.topicId === topicId && q.type !== 'open');
  if (!qs.length) return 0;
  const ok = new Set(actsOf(db, sid).flatMap(a => a.answers).filter(x => x.correct).map(x => x.questionId));
  return Math.round((qs.filter(q => ok.has(q.id)).length / qs.length) * 100);
}

export function subjectAccuracy(db: Db, sid: string) {
  const ts = topicStats(db, sid);
  return db.subjects.filter(s => !s.archived).map(s => {
    const rows = ts.filter(t => t.topic.subjectId === s.id); const c = rows.reduce((n, r) => n + r.correct, 0); const t = rows.reduce((n, r) => n + r.total, 0);
    return { subject: s, correct: c, total: t, acc: t ? Math.round((c / t) * 100) : 0 };
  });
}

/** Topics needing practice: lowest accuracy (with data), then never-practised topics. */
export function weakTopics(db: Db, sid: string, n = 4) {
  const active = new Set(db.subjects.filter(s => !s.archived).map(s => s.id));
  const ts = topicStats(db, sid).filter(t => active.has(t.topic.subjectId) && db.questions.some(q => q.topicId === t.topic.id));
  const tried = ts.filter(t => t.total >= 2 && (t.acc ?? 100) < 80).sort((a, b) => (a.acc ?? 0) - (b.acc ?? 0));
  const untried = ts.filter(t => t.total === 0);
  return [...tried, ...untried].slice(0, n);
}

export function mistakes(db: Db, sid: string) {
  const last = new Map<string, boolean>();
  for (const a of actsOf(db, sid).sort((x, y) => x.at - y.at)) for (const x of a.answers) if (x.correct !== null) last.set(x.questionId, x.correct);
  return db.questions.filter(q => last.get(q.id) === false);
}

export function xpByDay(db: Db, sid: string, days = 14) {
  const out: { day: string; xp: number; minutes: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); const k = todayStr(d);
    const acts = db.activity.filter(a => a.studentId === sid && todayStr(new Date(a.at)) === k);
    out.push({ day: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }), xp: acts.reduce((n, a) => n + a.xp, 0), minutes: Math.round(acts.reduce((n, a) => n + a.seconds, 0) / 60) });
  }
  return out;
}

export function weekStart(d = new Date()) { const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - day); return x.getTime(); }
export const weeklyXp = (db: Db, sid: string) => db.activity.filter(a => a.studentId === sid && a.at >= weekStart()).reduce((n, a) => n + a.xp, 0);

export function totals(db: Db, sid: string) {
  const acts = actsOf(db, sid); const ans = acts.flatMap(a => a.answers).filter(x => x.correct !== null);
  const correct = ans.filter(x => x.correct).length;
  return { activities: acts.length, answered: ans.length, correct, wrong: ans.length - correct, acc: ans.length ? Math.round((correct / ans.length) * 100) : 0, minutes: Math.round(acts.reduce((n, a) => n + a.seconds, 0) / 60), games: acts.filter(a => a.kind === 'game' || a.kind === 'battle').length, tests: acts.filter(a => a.kind === 'test').length };
}

export const activityIcon = (a: Activity) => ({ exercise: '✏️', test: '📝', game: '🎮', battle: '⚔️', xp_adjust: '🎖️' })[a.kind];

export function bestScore(db: Db, sid: string, refId: string) {
  const xs = db.activity.filter(a => a.studentId === sid && a.refId === refId);
  return xs.length ? Math.max(...xs.map(a => a.score)) : null;
}
export function bestPct(db: Db, sid: string, refId: string) {
  const xs = db.activity.filter(a => a.studentId === sid && a.refId === refId && a.total);
  return xs.length ? Math.max(...xs.map(a => Math.round((a.correct / a.total) * 100))) : null;
}
