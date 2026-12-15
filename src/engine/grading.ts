import type { Question, QuestionType } from '../types';

/** Every answer type the exercise engine produces. */
export type Answer = number | boolean | string | string[] | Record<string, string> | null;

export const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple choice', truefalse: 'True / False', fill: 'Fill in the blanks', matching: 'Matching pairs',
  dragdrop: 'Drag & drop', sentence_order: 'Sentence ordering', word_order: 'Word ordering', short: 'Short answer',
  image: 'Image question', reading: 'Reading comprehension', math: 'Math problem', open: 'Open-ended',
};
export const TYPE_ICONS: Record<QuestionType, string> = {
  mcq: '🔘', truefalse: '✅', fill: '✏️', matching: '🔗', dragdrop: '🧲', sentence_order: '📜', word_order: '🔤',
  short: '💬', image: '🖼️', reading: '📖', math: '➗', open: '📝',
};

export const norm = (s: string) => s.toLowerCase().normalize('NFKC')
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[؟،؛]+$/g, '').replace(/[.!?,;:"'’]+$/g, '').replace(/\s+/g, ' ').trim();

export function blanksOf(text = '') { return [...text.matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1].split('|').map(norm)); }

export function parseNumber(s: string): number | null {
  const t = s.replace(/,/g, '.').replace(/\s/g, '');
  const frac = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = Number(t.replace(/[^\d.\-eE]/g, ''));
  return t === '' || isNaN(n) ? null : n;
}

/** Pure grading function. `null` = needs teacher review (open-ended). */
export function checkAnswer(q: Question, a: Answer): boolean | null {
  switch (q.type) {
    case 'mcq': case 'image': case 'reading': return a === q.correctIndex;
    case 'truefalse': return a === q.correctBool;
    case 'fill': { const b = blanksOf(q.text); const arr = (a as string[]) || []; return b.length > 0 && b.every((alts, i) => alts.includes(norm(arr[i] || ''))); }
    case 'matching': { const m = (a as Record<string, string>) || {}; return (q.pairs || []).every(p => m[p.left] === p.right); }
    case 'dragdrop': { const m = (a as Record<string, string>) || {}; return (q.buckets || []).every(b => b.items.every(it => m[it] === b.name)); }
    case 'sentence_order': case 'word_order': { const arr = (a as string[]) || []; const s = q.sequence || []; return arr.length === s.length && s.every((x, i) => x === arr[i]); }
    case 'short': { const v = norm(String(a ?? '')); return !!v && (q.accepted || []).map(norm).includes(v); }
    case 'math': { const v = parseNumber(String(a ?? '')); return v !== null && q.numeric !== undefined && Math.abs(v - q.numeric) <= (q.tolerance ?? 0) + 1e-9; }
    case 'open': return null;
  }
}

/** Readable correct answer, shown after answering. */
export function correctText(q: Question): string {
  switch (q.type) {
    case 'mcq': case 'image': case 'reading': return q.options?.[q.correctIndex ?? 0] ?? '';
    case 'truefalse': return q.correctBool ? 'True' : 'False';
    case 'fill': return blanksOf(q.text).map(b => b[0]).join(', ');
    case 'matching': return (q.pairs || []).map(p => `${p.left} → ${p.right}`).join(' · ');
    case 'dragdrop': return (q.buckets || []).map(b => `${b.name}: ${b.items.join(', ')}`).join(' · ');
    case 'sentence_order': return (q.sequence || []).join(' → ');
    case 'word_order': return (q.sequence || []).join(' ');
    case 'short': return q.accepted?.[0] ?? '';
    case 'math': return `${q.numeric}${q.unit ? ' ' + q.unit : ''}`;
    case 'open': return q.rubric ? `Teacher will review. Rubric: ${q.rubric}` : 'Teacher will review your answer.';
  }
}

/** Types that can be answered in one quick tap/typing step – used by fast arcade games. */
export const QUICK_TYPES: QuestionType[] = ['mcq', 'truefalse', 'image', 'reading', 'math', 'short', 'fill'];
export const AUTO_TYPES: QuestionType[] = ['mcq', 'truefalse', 'fill', 'matching', 'dragdrop', 'sentence_order', 'word_order', 'short', 'image', 'reading', 'math'];

/** Validate a question built in the editor. Returns an error string or null. */
export function validateQuestion(q: Question): string | null {
  if (!q.prompt.trim() && q.type !== 'fill') return 'Prompt is required.';
  if (!q.topicId) return 'Choose a topic.';
  switch (q.type) {
    case 'mcq': case 'image': case 'reading':
      if ((q.options || []).filter(o => o.trim()).length < 2) return 'Add at least two options.';
      if (q.correctIndex === undefined || !q.options?.[q.correctIndex]?.trim()) return 'Mark the correct option.';
      if (q.type === 'image' && !q.image) return 'Add an image.';
      if (q.type === 'reading' && !q.passage?.trim()) return 'Add the reading passage.';
      return null;
    case 'truefalse': return q.correctBool === undefined ? 'Choose True or False.' : null;
    case 'fill': return blanksOf(q.text).length ? null : 'Mark blanks with [[answer]] in the sentence.';
    case 'matching': return (q.pairs || []).filter(p => p.left.trim() && p.right.trim()).length < 2 ? 'Add at least two pairs.' : null;
    case 'dragdrop': return (q.buckets || []).filter(b => b.name.trim() && b.items.length).length < 2 ? 'Add at least two groups with items.' : null;
    case 'sentence_order': case 'word_order': return (q.sequence || []).filter(Boolean).length < 2 ? 'Add at least two items in the correct order.' : null;
    case 'short': return (q.accepted || []).filter(Boolean).length ? null : 'Add at least one accepted answer.';
    case 'math': return q.numeric === undefined || isNaN(q.numeric) ? 'Enter the numeric answer.' : null;
    case 'open': return null;
  }
}
