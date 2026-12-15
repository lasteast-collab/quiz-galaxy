import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { get as idbGet, set as idbSet } from 'idb-keyval';
import type { Activity, AppSettings, Db, Session, Student } from '../types';
import { makeSeed, defaultGameSettings } from './seed';
import { applyEnglishUpdate, ENGLISH_CONTENT_VERSION } from './english';
import { applyScienceUpdate, SCIENCE_CONTENT_VERSION } from './science';

/**
 * Persistence is abstracted behind `Repo` so the UI never talks to storage directly.
 *  - SupabaseRepo: Postgres + Auth + Row-Level Security (recommended, permanent records).
 *  - LocalRepo: Demo Mode – IndexedDB in this browser only (clearly labelled in the UI).
 */
export type CollectionKind = 'subject' | 'topic' | 'question' | 'set' | 'game';
export const kindToKey = { subject: 'subjects', topic: 'topics', question: 'questions', set: 'sets', game: 'games' } as const;

export interface Repo {
  mode: 'local' | 'supabase' | 'netlify';
  restoreSession(): Promise<Session | null>;
  signInLocal?(role: 'teacher' | 'student', pin: string, studentId?: string, db?: Db): Promise<Session>;
  signInEmail?(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;
  load(): Promise<Db>;
  upsert(kind: CollectionKind, item: { id: string }): Promise<void>;
  remove(kind: CollectionKind, id: string): Promise<void>;
  saveStudent(s: Student): Promise<void>;
  saveSettings(s: AppSettings): Promise<void>;
  addActivity(a: Activity): Promise<void>;
  clearActivity(studentId: string): Promise<void>;
  replaceAll(db: Db): Promise<void>;
  accessToken?(): Promise<string | null>;
  changePassword?(newPassword: string): Promise<void>;
  /** Netlify mode: change a 4-digit passcode on the server. */
  changePin?(who: 'teacher' | 'student', next: string, current?: string, studentId?: string): Promise<void>;
}

// ───────────────────────── Local (demo) ─────────────────────────
const KEY = 'alu-db-v1';
const SKEY = 'alu-session-v1';
let memory: Db | null = null;

async function readLocal(): Promise<Db | null> {
  try { const v = await idbGet<Db>(KEY); if (v) return v; } catch { /* idb unavailable */ }
  try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch { /* storage unavailable */ }
  return memory;
}
async function writeLocal(db: Db) {
  memory = db;
  try { await idbSet(KEY, db); return; } catch { /* fall through */ }
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* memory only */ }
}
function sGet(): Session | null { try { const s = sessionStorage.getItem(SKEY); return s ? JSON.parse(s) : null; } catch { return null; } }
function sSet(s: Session | null) { try { s ? sessionStorage.setItem(SKEY, JSON.stringify(s)) : sessionStorage.removeItem(SKEY); } catch { /* ignore */ } }

export class LocalRepo implements Repo {
  mode = 'local' as const;
  private db: Db | null = null;
  async restoreSession() { return sGet(); }
  async signInLocal(role: 'teacher' | 'student', pin: string, studentId?: string, db?: Db): Promise<Session> {
    const d = db ?? await this.load();
    if (role === 'teacher') {
      if (pin !== d.settings.teacherPin) throw new Error('Wrong teacher passcode');
      const s: Session = { role: 'teacher' }; sSet(s); return s;
    }
    const st = d.students.find(x => x.id === studentId);
    if (!st || st.pin !== pin) throw new Error('Wrong passcode');
    const s: Session = { role: 'student', studentId: st.id }; sSet(s); return s;
  }
  async signOut() { sSet(null); }
  async load() {
    if (!this.db) {
      this.db = (await readLocal()) ?? makeSeed();
      // Migration: the second student was renamed from "Darine" to "Dareen".
      const st2 = this.db.students.find(s => s.id === 'st_2'); if (st2?.name === 'Darine') st2.name = 'Dareen';
      // Migration: replace the old sample English content with the workbook exercises (history is kept).
      if ((this.db.settings.contentVersion ?? 1) < ENGLISH_CONTENT_VERSION) this.db = applyEnglishUpdate(this.db, defaultGameSettings);
      // Migration: add the Science chapter on electrical energy.
      if ((this.db.settings.contentVersion ?? 1) < SCIENCE_CONTENT_VERSION) this.db = applyScienceUpdate(this.db, defaultGameSettings);
      await writeLocal(this.db);
    }
    return structuredClone(this.db);
  }
  private async mutate(fn: (db: Db) => void) { const db = this.db ?? await this.load(); fn(db); this.db = db; await writeLocal(db); }
  upsert(kind: CollectionKind, item: { id: string }) {
    return this.mutate(db => { const arr = db[kindToKey[kind]] as { id: string }[]; const i = arr.findIndex(x => x.id === item.id); i >= 0 ? (arr[i] = item) : arr.push(item); });
  }
  remove(kind: CollectionKind, id: string) {
    return this.mutate(db => { (db as any)[kindToKey[kind]] = (db[kindToKey[kind]] as { id: string }[]).filter(x => x.id !== id); });
  }
  saveStudent(s: Student) { return this.mutate(db => { db.students = db.students.map(x => x.id === s.id ? s : x); }); }
  saveSettings(s: AppSettings) { return this.mutate(db => { db.settings = s; }); }
  addActivity(a: Activity) { return this.mutate(db => { db.activity.push(a); }); }
  clearActivity(studentId: string) { return this.mutate(db => { db.activity = db.activity.filter(a => a.studentId !== studentId); }); }
  replaceAll(db: Db) { this.db = structuredClone(db); return writeLocal(this.db); }
}

// ───────────────────────── Supabase ─────────────────────────
export class SupabaseRepo implements Repo {
  mode = 'supabase' as const;
  sb: SupabaseClient;
  constructor(url: string, key: string) { this.sb = createClient(url, key); }

  private async sessionFromUser(): Promise<Session | null> {
    const { data: { user } } = await this.sb.auth.getUser();
    if (!user) return null;
    const { data, error } = await this.sb.from('profiles').select('role, student_id').eq('user_id', user.id).single();
    if (error || !data) throw new Error('This account has no profile yet. See README → "Create the three accounts".');
    return data.role === 'teacher' ? { role: 'teacher' } : { role: 'student', studentId: data.student_id };
  }
  async restoreSession() { try { return await this.sessionFromUser(); } catch { return null; } }
  async signInEmail(email: string, password: string) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    const s = await this.sessionFromUser();
    if (!s) throw new Error('Sign-in failed');
    return s;
  }
  async signOut() { await this.sb.auth.signOut(); }
  async changePassword(newPassword: string) { const { error } = await this.sb.auth.updateUser({ password: newPassword }); if (error) throw new Error(error.message); }
  async accessToken() { const { data } = await this.sb.auth.getSession(); return data.session?.access_token ?? null; }

  async load(): Promise<Db> {
    const [items, students, activity] = await Promise.all([
      this.sb.from('items').select('kind, data'),
      this.sb.from('students').select('data'),
      this.sb.from('activity').select('data').order('created_at'),
    ]);
    for (const r of [items, students, activity]) if (r.error) throw new Error(r.error.message);
    const seed = makeSeed();
    const db: Db = { subjects: [], topics: [], questions: [], sets: [], games: [], students: [], activity: [], settings: seed.settings };
    for (const row of items.data!) {
      if (row.kind === 'settings') db.settings = { ...seed.settings, ...row.data };
      else if (row.kind in kindToKey) (db[kindToKey[row.kind as CollectionKind]] as unknown[]).push(row.data);
    }
    db.students = students.data!.map(r => r.data);
    db.activity = activity.data!.map(r => r.data);
    return db;
  }
  private check(r: { error: { message: string } | null }) { if (r.error) throw new Error(r.error.message); }
  async upsert(kind: CollectionKind, item: { id: string }) { this.check(await this.sb.from('items').upsert({ id: item.id, kind, data: item, updated_at: new Date().toISOString() })); }
  async remove(_kind: CollectionKind, id: string) { this.check(await this.sb.from('items').delete().eq('id', id)); }
  async saveStudent(s: Student) { const { pin, ...safe } = s; this.check(await this.sb.from('students').upsert({ id: s.id, data: { ...safe, pin: '' } })); }
  async saveSettings(s: AppSettings) { this.check(await this.sb.from('items').upsert({ id: 'settings', kind: 'settings', data: { ...s, teacherPin: '' } })); }
  async addActivity(a: Activity) { this.check(await this.sb.from('activity').insert({ id: a.id, student_id: a.studentId, data: a, created_at: new Date(a.at).toISOString() })); }
  async clearActivity(studentId: string) { this.check(await this.sb.from('activity').delete().eq('student_id', studentId)); }
  async replaceAll(db: Db) {
    // Teacher-only restore from a backup file.
    this.check(await this.sb.from('items').delete().neq('id', '__none__'));
    const rows: { id: string; kind: string; data: unknown }[] = [{ id: 'settings', kind: 'settings', data: db.settings }];
    (Object.keys(kindToKey) as CollectionKind[]).forEach(k => (db[kindToKey[k]] as { id: string }[]).forEach(it => rows.push({ id: it.id, kind: k, data: it })));
    for (let i = 0; i < rows.length; i += 200) this.check(await this.sb.from('items').upsert(rows.slice(i, i + 200)));
    for (const s of db.students) await this.saveStudent(s);
    this.check(await this.sb.from('activity').delete().neq('id', '__none__'));
    const acts = db.activity.map(a => ({ id: a.id, student_id: a.studentId, data: a, created_at: new Date(a.at).toISOString() }));
    for (let i = 0; i < acts.length; i += 200) this.check(await this.sb.from('activity').upsert(acts.slice(i, i + 200)));
  }
}

// ───────── Netlify (Functions + Netlify Database) ─────────
/** Shared storage on the Galaxy Quiz Netlify site. Passcodes are checked on the server. */
export class NetlifyRepo implements Repo {
  mode = 'netlify' as const;
  private tokenKey = 'qg-token';
  private get token() { try { return localStorage.getItem(this.tokenKey); } catch { return null; } }
  private set token(v: string | null) { try { v ? localStorage.setItem(this.tokenKey, v) : localStorage.removeItem(this.tokenKey); } catch { /* storage blocked */ } }
  private async call<T = unknown>(path: string, body?: unknown): Promise<T> {
    const r = await fetch(`/api/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== 'login') { this.token = null; sSet(null); }
    if (r.status === 429) throw new Error('Too many tries — wait a minute and try again.');
    if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
    return j as T;
  }
  async restoreSession() {
    const s = sGet(); if (!s || !this.token) return null;
    try { await this.call('q/data'); return s; } catch { return null; }
  }
  async signInLocal(role: 'teacher' | 'student', pin: string, studentId?: string): Promise<Session> {
    const { token, session } = await this.call<{ token: string; session: Session }>('login', { role, pin, studentId });
    this.token = token; sSet(session); return session;
  }
  async signOut() { this.token = null; sSet(null); }
  async load(): Promise<Db> {
    const base = makeSeed();
    if (!this.token) {
      // Signed out: only what the sign-in screen needs (names and avatars, no data).
      const p = await this.call<{ students: Pick<Student, 'id' | 'name' | 'avatar' | 'color'>[]; teacherName: string }>('q/public');
      return { ...base, subjects: [], topics: [], questions: [], sets: [], games: [], activity: [],
        students: p.students.map(s => ({ ...s, pin: '', xp: 0, badges: [], streak: 0 })), settings: { ...base.settings, teacherName: p.teacherName, teacherPin: '' } };
    }
    const d = await this.call<Db>('q/data');
    return { ...d, settings: { ...base.settings, ...d.settings } };
  }
  async upsert(kind: CollectionKind, item: { id: string }) { await this.call('q/item', { kind, item }); }
  async remove(_kind: CollectionKind, id: string) { await this.call('q/item-delete', { id }); }
  async saveStudent(s: Student) {
    await this.call('q/student', { student: s });
    // A 4-digit pin typed by the teacher in Manage Students sets that student's new passcode.
    if (/^\d{4}$/.test(s.pin) && sGet()?.role === 'teacher') await this.call('q/pin', { who: 'student', studentId: s.id, next: s.pin });
  }
  async saveSettings(s: AppSettings) { await this.call('q/settings', { settings: { ...s, teacherPin: '' } }); }
  async addActivity(a: Activity) { await this.call('q/activity', { activity: a }); }
  async clearActivity(studentId: string) { await this.call('q/clear-activity', { studentId }); }
  async replaceAll(db: Db) { await this.call('q/restore', { db }); }
  async changePin(who: 'teacher' | 'student', next: string, current?: string, studentId?: string) { await this.call('q/pin', { who, next, current, studentId }); }
}

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const BACKEND = import.meta.env.VITE_BACKEND as string | undefined;
export const repo: Repo = URL_ && KEY_ ? new SupabaseRepo(URL_, KEY_) : BACKEND === 'netlify' ? new NetlifyRepo() : new LocalRepo();
export const supabaseUrl = URL_;
