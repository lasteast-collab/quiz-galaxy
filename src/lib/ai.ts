import type { Db, Difficulty, Question, QuestionType, Topic } from '../types';
import { repo, supabaseUrl } from '../data/repo';
import { shuffle, uid } from './util';
import { blanksOf, validateQuestion } from '../engine/grading';

/**
 * AI integration is modular:
 *  - "live": calls the Supabase Edge Function `ai` (server holds the API key – never the browser).
 *  - "demo": no model connected. Features still work using rule-based logic over the teacher's own
 *    materials, and every result is clearly labelled "Demo mode".
 */
export type AiStatus = { mode: 'live'; provider: string; model: string } | { mode: 'demo'; reason: string };
let cached: AiStatus | null = null;

async function callFn(body: unknown) {
  const token = await repo.accessToken?.();
  const r = await fetch(`${supabaseUrl}/functions/v1/ai`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `AI request failed (${r.status})`);
  return j;
}

export async function aiStatus(force = false): Promise<AiStatus> {
  if (cached && !force) return cached;
  if (repo.mode !== 'supabase') return (cached = { mode: 'demo', reason: 'Running in local Demo Mode (no backend configured).' });
  try { const j = await callFn({ task: 'ping' }); cached = { mode: 'live', provider: j.provider, model: j.model }; }
  catch (e) { cached = { mode: 'demo', reason: `AI function not available: ${(e as Error).message}` }; }
  return cached;
}

export function buildContext(db: Db, topicIds: string[], maxChars = 14000) {
  const parts: string[] = [];
  for (const id of topicIds) {
    const t = db.topics.find(x => x.id === id); if (!t) continue;
    const subj = db.subjects.find(s => s.id === t.subjectId)?.name ?? '';
    parts.push(`### ${subj} › ${t.title}\n${t.explanation}\n\nNotes:\n${t.notes}\n\nExamples:\n${t.examples.join('\n')}\n\nVocabulary:\n${t.vocabulary.map(v => `${v.term}: ${v.definition}`).join('\n')}`);
    for (const m of t.materials) parts.push(`--- Material: ${m.name} ---\n${m.text}`);
  }
  return parts.join('\n\n').slice(0, maxChars);
}
export const hasSource = (db: Db, topicIds: string[]) => buildContext(db, topicIds).replace(/[#›\s]|Notes:|Examples:|Vocabulary:/g, '').length > 40;

// ───────────── Tutor ─────────────
export interface ChatMsg { role: 'user' | 'assistant'; content: string; demo?: boolean }

export async function tutorReply(db: Db, topicIds: string[], history: ChatMsg[], studentName: string): Promise<ChatMsg> {
  const st = await aiStatus();
  const context = buildContext(db, topicIds);
  if (db.settings.aiRequireSources && !hasSource(db, topicIds))
    return { role: 'assistant', content: 'Your teacher hasn\'t added study material for this topic yet, so I can\'t answer from a trusted source. Try another topic, or ask your teacher to add notes. 📚' };
  if (st.mode === 'live' && db.settings.aiEnabled) {
    const j = await callFn({ task: 'tutor', context, studentName, messages: history.map(({ role, content }) => ({ role, content })) });
    return { role: 'assistant', content: j.text };
  }
  return { role: 'assistant', content: demoTutor(db, topicIds, history[history.length - 1]?.content ?? ''), demo: true };
}

const STOP = new Set('the a an is are was were of to in on and or for what why how who which do does did can you me my i it this that with be explain tell about please give'.split(' '));
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(w => !STOP.has(w) && w.length > 1) ?? [];

function demoTutor(db: Db, topicIds: string[], ask: string): string {
  const topics = topicIds.map(id => db.topics.find(t => t.id === id)).filter(Boolean) as Topic[];
  const lower = ask.toLowerCase();
  const tag = '\n\n_🧪 Demo mode: no AI model is connected, so this reply is assembled directly from your teacher\'s notes._';
  if (/hint/.test(lower)) {
    const q = shuffle(db.questions.filter(x => topicIds.includes(x.topicId) && x.hint))[0];
    if (q) return `Here's a hint for a practice question:\n\n**${q.prompt}**\n💡 ${q.hint}` + tag;
  }
  if (/quiz|practice|test me|exercise/.test(lower)) {
    const qs = shuffle(db.questions.filter(x => topicIds.includes(x.topicId) && (x.type === 'mcq' || x.type === 'truefalse'))).slice(0, 3);
    if (qs.length) return 'Quick quiz from your topic:\n\n' + qs.map((q, i) => `${i + 1}. ${q.prompt}${q.options ? '\n   ' + q.options.map((o, j) => `${'ABCD'[j]}) ${o}`).join('  ') : ' (True/False)'}`).join('\n\n') + '\n\nOpen **Practice** to answer them with instant feedback!' + tag;
  }
  if (/example/.test(lower)) {
    const ex = topics.flatMap(t => t.examples); if (ex.length) return 'Examples from your lesson:\n\n' + ex.map(e => `• ${e}`).join('\n') + tag;
  }
  if (/simpl|easier|explain|what is|mean/.test(lower) && topics[0]) {
    const vocab = topics.flatMap(t => t.vocabulary).find(v => lower.includes(v.term.toLowerCase()));
    if (vocab) return `**${vocab.term}** means *${vocab.definition}*.` + tag;
    if (!words(ask).length || /this topic/.test(lower)) return `**${topics[0].title}** in a nutshell:\n\n${topics[0].explanation}` + tag;
  }
  if (/revise|weak|recommend|what should/.test(lower)) return 'Check **My Progress → Needs practice** — it lists the topics where your accuracy is lowest. Start there! 🎯' + tag;
  // keyword retrieval over all sentences
  const sentences = topics.flatMap(t => [t.explanation, t.notes, ...t.examples, ...t.vocabulary.map(v => `${v.term}: ${v.definition}`), ...t.materials.map(m => m.text)].join('\n').split(/(?<=[.!?])\s+|\n+/)).map(s => s.replace(/^[•\-\s]+/, '').trim()).filter(s => s.length > 3);
  const qw = words(ask);
  const scored = sentences.map(s => ({ s, n: words(s).filter(w => qw.some(q => w.startsWith(q.slice(0, 5)))).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  if (scored.length) return 'From your teacher\'s notes:\n\n' + scored.map(x => `• ${x.s}`).join('\n') + tag;
  return 'I couldn\'t find that in your teacher\'s materials for this topic. Try asking about a word or idea from the lesson, or tap one of the quick actions below.' + tag;
}

// ───────────── Question generator ─────────────
export interface GenRequest { subjectId: string; topicId: string; count: number; types: QuestionType[]; difficulty: Difficulty }
export interface GenResult { questions: Question[]; demo: boolean; note?: string }

export async function generateQuestions(db: Db, req: GenRequest): Promise<GenResult> {
  if (db.settings.aiRequireSources && !hasSource(db, [req.topicId])) throw new Error('This topic has no study material yet. Add an explanation, notes, vocabulary or an uploaded file first.');
  const st = await aiStatus();
  if (st.mode === 'live' && db.settings.aiEnabled) {
    const j = await callFn({ task: 'generate_questions', context: buildContext(db, [req.topicId]), count: req.count, types: req.types, difficulty: req.difficulty });
    const qs: Question[] = (j.questions || []).map((q: Partial<Question>) => ({ ...q, id: uid('q'), subjectId: req.subjectId, topicId: req.topicId, difficulty: q.difficulty || req.difficulty, source: 'ai', createdAt: Date.now() }) as Question);
    const valid = qs.filter(q => !validateQuestion(q));
    return { questions: valid, demo: false, note: valid.length < qs.length ? `${qs.length - valid.length} malformed AI question(s) were discarded.` : undefined };
  }
  return { questions: demoGenerate(db, req), demo: true, note: 'Demo mode: questions were built by rules from the topic\'s vocabulary and notes, not by an AI model.' };
}

function demoGenerate(db: Db, req: GenRequest): Question[] {
  const t = db.topics.find(x => x.id === req.topicId)!; const out: Question[] = [];
  const base = { subjectId: req.subjectId, topicId: req.topicId, difficulty: req.difficulty, source: 'demo' as const, createdAt: Date.now() };
  const vocab = t.vocabulary.filter(v => v.term && v.definition);
  const sentences = [t.explanation, t.notes, ...t.examples, ...t.materials.map(m => m.text)].join('\n').split(/(?<=[.!?])\s+|\n+/).map(s => s.replace(/^[•\-\s]+/, '').trim()).filter(s => s.split(' ').length >= 5 && s.length < 200);
  const makers: Record<string, () => Question | null> = {
    mcq: () => { if (vocab.length < 4) return null; const v = shuffle(vocab)[0]; const opts = shuffle([v, ...shuffle(vocab.filter(x => x !== v)).slice(0, 3)]);
      return { ...base, id: uid('q'), type: 'mcq', prompt: `Which word means "${v.definition}"?`, options: opts.map(o => o.term), correctIndex: opts.indexOf(v), explanation: `${v.term} = ${v.definition}` }; },
    truefalse: () => { if (vocab.length < 2) return null; const v = shuffle(vocab)[0]; const truth = Math.random() > 0.5; const d = truth ? v.definition : shuffle(vocab.filter(x => x !== v))[0].definition;
      return { ...base, id: uid('q'), type: 'truefalse', prompt: `"${v.term}" means "${d}".`, correctBool: truth, explanation: `${v.term} = ${v.definition}` }; },
    matching: () => { if (vocab.length < 3) return null; const ps = shuffle(vocab).slice(0, 4);
      return { ...base, id: uid('q'), type: 'matching', prompt: 'Match each word with its meaning.', pairs: ps.map(v => ({ left: v.term, right: v.definition })) }; },
    fill: () => { if (!sentences.length) return null; const s = shuffle(sentences)[0]; const ws = s.split(' '); const cands = ws.map((w, i) => ({ w: w.replace(/[^\p{L}\p{N}/]/gu, ''), i })).filter(x => x.w.length > 3 && !STOP.has(x.w.toLowerCase()));
      if (!cands.length) return null; const c = shuffle(cands)[0]; ws[c.i] = ws[c.i].replace(c.w, `[[${c.w}]]`);
      const q: Question = { ...base, id: uid('q'), type: 'fill', prompt: 'Complete the sentence from your notes.', text: ws.join(' '), explanation: s }; return blanksOf(q.text).length ? q : null; },
    short: () => { if (!vocab.length) return null; const v = shuffle(vocab)[0];
      return { ...base, id: uid('q'), type: 'short', prompt: `Which word from this topic means "${v.definition}"?`, accepted: [v.term], hint: `It starts with "${v.term[0]}"`, explanation: `${v.term} = ${v.definition}` }; },
    word_order: () => { const s = shuffle(sentences.filter(x => x.split(' ').length <= 9))[0]; if (!s) return null;
      return { ...base, id: uid('q'), type: 'word_order', prompt: 'Put the words in order.', sequence: s.replace(/[.!?]$/, '').split(' '), explanation: s }; },
  };
  const allowed = req.types.filter(x => makers[x]); if (!allowed.length) allowed.push('mcq', 'truefalse', 'fill');
  let guard = 0;
  while (out.length < req.count && guard++ < req.count * 8) {
    const q = makers[allowed[guard % allowed.length]]();
    if (q && !out.some(o => o.prompt === q.prompt && o.text === q.text)) out.push(q);
  }
  return out;
}

/** Explain a wrong answer: live AI if available, otherwise the teacher's explanation. */
export async function explainMistake(db: Db, q: Question, given: string): Promise<{ text: string; demo: boolean }> {
  const st = await aiStatus();
  if (st.mode === 'live' && db.settings.aiEnabled) {
    try { const j = await callFn({ task: 'explain', context: buildContext(db, [q.topicId], 6000), question: q, given }); return { text: j.text, demo: false }; } catch { /* fall back */ }
  }
  return { text: q.explanation || 'Your teacher hasn\'t added an explanation for this one yet — ask the AI Tutor about the topic!', demo: true };
}
