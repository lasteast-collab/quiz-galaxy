import type { Config } from "@netlify/functions"
import { checkPin, db, ensureSeeded, json, signSession, validPin } from "../lib/server.mts"

/**
 * POST /api/login  { role: "teacher" | "student", studentId?, pin }  →  { token, session }
 * Passcodes are checked on the server against salted hashes. Strictly rate-limited per IP.
 */
export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405)
  await ensureSeeded()
  let b: { role?: string; studentId?: string; pin?: string }
  try { b = await req.json() } catch { return json({ error: "Invalid JSON" }, 400) }
  if (!validPin(b.pin)) return json({ error: "Wrong passcode" }, 401)
  if (b.role === "teacher") {
    const [row] = await db.sql<{ value: string }>`SELECT value FROM meta WHERE key = 'teacher_pin'`
    if (!row || !checkPin(b.pin, row.value)) return json({ error: "Wrong teacher passcode" }, 401)
    const session = { role: "teacher" as const }
    return json({ token: signSession(session), session })
  }
  if (b.role === "student" && typeof b.studentId === "string") {
    const [row] = await db.sql<{ pin_hash: string }>`SELECT pin_hash FROM students WHERE id = ${b.studentId}`
    if (!row || !checkPin(b.pin, row.pin_hash)) return json({ error: "Wrong passcode" }, 401)
    const session = { role: "student" as const, studentId: b.studentId }
    return json({ token: signSession(session), session })
  }
  return json({ error: "Bad request" }, 400)
}

export const config: Config = {
  path: "/api/login",
  method: "POST",
  // 4-digit passcodes: limit guessing to 20 tries per minute per IP.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
