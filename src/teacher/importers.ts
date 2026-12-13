import type { Difficulty, Question, QuestionType } from '../types';
import { uid } from '../lib/util';
import { validateQuestion } from '../engine/grading';

/** Minimal RFC-4180 CSV parser (quotes, commas, newlines in quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

const TYPES: QuestionType[] = ['mcq', 'truefalse', 'fill', 'matching', 'dragdrop', 'sentence_order', 'word_order', 'short', 'image', 'reading', 'math', 'open'];

/**
 * Import questions from CSV or JSON.
 * CSV columns: type, prompt, options, answer, difficulty, explanation, hint
 *  - options: separated by |   (matching: left=right|left=right ; dragdrop: Group: a, b | Group2: c)
 *  - answer:  mcq → correct option text or number (1-based); truefalse → true/false; short → a|b; math → number
 *  - fill:    put the sentence with [[answers]] in "prompt"
 *  - sentence_order / word_order: options in the CORRECT order
 */
export function importQuestions(text: string, fileName: string, subjectId: string, topicId: string): { ok: Question[]; errors: string[] } {
  const ok: Question[] = []; const errors: string[] = [];
  const base = () => ({ id: uid('q'), subjectId, topicId, source: 'import' as const, createdAt: Date.now() });
  if (/\.json$/i.test(fileName) || text.trim().startsWith('[') || text.trim().startsWith('{')) {
    try {
      const raw = JSON.parse(text); const arr = Array.isArray(raw) ? raw : raw.questions ?? [];
      arr.forEach((r: Partial<Question>, i: number) => {
        const q = { difficulty: 'easy', prompt: '', ...r, ...base() } as Question;
        if (!TYPES.includes(q.type)) return errors.push(`Item ${i + 1}: unknown type "${q.type}"`);
        const e = validateQuestion(q); e ? errors.push(`Item ${i + 1}: ${e}`) : ok.push(q);
      });
    } catch (e) { errors.push('Invalid JSON: ' + (e as Error).message); }
    return { ok, errors };
  }
  const rows = parseCsv(text);
  const start = rows[0]?.[0]?.trim().toLowerCase() === 'type' ? 1 : 0;
  rows.slice(start).forEach((r, i) => {
    const [type, prompt = '', options = '', answer = '', difficulty = 'easy', explanation = '', hint = ''] = r.map(x => x.trim());
    const t = type.toLowerCase().replace(/[\s-]/g, '_') as QuestionType;
    if (!TYPES.includes(t)) return errors.push(`Row ${i + 1 + start}: unknown type "${type}"`);
    const opts = options ? options.split('|').map(s => s.trim()) : [];
    const q: Question = { ...base(), type: t, prompt, difficulty: (['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'easy') as Difficulty, explanation: explanation || undefined, hint: hint || undefined };
    switch (t) {
      case 'mcq': case 'image': case 'reading': { q.options = opts; const n = Number(answer); q.correctIndex = !isNaN(n) && n >= 1 && n <= opts.length ? n - 1 : opts.findIndex(o => o.toLowerCase() === answer.toLowerCase()); break; }
      case 'truefalse': q.correctBool = /^(true|t|yes|1|נכון|صح)$/i.test(answer); break;
      case 'fill': q.text = prompt; q.prompt = ''; break;
      case 'matching': q.pairs = opts.map(o => { const [l, ...rr] = o.split('='); return { left: l.trim(), right: rr.join('=').trim() }; }); break;
      case 'dragdrop': q.buckets = opts.map(o => { const [n, ...rest] = o.split(':'); return { name: n.trim(), items: rest.join(':').split(',').map(s => s.trim()).filter(Boolean) }; }); break;
      case 'sentence_order': case 'word_order': q.sequence = opts; break;
      case 'short': q.accepted = answer.split('|').map(s => s.trim()); break;
      case 'math': q.numeric = Number(answer); break;
      case 'open': q.rubric = answer; break;
    }
    const e = validateQuestion(q); e ? errors.push(`Row ${i + 1 + start}: ${e}`) : ok.push(q);
  });
  return { ok, errors };
}

export const CSV_TEMPLATE = `type,prompt,options,answer,difficulty,explanation,hint
mcq,Which planet is the largest?,Mars|Jupiter|Venus|Earth,Jupiter,easy,Jupiter is the largest planet.,Think big!
truefalse,The Sun is a star.,,true,easy,The Sun is our closest star.,
fill,Water boils at [[100]] degrees Celsius.,,,medium,,
short,What is the plural of "child"?,,children,medium,,
math,What is 15% of 200?,,30,medium,0.15 × 200 = 30,
matching,Match the capital to the country.,France=Paris|Italy=Rome|Spain=Madrid,,easy,,
dragdrop,Sort the animals.,Mammals: dog, whale|Birds: eagle, penguin,,medium,,
word_order,Put the words in order.,She|is|reading|a|book,,easy,,
sentence_order,Order the steps.,Wake up|Brush teeth|Eat breakfast,,easy,,
open,Describe your favourite season.,,Uses 3+ adjectives,hard,,
`;
