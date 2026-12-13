import type { GameTemplate } from '../types';

export interface TemplateMeta {
  id: GameTemplate; name: string; icon: string; tagline: string; desc: string; grad: string;
  supportsDuo: boolean; source: 'questions' | 'vocab' | 'both';
}

export const TEMPLATES: TemplateMeta[] = [
  { id: 'quiz_battle', name: 'Quiz Battle', icon: '⚔️', tagline: 'Compete together!', desc: 'Take turns answering. Fast, correct answers earn speed bonuses. Highest score wins.', grad: 'linear-gradient(160deg,#7c3aed,#312e81)', supportsDuo: true, source: 'questions' },
  { id: 'memory_match', name: 'Memory Match', icon: '🃏', tagline: 'Find the pairs!', desc: 'Flip cards to match words with meanings or questions with answers.', grad: 'linear-gradient(160deg,#0ea5e9,#4338ca)', supportsDuo: true, source: 'vocab' },
  { id: 'escape_room', name: 'Escape Room', icon: '🚪', tagline: 'Solve & escape!', desc: 'Every correct answer opens a lock. Open them all before time runs out.', grad: 'linear-gradient(160deg,#1e3a8a,#0f172a)', supportsDuo: true, source: 'questions' },
  { id: 'knowledge_race', name: 'Knowledge Race', icon: '🏎️', tagline: 'Be the first!', desc: 'Correct answers drive your car forward. First to the finish line wins.', grad: 'linear-gradient(160deg,#dc2626,#7c2d12)', supportsDuo: true, source: 'questions' },
  { id: 'lucky_wheel', name: 'Lucky Wheel', icon: '🎡', tagline: 'Spin & win!', desc: 'Spin the wheel for a topic, a bonus or double points — then answer!', grad: 'linear-gradient(160deg,#f59e0b,#db2777)', supportsDuo: true, source: 'questions' },
  { id: 'brain_jeopardy', name: 'Brain Jeopardy', icon: '🧠', tagline: 'Choose a category!', desc: 'Pick a category and a value. Harder questions are worth more points.', grad: 'linear-gradient(160deg,#2563eb,#1e1b4b)', supportsDuo: true, source: 'questions' },
  { id: 'word_master', name: 'Word Master', icon: '🔤', tagline: 'Unscramble it!', desc: 'Read the clue, then rebuild the word from scrambled letters.', grad: 'linear-gradient(160deg,#16a34a,#065f46)', supportsDuo: true, source: 'vocab' },
  { id: 'survival', name: 'Survival Mode', icon: '❤️‍🔥', tagline: 'How long can you last?', desc: 'Keep answering until you run out of lives. Beat your record!', grad: 'linear-gradient(160deg,#e11d48,#4c0519)', supportsDuo: false, source: 'questions' },
  { id: 'boss_battle', name: 'Boss Battle', icon: '👾', tagline: 'Defeat the boss!', desc: 'Questions get harder as you go. Every correct answer damages the boss.', grad: 'linear-gradient(160deg,#9333ea,#701a75)', supportsDuo: true, source: 'questions' },
  { id: 'mystery_challenge', name: 'Mystery Challenge', icon: '🎁', tagline: 'Open the boxes!', desc: 'Open mystery boxes to reveal questions, speed rounds, riddles and treasure.', grad: 'linear-gradient(160deg,#c026d3,#4a044e)', supportsDuo: true, source: 'both' },
];
export const tmeta = (id: GameTemplate) => TEMPLATES.find(t => t.id === id)!;
