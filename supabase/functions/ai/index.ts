// Supabase Edge Function: AI proxy for AI Learning Universe.
// The API key lives ONLY here as a secret — never in the browser.
//   supabase secrets set AI_PROVIDER=anthropic ANTHROPIC_API_KEY=sk-ant-...   (or AI_PROVIDER=openai OPENAI_API_KEY=sk-...)
//   optional: AI_MODEL=...
//   supabase functions deploy ai
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const PROVIDER = (Deno.env.get('AI_PROVIDER') ?? 'anthropic').toLowerCase();
const MODEL = Deno.env.get('AI_MODEL') ?? (PROVIDER === 'openai' ? 'gpt-4o-mini' : 'claude-sonnet-5-5');

async function complete(system: string, messages: { role: 'user' | 'assistant'; content: string }[], maxTokens = 1200): Promise<string> {
  if (PROVIDER === 'openai') {
    const key = Deno.env.get('OPENAI_API_KEY'); if (!key) throw new Error('not_configured: OPENAI_API_KEY secret is missing');
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error?.message ?? 'OpenAI error'); return j.choices[0].message.content;
  }
  const key = Deno.env.get('ANTHROPIC_API_KEY'); if (!key) throw new Error('not_configured: ANTHROPIC_API_KEY secret is missing');
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages }) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error?.message ?? 'Anthropic error'); return j.content.map((c: { text?: string }) => c.text ?? '').join('');
}

const GROUNDING = `Use ONLY the teacher's learning materials below as your source of facts. If the answer is not in the materials, say so kindly and suggest asking the teacher — never invent facts.`;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    // Only signed-in members of this private platform may use the AI.
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: 'Not signed in' }, 401);
    const { data: prof } = await sb.from('profiles').select('role').eq('user_id', user.id).single();
    if (!prof) return json({ error: 'No profile' }, 403);

    const body = await req.json();
    const hasKey = PROVIDER === 'openai' ? !!Deno.env.get('OPENAI_API_KEY') : !!Deno.env.get('ANTHROPIC_API_KEY');
    if (body.task === 'ping') return hasKey ? json({ ok: true, provider: PROVIDER, model: MODEL }) : json({ error: 'No API key configured on the server' }, 503);

    if (body.task === 'tutor') {
      const system = `You are a warm, encouraging tutor for a school student named ${body.studentName}. Explain simply, use short paragraphs, examples and emojis sparingly. Give hints rather than full answers when the student asks for help with a practice question. ${GROUNDING}\n\n<materials>\n${body.context}\n</materials>`;
      return json({ text: await complete(system, body.messages.slice(-12), 900) });
    }
    if (body.task === 'explain') {
      const system = `You explain to a student why their answer was wrong, in 2-4 friendly sentences. ${GROUNDING}\n\n<materials>\n${body.context}\n</materials>`;
      return json({ text: await complete(system, [{ role: 'user', content: `Question: ${JSON.stringify(body.question)}\nStudent answered: ${body.given}\nExplain the mistake and the right idea.` }], 400) });
    }
    if (body.task === 'generate_questions') {
      const system = `You write school practice questions. ${GROUNDING} Return ONLY a JSON array, no prose. Each item uses this schema (include only fields for its type):
{"type":"mcq","prompt":"…","options":["a","b","c","d"],"correctIndex":0,"explanation":"…","hint":"…","difficulty":"easy|medium|hard"}
{"type":"truefalse","prompt":"…","correctBool":true,"explanation":"…"}
{"type":"fill","prompt":"Complete the sentence.","text":"The sky is [[blue]]."}
{"type":"short","prompt":"…","accepted":["answer","alt"]}
{"type":"matching","prompt":"Match…","pairs":[{"left":"…","right":"…"}]}
{"type":"word_order","prompt":"Put the words in order.","sequence":["I","like","cats"]}
{"type":"sentence_order","prompt":"Order the events.","sequence":["first","second","third"]}
{"type":"math","prompt":"…","numeric":42,"tolerance":0}
{"type":"dragdrop","prompt":"Sort…","buckets":[{"name":"A","items":["x","y"]},{"name":"B","items":["z"]}]}
{"type":"reading","prompt":"question about passage","passage":"…","options":["…"],"correctIndex":0}

<materials>\n${body.context}\n</materials>`;
      const text = await complete(system, [{ role: 'user', content: `Write ${body.count} ${body.difficulty} questions using these types: ${body.types.join(', ')}. Vary them. Output the JSON array only.` }], 4000);
      const m = text.match(/\[[\s\S]*\]/); if (!m) throw new Error('Model did not return JSON');
      return json({ questions: JSON.parse(m[0]) });
    }
    return json({ error: 'Unknown task' }, 400);
  } catch (e) {
    const msg = (e as Error).message; return json({ error: msg }, msg.startsWith('not_configured') ? 503 : 500);
  }
});
