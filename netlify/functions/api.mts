import type { Config, Context } from "@netlify/functions"
import { checkPin, db, ensureSeeded, hashPin, json, readSession, validPin, type Session } from "../lib/server.mts"

/**
 * Galaxy Quiz data API (shared across devices).
 *
 *   GET  /api/q/public          sign-in screen info (names, avatars) — no secrets
 *   GET  /api/q/data            everything the signed-in person may see
 *   POST /api/q/item            { kind, item }        teacher
 *   POST /api/q/item-delete     { id }                teacher
 *   POST /api/q/student         { student }           teacher, or the student herself
 *   POST /api/q/settings        { settings }          teacher
 *   POST /api/q/activity        { activity }          own result, or a duel result naming you as opponent
 *   POST /api/q/clear-activity  { studentId }         teacher
 *   POST /api/q/pin             { who, studentId?, current?, next }
 *   POST /api/q/restore         { db }                teacher
 */
const KINDS = ["subject", "topic", "question", "set", "game"] as const
type Kind = (typeof KINDS)[number]
const MAX_DOC = 400_000

const isTeacher = (s: Session | null) => s?.role === "teacher"
const studentOf = (s: Session | null) => (s?.role === "student" ? s.studentId : null)
const str = (v: unknown, max = 200): v is string => typeof v === "string" && v.length > 0 && v.length <= max
const doc = (v: unknown) => { const t = JSON.stringify(v); if (t.length > MAX_DOC) throw new Error("Too large"); return t }

async function publicInfo() {
  const students = await db.sql<{ data: Record<string, unknown> }>`SELECT data FROM students ORDER BY id`
  const [settings] = await db.sql<{ value: Record<string, unknown> }>`SELECT value FROM meta WHERE key = 'settings'`
  return {
    students: students.map(({ data: d }) => ({ id: d.id, name: d.name, avatar: d.avatar, color: d.color })),
    teacherName: settings?.value.teacherName ?? "Teacher",
  }
}

async function everything() {
  const [items, students, activity, settings] = await Promise.all([
    db.sql<{ kind: Kind; data: { id: string } }>`SELECT kind, data FROM items`,
    db.sql<{ data: Record<string, unknown> }>`SELECT data FROM students ORDER BY id`,
    db.sql<{ data: Record<string, unknown> }>`SELECT data FROM activity ORDER BY created_at`,
    db.sql<{ value: Record<string, unknown> }>`SELECT value FROM meta WHERE key = 'settings'`,
  ])
  const out: Record<string, unknown[]> = { subjects: [], topics: [], questions: [], sets: [], games: [] }
  for (const r of items) out[`${r.kind}s`].push(r.data)
  return { ...out, students: students.map(r => ({ ...r.data, pin: "" })), activity: activity.map(r => r.data), settings: { ...(settings[0]?.value ?? {}), teacherPin: "" } }
}

export default async (req: Request, context: Context) => {
  try {
    await ensureSeeded()
    const action = new URL(req.url).pathname.replace(/^\/api\/q\//, "")
    if (req.method === "GET" && action === "public") return json(await publicInfo())

    const s = readSession(req)
    if (!s) return json({ error: "Please sign in again" }, 401)
    if (req.method === "GET" && action === "data") return json(await everything())
    if (req.method !== "POST") return json({ error: "Not found" }, 404)
    const b = await req.json().catch(() => ({})) as Record<string, any>

    switch (action) {
      case "item": {
        if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
        if (!KINDS.includes(b.kind) || !str(b.item?.id)) return json({ error: "Bad item" }, 400)
        await db.sql`INSERT INTO items (id, kind, data, updated_at) VALUES (${b.item.id}, ${b.kind}, ${doc(b.item)}::jsonb, NOW())
                     ON CONFLICT (id) DO UPDATE SET kind = EXCLUDED.kind, data = EXCLUDED.data, updated_at = NOW()`
        return json({ ok: true })
      }
      case "item-delete": {
        if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
        if (!str(b.id)) return json({ error: "Bad id" }, 400)
        await db.sql`DELETE FROM items WHERE id = ${b.id}`
        return json({ ok: true })
      }
      case "student": {
        const st = b.student
        if (!str(st?.id)) return json({ error: "Bad student" }, 400)
        if (!isTeacher(s) && studentOf(s) !== st.id) return json({ error: "Not allowed" }, 403)
        const { pin, ...data } = st
        const r = await db.sql`UPDATE students SET data = ${doc({ ...data, pin: "" })}::jsonb, updated_at = NOW() WHERE id = ${st.id} RETURNING id`
        if (!r.length) return json({ error: "Student not found" }, 404)
        return json({ ok: true })
      }
      case "settings": {
        if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
        const { teacherPin, ...settings } = b.settings ?? {}
        await db.sql`INSERT INTO meta (key, value) VALUES ('settings', ${doc({ ...settings, teacherPin: "" })}::jsonb)
                     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`
        return json({ ok: true })
      }
      case "activity": {
        const a = b.activity
        if (!str(a?.id) || !str(a?.studentId)) return json({ error: "Bad activity" }, 400)
        const me = studentOf(s)
        if (!isTeacher(s) && a.studentId !== me && a.opponentId !== me) return json({ error: "Not allowed" }, 403)
        await db.sql`INSERT INTO activity (id, student_id, data, created_at) VALUES (${a.id}, ${a.studentId}, ${doc(a)}::jsonb, to_timestamp(${Number(a.at) / 1000}))
                     ON CONFLICT (id) DO NOTHING`
        return json({ ok: true })
      }
      case "clear-activity": {
        if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
        await db.sql`DELETE FROM activity WHERE student_id = ${String(b.studentId)}`
        return json({ ok: true })
      }
      case "pin": {
        if (!validPin(b.next)) return json({ error: "The new passcode must be exactly 4 digits." }, 400)
        if (b.who === "teacher") {
          if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
          const [row] = await db.sql<{ value: string }>`SELECT value FROM meta WHERE key = 'teacher_pin'`
          if (!validPin(b.current) || !row || !checkPin(b.current, row.value)) return json({ error: "Your current passcode is not correct." }, 400)
          await db.sql`UPDATE meta SET value = ${JSON.stringify(hashPin(b.next))}::jsonb WHERE key = 'teacher_pin'`
          return json({ ok: true })
        }
        const id = String(b.studentId ?? studentOf(s) ?? "")
        if (isTeacher(s)) { // the teacher may set a new passcode for a student who forgot it
          const r = await db.sql`UPDATE students SET pin_hash = ${hashPin(b.next)} WHERE id = ${id} RETURNING id`
          return r.length ? json({ ok: true }) : json({ error: "Student not found" }, 404)
        }
        if (studentOf(s) !== id) return json({ error: "Not allowed" }, 403)
        const [row] = await db.sql<{ pin_hash: string }>`SELECT pin_hash FROM students WHERE id = ${id}`
        if (!validPin(b.current) || !row || !checkPin(b.current, row.pin_hash)) return json({ error: "Your current passcode is not correct." }, 400)
        await db.sql`UPDATE students SET pin_hash = ${hashPin(b.next)} WHERE id = ${id}`
        return json({ ok: true })
      }
      case "restore": {
        if (!isTeacher(s)) return json({ error: "Teacher only" }, 403)
        const d = b.db
        if (!Array.isArray(d?.subjects) || !Array.isArray(d?.students)) return json({ error: "Not a backup file" }, 400)
        const client = await db.pool.connect()
        try {
          await client.query("BEGIN")
          await client.query("DELETE FROM items")
          for (const kind of KINDS) for (const it of (d[`${kind}s`] ?? []) as { id: string }[])
            await client.query("INSERT INTO items (id, kind, data) VALUES ($1, $2, $3::jsonb)", [it.id, kind, doc(it)])
          for (const st of d.students as { id: string; pin?: string }[]) {
            const { pin, ...data } = st
            await client.query(
              `INSERT INTO students (id, data, pin_hash) VALUES ($1, $2::jsonb, $3)
               ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data${validPin(pin) ? ", pin_hash = EXCLUDED.pin_hash" : ""}`,
              [st.id, doc({ ...data, pin: "" }), hashPin(validPin(pin) ? pin : "0000")])
          }
          await client.query("DELETE FROM activity")
          for (const a of (d.activity ?? []) as { id: string; studentId: string; at: number }[])
            await client.query("INSERT INTO activity (id, student_id, data, created_at) VALUES ($1, $2, $3::jsonb, to_timestamp($4)) ON CONFLICT DO NOTHING", [a.id, a.studentId, doc(a), a.at / 1000])
          const { teacherPin, ...settings } = d.settings ?? {}
          await client.query("INSERT INTO meta (key, value) VALUES ('settings', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [doc({ ...settings, teacherPin: "" })])
          if (validPin(teacherPin)) await client.query("UPDATE meta SET value = $1::jsonb WHERE key = 'teacher_pin'", [JSON.stringify(hashPin(teacherPin))])
          await client.query("COMMIT")
        } catch (e) { await client.query("ROLLBACK"); throw e } finally { client.release() }
        return json({ ok: true })
      }
    }
    return json({ error: "Not found" }, 404)
  } catch (e) {
    console.error(e)
    return json({ error: (e as Error).message === "Too large" ? "That item is too large" : "Server error — please try again" }, 500)
  }
}

export const config: Config = {
  path: "/api/q/*",
  rateLimit: { windowLimit: 600, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
