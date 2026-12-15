// Shared helpers for the Galaxy Quiz API functions (not a function itself).
import { getDatabase } from "@netlify/database"
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto"
import { makeSeed, defaultGameSettings } from "../../src/data/seed"
import { scienceTopics, scienceQuestions, scienceSets, scienceGames, SCIENCE_CONTENT_VERSION } from "../../src/data/science"

export const db = getDatabase()
export type Session = { role: "teacher" } | { role: "student"; studentId: string }

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

// ── passcodes: salted scrypt ─────────────────────────────────────
export function hashPin(pin: string) {
  const salt = randomBytes(16)
  return `s1$${salt.toString("hex")}$${scryptSync(pin, salt, 32).toString("hex")}`
}
export function checkPin(pin: string, stored: string) {
  const [, saltHex, hashHex] = stored.split("$")
  if (!saltHex || !hashHex) return false
  const a = scryptSync(pin, Buffer.from(saltHex, "hex"), 32); const b = Buffer.from(hashHex, "hex")
  return a.length === b.length && timingSafeEqual(a, b)
}
export const validPin = (p: unknown): p is string => typeof p === "string" && /^\d{4}$/.test(p)

// ── signed session tokens (HMAC-SHA256, 30 days) ───────────────────
function secret() {
  const s = Netlify.env.get("SESSION_SECRET")
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is not configured")
  return s
}
const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url")
export function signSession(s: Session) {
  const body = b64(JSON.stringify({ ...s, exp: Date.now() + 30 * 864e5 }))
  return `${body}.${b64(createHmac("sha256", secret()).update(body).digest())}`
}
export function readSession(req: Request): Session | null {
  const tok = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "")
  const [body, sig] = tok.split(".")
  if (!body || !sig) return null
  const good = createHmac("sha256", secret()).update(body).digest()
  const given = Buffer.from(sig, "base64url")
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as Session & { exp: number }
    if (p.exp < Date.now()) return null
    return p.role === "teacher" ? { role: "teacher" } : { role: "student", studentId: p.studentId }
  } catch { return null }
}

// ── first run: load the starter content once ──────────────────────
let seeded = false
export async function ensureSeeded() {
  if (seeded) return
  const claim = await db.sql`INSERT INTO meta (key, value) VALUES ('seeded', ${JSON.stringify({ at: new Date().toISOString() })}::jsonb) ON CONFLICT (key) DO NOTHING RETURNING key`
  if (claim.length) {
    const s = makeSeed()
    const client = await db.pool.connect()
    try {
      await client.query("BEGIN")
      const kinds = [["subject", s.subjects], ["topic", s.topics], ["question", s.questions], ["set", s.sets], ["game", s.games]] as const
      for (const [kind, list] of kinds) for (const it of list as { id: string }[])
        await client.query("INSERT INTO items (id, kind, data) VALUES ($1, $2, $3::jsonb) ON CONFLICT (id) DO NOTHING", [it.id, kind, JSON.stringify(it)])
      // Starting passcodes come from private site settings, never from the public repo's demo values.
      const startPin = (key: string, fallback: string) => { const v = Netlify.env.get(key); return v && /^\d{4}$/.test(v) ? v : fallback }
      for (const st of s.students) {
        const { pin: demoPin, ...data } = st
        const pin = startPin(`INITIAL_PIN_${st.id.toUpperCase()}`, demoPin)
        await client.query("INSERT INTO students (id, data, pin_hash) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING", [st.id, JSON.stringify({ ...data, pin: "" }), hashPin(pin)])
      }
      const { teacherPin: demoTeacherPin, ...settings } = s.settings
      const teacherPin = startPin("INITIAL_PIN_TEACHER", demoTeacherPin)
      await client.query("INSERT INTO meta (key, value) VALUES ('settings', $1::jsonb), ('teacher_pin', $2::jsonb) ON CONFLICT (key) DO NOTHING", [JSON.stringify({ ...settings, teacherPin: "" }), JSON.stringify(hashPin(teacherPin))])
      await client.query("COMMIT")
    } catch (e) { await client.query("ROLLBACK"); await db.sql`DELETE FROM meta WHERE key = 'seeded'`; throw e } finally { client.release() }
  }
  await ensureContentPacks()
  seeded = true
}

/** Content packs added after a site was first seeded: each is added once, never overwriting the teacher's edits. */
async function ensureContentPacks() {
  const claim = await db.sql`INSERT INTO meta (key, value) VALUES ('pack_science_electricity', ${JSON.stringify({ at: new Date().toISOString() })}::jsonb) ON CONFLICT (key) DO NOTHING RETURNING key`
  if (!claim.length) return
  try {
    const hasScience = await db.sql`SELECT 1 FROM items WHERE id = 's_sci' AND kind = 'subject'`
    if (hasScience.length) {
      const client = await db.pool.connect()
      try {
        await client.query("BEGIN")
        const kinds = [["topic", scienceTopics], ["question", scienceQuestions], ["set", scienceSets], ["game", scienceGames(defaultGameSettings)]] as const
        for (const [kind, list] of kinds) for (const it of list as { id: string }[])
          await client.query("INSERT INTO items (id, kind, data) VALUES ($1, $2, $3::jsonb) ON CONFLICT (id) DO NOTHING", [it.id, kind, JSON.stringify(it)])
        await client.query("UPDATE meta SET value = jsonb_set(value, '{contentVersion}', to_jsonb(GREATEST(COALESCE((value->>'contentVersion')::int, 1), $1::int))) WHERE key = 'settings'", [SCIENCE_CONTENT_VERSION])
        await client.query("COMMIT")
      } catch (e) { await client.query("ROLLBACK"); throw e } finally { client.release() }
    }
  } catch (e) { await db.sql`DELETE FROM meta WHERE key = 'pack_science_electricity'`; throw e }
}
