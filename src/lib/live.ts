import { repo, SupabaseRepo } from '../data/repo';

/**
 * Real-time rooms for live challenges between two devices.
 * Every participant publishes ONE small JSON "state" object (absolute, not deltas) and hears
 * everyone else's. Messages can drop, so states are re-sent on a heartbeat.
 *
 * Transports, best first:
 *  - "server":   Supabase Realtime presence (the installed app with Supabase configured)
 *  - "artifact": the hosted Claude artifact's live `room` (the online demo)
 *  - "relay":    the Netlify Function at /api/live (the Netlify site without Supabase)
 *  - "local":    BroadcastChannel — only between tabs of the same browser (offline testing)
 */
export type LiveKind = 'server' | 'artifact' | 'relay' | 'local';
export type Others = Record<string, Record<string, unknown>>;

export interface LiveRoom {
  kind: LiveKind;
  set(state: Record<string, unknown>): void;
  onChange(fn: (others: Others) => void): () => void;
  leave(): void;
}

export const LIVE_LABEL: Record<LiveKind, string> = {
  server: 'Live over the internet (Quiz Galaxy server)',
  artifact: 'Live over the internet (hosted demo)',
  relay: 'Live over the internet (Galaxy Quiz server)',
  local: 'Same computer only — open a second tab to test (no live server in Demo Mode)',
};

const CODE_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789';
export const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
export const cleanCode = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4);

type Listener = (o: Others) => void;

// ───────── Supabase Realtime (presence) ─────────
function supabaseRoom(name: string): LiveRoom {
  const sb = (repo as SupabaseRepo).sb;
  const me = Math.random().toString(36).slice(2);
  const ch = sb.channel(`qg-${name}`, { config: { presence: { key: me } } });
  const ls = new Set<Listener>(); let last: Record<string, unknown> | null = null; let ready = false;
  const emit = () => {
    const st = ch.presenceState() as Record<string, { state?: Record<string, unknown> }[]>;
    const o: Others = {}; for (const [k, v] of Object.entries(st)) if (k !== me && v[0]?.state) o[k] = v[0].state;
    ls.forEach(f => f(o));
  };
  ch.on('presence', { event: 'sync' }, emit).subscribe(status => { if (status === 'SUBSCRIBED') { ready = true; if (last) ch.track({ state: last }); } });
  return {
    kind: 'server',
    set(s) { last = s; if (ready) ch.track({ state: s }); },
    onChange(f) { ls.add(f); return () => ls.delete(f); },
    leave() { ls.clear(); ch.untrack().finally(() => sb.removeChannel(ch)); },
  };
}

// ───────── Hosted artifact `room` capability ─────────
type RoomNs = { join(n: string): Promise<NamedRoom> };
type Peer = { peer: string; sameTab: boolean; presence: Record<string, unknown> };
type NamedRoom = { presence(p: Record<string, unknown>): Promise<void>; onPeers(f: (c: { peers: readonly Peer[] }) => void, e?: (x: unknown) => void): () => void; leave(): Promise<void> };
let roomNs: Promise<RoomNs | null> | null = null;
function artifactRoomNs(): Promise<RoomNs | null> {
  const host = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!host?.use) return Promise.resolve(null);
  roomNs ??= Promise.race([host.use('room') as Promise<RoomNs | null>, new Promise<null>(r => setTimeout(() => r(null), 8000))]).catch(() => null);
  return roomNs;
}
async function artifactRoom(name: string): Promise<LiveRoom | null> {
  const ns = await artifactRoomNs(); if (!ns) return null;
  let r: NamedRoom; try { r = await ns.join(`qg-${name}`); } catch { return null; }
  const ls = new Set<Listener>();
  const off = r.onPeers(c => { const o: Others = {}; for (const p of c.peers) if (!p.sameTab && p.presence?.state) o[p.peer] = p.presence.state as Record<string, unknown>; ls.forEach(f => f(o)); });
  return {
    kind: 'artifact',
    set(s) { r.presence({ state: s }).catch(() => {}); },
    onChange(f) { ls.add(f); return () => ls.delete(f); },
    leave() { off(); ls.clear(); r.leave().catch(() => {}); },
  };
}

// ───────── Same-browser tabs (BroadcastChannel) ─────────
function localRoom(name: string): LiveRoom {
  const me = Math.random().toString(36).slice(2);
  let bc: BroadcastChannel | null = null; try { bc = new BroadcastChannel(`qg-${name}`); } catch { /* unsupported */ }
  const seen: Record<string, { s: Record<string, unknown>; t: number }> = {};
  const ls = new Set<Listener>(); let last: Record<string, unknown> | null = null;
  const emit = () => { const o: Others = {}; for (const [k, v] of Object.entries(seen)) o[k] = v.s; ls.forEach(f => f(o)); };
  if (bc) bc.onmessage = e => { const d = e.data as { id: string; s?: Record<string, unknown>; bye?: boolean }; if (d.id === me) return; if (d.bye) delete seen[d.id]; else if (d.s) seen[d.id] = { s: d.s, t: Date.now() }; emit(); };
  const beat = setInterval(() => { if (last) bc?.postMessage({ id: me, s: last }); const now = Date.now(); let ch = false; for (const k in seen) if (now - seen[k].t > 6000) { delete seen[k]; ch = true; } if (ch) emit(); }, 1000);
  return {
    kind: 'local',
    set(s) { last = s; bc?.postMessage({ id: me, s }); },
    onChange(f) { ls.add(f); return () => ls.delete(f); },
    leave() { clearInterval(beat); bc?.postMessage({ id: me, bye: true }); bc?.close(); ls.clear(); },
  };
}

// ───────── Netlify Function relay (/api/live) ─────────
let relayOk: Promise<boolean> | null = null;
function relayAvailable(): Promise<boolean> {
  relayOk ??= fetch('/api/live', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"ping":true}' })
    .then(r => r.ok ? r.json().then(j => !!j.ok) : false).catch(() => false);
  return relayOk;
}
function relayRoom(name: string): LiveRoom {
  const peer = Math.random().toString(36).slice(2, 14).padEnd(8, '0');
  const fast = name.startsWith('live-');
  const ls = new Set<Listener>(); let last: Record<string, unknown> | null = null; let stopped = false; let busy = false; let dirty = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const call = (body: object) => fetch('/api/live', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: name, peer, ...body }), keepalive: true });
  const tick = async () => {
    if (stopped) return;
    if (busy) { dirty = true; return; }
    // The lobby only needs a slow heartbeat, and none while the app is in the background.
    if (!fast && document.hidden) { timer = setTimeout(tick, 4000); return; }
    busy = true; dirty = false;
    try {
      const r = await call({ state: last });
      if (r.ok) { const { others } = await r.json() as { others: Others }; if (!stopped) ls.forEach(f => f(others)); }
    } catch { /* offline for a moment: try again on the next tick */ }
    busy = false;
    if (!stopped) timer = setTimeout(tick, dirty ? 0 : fast ? 700 : 3500);
  };
  tick();
  return {
    kind: 'relay',
    set(s) { last = s; clearTimeout(timer); tick(); },
    onChange(f) { ls.add(f); return () => ls.delete(f); },
    leave() { stopped = true; clearTimeout(timer); ls.clear(); call({ leave: true }).catch(() => {}); },
  };
}

async function rawRoom(name: string): Promise<LiveRoom> {
  if (repo.mode === 'supabase') return supabaseRoom(name);
  const art = await artifactRoom(name); if (art) return art;
  if (await relayAvailable()) return relayRoom(name);
  return localRoom(name);
}

// One connection per room name inside a page, shared by every component that opens it.
const shared = new Map<string, { room: Promise<LiveRoom>; count: number }>();

/** Open a live room by name (lowercase letters, digits, - and .). Call leave() when done. */
export async function openRoom(name: string): Promise<LiveRoom> {
  let e = shared.get(name);
  if (!e) { e = { room: rawRoom(name), count: 0 }; shared.set(name, e); }
  e.count++;
  const room = await e.room; const entry = e; const mine = new Set<() => void>(); let left = false;
  return {
    kind: room.kind,
    set: s => { if (!left) room.set(s); },
    onChange: f => { const off = room.onChange(f); mine.add(off); return () => { off(); mine.delete(off); }; },
    leave: () => {
      if (left) return; left = true; mine.forEach(off => off());
      if (--entry.count <= 0) { shared.delete(name); room.leave(); } else room.set({ kind: 'none' });
    },
  };
}
