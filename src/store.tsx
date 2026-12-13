import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Activity, AppSettings, Db, Session, Student } from './types';
import { repo, kindToKey, type CollectionKind } from './data/repo';
import { applyActivity, BADGES } from './lib/xp';
import { uid } from './lib/util';
import { makeSeed } from './data/seed';

interface Toast { id: string; text: string; tone: 'ok' | 'err' | 'info' }

interface Store {
  db: Db;
  session: Session | null;
  me: Student | null;
  ready: boolean;
  loginLocal: (role: 'teacher' | 'student', pin: string, studentId?: string) => Promise<void>;
  loginEmail: (email: string, pw: string) => Promise<void>;
  logout: () => Promise<void>;
  save: <T extends { id: string }>(kind: CollectionKind, item: T) => Promise<void>;
  remove: (kind: CollectionKind, id: string) => Promise<void>;
  saveStudent: (s: Student) => Promise<void>;
  saveSettings: (s: AppSettings) => Promise<void>;
  record: (a: Omit<Activity, 'id' | 'at'>) => Promise<{ activity: Activity; notes: string[] }>;
  resetStudent: (id: string) => Promise<void>;
  adjustXp: (id: string, delta: number, reason: string) => Promise<void>;
  restore: (db: Db) => Promise<void>;
  reload: () => Promise<void>;
  toast: (text: string, tone?: Toast['tone']) => void;
  toasts: Toast[];
}

const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);

const empty: Db = { ...makeSeed(), subjects: [], topics: [], questions: [], sets: [], games: [], students: [], activity: [] };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Db>(empty);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dbRef = useRef(db); dbRef.current = db;
  const sessRef = useRef(session); sessRef.current = session;

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = uid('t'); setToasts(t => [...t, { id, text, tone }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  }, []);

  const guard = useCallback(async (p: Promise<unknown>) => { try { await p; } catch (e) { toast((e as Error).message || 'Save failed', 'err'); throw e; } }, [toast]);

  const reload = useCallback(async () => { setDb(await repo.load()); }, []);

  useEffect(() => {
    (async () => {
      try {
        const s = await repo.restoreSession();
        if (repo.mode !== 'supabase' || s) setDb(await repo.load()); // the sign-in screen needs names and avatars
        if (s) setSession(s);
      } catch (e) { toast((e as Error).message, 'err'); }
      setReady(true);
    })();
  }, [toast]);

  useEffect(() => {
    const h = (e: Event) => toast(String((e as CustomEvent).detail), 'info');
    addEventListener('alu-toast', h); return () => removeEventListener('alu-toast', h);
  }, [toast]);

  // XP is the sum of a student's activity XP; badges are re-checked. Keeps profiles consistent.
  useEffect(() => {
    if (session?.role !== 'student') return;
    const st = db.students.find(s => s.id === session.studentId); if (!st) return;
    const acts = db.activity.filter(a => a.studentId === st.id);
    const xp = Math.max(0, acts.reduce((n, a) => n + a.xp, 0));
    const missing = BADGES.filter(b => !st.badges.some(x => x.id === b.id) && b.test({ ...st, xp }, acts, db));
    if (xp !== st.xp || missing.length) {
      const fixed = { ...st, xp, badges: [...st.badges, ...missing.map(b => ({ id: b.id, at: Date.now() }))] };
      setDb(d => ({ ...d, students: d.students.map(x => x.id === st.id ? fixed : x) }));
      repo.saveStudent(fixed).catch(() => {});
    }
  }, [session, db.activity.length]);

  // Shared storage: pick up changes made on other devices (every 20 s while visible, and on return).
  // Unchanged collections keep their identity so nothing mid-game reshuffles.
  useEffect(() => {
    if (repo.mode !== 'netlify' || !session) return;
    let busy = false;
    const sync = async () => {
      if (busy || document.hidden) return; busy = true;
      try {
        const next = await repo.load();
        setDb(cur => {
          let changed = false; const out = { ...cur } as Record<string, unknown>;
          for (const k of Object.keys(next) as (keyof Db)[]) if (JSON.stringify(cur[k]) !== JSON.stringify(next[k])) { out[k] = next[k]; changed = true; }
          return changed ? out as unknown as Db : cur;
        });
      } catch { /* offline: try again later */ }
      busy = false;
    };
    const t = setInterval(sync, 20000); const vis = () => { if (!document.hidden) sync(); };
    document.addEventListener('visibilitychange', vis); addEventListener('focus', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); removeEventListener('focus', vis); };
  }, [session]);

  const api = useMemo<Omit<Store, 'db' | 'session' | 'me' | 'ready' | 'toasts'>>(() => ({
    toast, reload,
    loginLocal: async (role, pin, studentId) => { const s = await repo.signInLocal!(role, pin, studentId, dbRef.current); if (repo.mode === 'netlify') setDb(await repo.load()); setSession(s); },
    loginEmail: async (email, pw) => { const s = await repo.signInEmail!(email, pw); setDb(await repo.load()); setSession(s); },
    logout: async () => { await repo.signOut(); setSession(null); if (repo.mode === 'supabase') setDb(empty); if (repo.mode === 'netlify') setDb(await repo.load()); },
    save: async (kind, item) => {
      const key = kindToKey[kind];
      setDb(d => { const arr = d[key] as { id: string }[]; const i = arr.findIndex(x => x.id === item.id); const next = [...arr]; i >= 0 ? (next[i] = item) : next.push(item); return { ...d, [key]: next }; });
      await guard(repo.upsert(kind, item));
    },
    remove: async (kind, id) => {
      const key = kindToKey[kind];
      setDb(d => ({ ...d, [key]: (d[key] as { id: string }[]).filter(x => x.id !== id) }));
      await guard(repo.remove(kind, id));
    },
    saveStudent: async s => { setDb(d => ({ ...d, students: d.students.map(x => x.id === s.id ? s : x) })); await guard(repo.saveStudent(s)); },
    saveSettings: async s => { setDb(d => ({ ...d, settings: s })); await guard(repo.saveSettings(s)); },
    record: async partial => {
      const d = dbRef.current;
      const activity: Activity = { ...partial, id: uid('act'), at: Date.now() };
      const st = d.students.find(s => s.id === activity.studentId);
      if (!st) throw new Error('Student not found');
      const { student, notes } = applyActivity(st, activity, d);
      setDb(x => ({ ...x, activity: [...x.activity, activity], students: x.students.map(s => s.id === student.id ? student : s) }));
      // In Supabase mode a student may only update their own profile row (RLS). The opponent's XP
      // is still safe: XP is re-derived from activity rows when they next sign in (see reconcile).
      const ses = sessRef.current;
      const canSave = repo.mode === 'local' || ses?.role === 'teacher' || (ses?.role === 'student' && ses.studentId === student.id);
      await guard(Promise.all([repo.addActivity(activity), canSave ? repo.saveStudent(student) : Promise.resolve()]));
      return { activity, notes };
    },
    resetStudent: async id => {
      const st = dbRef.current.students.find(s => s.id === id)!;
      const fresh: Student = { ...st, xp: 0, badges: [], streak: 0, lastActiveDay: undefined, mission: undefined, missionsDone: 0 };
      setDb(x => ({ ...x, activity: x.activity.filter(a => a.studentId !== id), students: x.students.map(s => s.id === id ? fresh : s) }));
      await guard(Promise.all([repo.clearActivity(id), repo.saveStudent(fresh)]));
    },
    adjustXp: async (id, delta, reason) => {
      const st = dbRef.current.students.find(s => s.id === id)!;
      const a: Activity = { id: uid('act'), studentId: id, kind: 'xp_adjust', title: reason || 'Teacher XP adjustment', score: 0, correct: 0, total: 0, seconds: 0, xp: delta, answers: [], at: Date.now() };
      const s2 = { ...st, xp: Math.max(0, st.xp + delta) };
      setDb(x => ({ ...x, activity: [...x.activity, a], students: x.students.map(s => s.id === id ? s2 : s) }));
      await guard(Promise.all([repo.addActivity(a), repo.saveStudent(s2)]));
    },
    restore: async next => { await guard(repo.replaceAll(next)); setDb(await repo.load()); },
  }), [toast, guard, reload]);

  const me = session?.role === 'student' ? db.students.find(s => s.id === session.studentId) ?? null : null;
  return <Ctx.Provider value={{ ...api, db, session, me, ready, toasts }}>{children}</Ctx.Provider>;
}
