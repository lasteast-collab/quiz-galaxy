import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

/**
 * Live-challenge relay for Galaxy Quiz (used when Supabase is not configured).
 *
 * Each open device ("peer") in a room publishes ONE small JSON state. A request both
 * saves the caller's state (if given) and returns everyone else's recent states, so a
 * device polling every ~0.7 s sees its opponent in near real time.
 * Each peer writes only its own key, so two players never overwrite each other.
 *
 * POST /api/live  { room, peer, state?, leave? }  →  { others: { [peer]: state } }
 */
const ROOM = /^[a-z0-9][a-z0-9_.-]{0,47}$/
const PEER = /^[a-z0-9]{6,24}$/
const FRESH_MS = 12_000        // states older than this are treated as "left"
const PURGE_MS = 10 * 60_000   // tidy away abandoned keys after 10 minutes
const MAX_STATE = 6_000        // bytes of JSON per state

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405)
  let body: { room?: string; peer?: string; state?: unknown; leave?: boolean; ping?: boolean }
  try { body = await req.json() } catch { return json({ error: "Invalid JSON" }, 400) }
  if (body.ping) return json({ ok: true })

  const { room, peer } = body
  if (!room || !ROOM.test(room) || !peer || !PEER.test(peer)) return json({ error: "Bad room or peer" }, 400)

  const store = getStore({ name: "live-rooms", consistency: "strong" })
  const key = `${room}/${peer}`

  if (body.leave) { await store.delete(key); return json({ others: {} }) }

  if (body.state !== undefined && body.state !== null) {
    const text = JSON.stringify({ s: body.state, t: Date.now() })
    if (text.length > MAX_STATE) return json({ error: "State too large" }, 413)
    await store.set(key, text)
  }

  const { blobs } = await store.list({ prefix: `${room}/` })
  const now = Date.now()
  const others: Record<string, unknown> = {}
  await Promise.all(blobs.filter(b => b.key !== key).map(async b => {
    const v = await store.get(b.key, { type: "json" }) as { s: unknown; t: number } | null
    if (!v) return
    if (now - v.t < FRESH_MS) others[b.key.slice(room.length + 1)] = v.s
    else if (now - v.t > PURGE_MS) context.waitUntil(store.delete(b.key))
  }))
  return json({ others })
}

export const config: Config = {
  path: "/api/live",
  method: "POST",
  // Two students on the same home Wi-Fi share one IP: allow ~10 requests/second per IP.
  rateLimit: { windowLimit: 600, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
