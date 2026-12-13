import type { Activity, Db, Difficulty, Question, Student } from '../types';
import { daysBetween, todayStr } from './util';

export const levelFor = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;
export const xpForLevel = (lvl: number) => 50 * (lvl - 1) ** 2;
export function levelProgress(xp: number) {
  const l = levelFor(xp); const a = xpForLevel(l); const b = xpForLevel(l + 1);
  return { level: l, into: xp - a, needed: b - a, pct: Math.round(((xp - a) / (b - a)) * 100) };
}

export const DIFF_MULT: Record<Difficulty, number> = { easy: 1, medium: 1.5, hard: 2 };
export const MISSION_GOAL = 2;

export interface BadgeDef { id: string; name: string; icon: string; desc: string; test: (s: Student, acts: Activity[], db: Db) => boolean }

const subjectCorrect = (acts: Activity[], db: Db, re: RegExp) => {
  const ids = new Set(db.subjects.filter(s => re.test(s.name)).map(s => s.id));
  const topicIds = new Set(db.topics.filter(t => ids.has(t.subjectId)).map(t => t.id));
  return acts.flatMap(a => a.answers).filter(x => x.correct && topicIds.has(x.topicId)).length;
};

export const BADGES: BadgeDef[] = [
  { id: 'first_step', name: 'First Launch', icon: '🚀', desc: 'Complete your first activity.', test: (_s, a) => a.length >= 1 },
  { id: 'quiz_master', name: 'Quiz Master', icon: '🏆', desc: 'Score 80%+ on 5 activities.', test: (_s, a) => a.filter(x => x.total >= 3 && x.correct / x.total >= 0.8).length >= 5 },
  { id: 'word_wizard', name: 'Word Wizard', icon: '🪄', desc: 'Get 30 language answers right.', test: (_s, a, db) => subjectCorrect(a, db, /english|arabic|hebrew|french|language|spelling|vocab/i) >= 30 },
  { id: 'math_champion', name: 'Math Champion', icon: '🧮', desc: 'Get 30 math answers right.', test: (_s, a, db) => subjectCorrect(a, db, /math/i) >= 30 },
  { id: 'brain_explorer', name: 'Brain Explorer', icon: '🧭', desc: 'Practise in 3 different subjects.', test: (_s, a) => new Set(a.map(x => x.subjectId).filter(Boolean)).size >= 3 },
  { id: 'perfect_score', name: 'Perfect Score', icon: '💯', desc: '100% on an activity with 5+ questions.', test: (_s, a) => a.some(x => x.total >= 5 && x.correct === x.total) },
  { id: 'daily_hero', name: 'Daily Hero', icon: '🦸', desc: 'Complete 3 daily missions.', test: s => (s.missionsDone ?? 0) >= 3 },
  { id: 'comeback', name: 'Comeback Star', icon: '📈', desc: 'Beat your own best score.', test: (_s, a) => a.some(x => x.improved) },
  { id: 'on_fire', name: 'On Fire', icon: '🔥', desc: 'Keep a 7-day learning streak.', test: s => s.streak >= 7 },
  { id: 'challenger', name: 'Friendly Rival', icon: '🤝', desc: 'Play 5 two-player games.', test: (_s, a) => a.filter(x => x.opponentId).length >= 5 },
  { id: 'learning_legend', name: 'Learning Legend', icon: '👑', desc: 'Reach level 10.', test: s => levelFor(s.xp) >= 10 },
];

/** XP for one finished activity. Rewards effort, accuracy, difficulty and improvement – not just winning. */
export function computeXp(args: { answers: { correct: boolean | null; q?: Question }[]; won?: boolean; improved?: boolean; duo?: boolean }) {
  let xp = 10; // finishing always earns something
  const lines: string[] = ['+10 for finishing'];
  let c = 0;
  for (const a of args.answers) if (a.correct) c += Math.round(8 * DIFF_MULT[a.q?.difficulty ?? 'easy']);
  if (c) { xp += c; lines.push(`+${c} for correct answers`); }
  if (args.improved) { xp += 25; lines.push('+25 personal best!'); }
  if (args.won) { xp += 20; lines.push('+20 for winning'); }
  else if (args.duo) { xp += 10; lines.push('+10 for a great match'); }
  return { xp, lines };
}

/** Apply an activity to a student: XP, streak, daily mission, badges. Returns updated student + notes. */
export function applyActivity(st: Student, act: Activity, db: Db) {
  const s: Student = structuredClone(st);
  const notes: string[] = [];
  const today = todayStr();
  // streak
  if (s.lastActiveDay !== today) {
    const gap = s.lastActiveDay ? daysBetween(s.lastActiveDay, today) : 99;
    s.streak = gap === 1 ? s.streak + 1 : 1;
    s.lastActiveDay = today;
    const bonus = 5 * Math.min(s.streak, 10);
    act.xp += bonus; notes.push(`🔥 Day ${s.streak} streak: +${bonus} XP`);
  }
  // daily mission
  if (!s.mission || s.mission.day !== today) s.mission = { day: today, done: 0, goal: MISSION_GOAL, claimed: false };
  s.mission.done += 1;
  if (!s.mission.claimed && s.mission.done >= s.mission.goal) {
    s.mission.claimed = true; s.missionsDone = (s.missionsDone ?? 0) + 1; act.xp += 50; notes.push('🎯 Daily mission complete: +50 XP');
  }
  s.xp = Math.max(0, s.xp + act.xp);
  const acts = [...db.activity.filter(a => a.studentId === s.id), act];
  for (const b of BADGES) {
    if (!s.badges.some(x => x.id === b.id) && b.test(s, acts, db)) { s.badges.push({ id: b.id, at: Date.now() }); notes.push(`${b.icon} New badge: ${b.name}`); }
  }
  return { student: s, notes };
}

export function bestPrevious(db: Db, studentId: string, refId?: string) {
  if (!refId) return null;
  const prev = db.activity.filter(a => a.studentId === studentId && a.refId === refId && a.total);
  return prev.length ? Math.max(...prev.map(a => a.correct / a.total)) : null;
}
