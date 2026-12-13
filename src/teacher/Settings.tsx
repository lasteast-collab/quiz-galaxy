import { askConfirm } from '../components/confirm';
import { useEffect, useState } from 'react';
import { Download, Upload, RefreshCw } from 'lucide-react';
import { useStore } from '../store';
import { ChangePasscode } from '../components/ChangePasscode';
import { repo } from '../data/repo';
import { Field, PageHead } from '../components/ui';
import { TEMPLATES } from '../games/meta';
import { aiStatus, type AiStatus } from '../lib/ai';
import { downloadFile, readFileText, todayStr } from '../lib/util';
import { exportReport } from './Analytics';
import { makeSeed, defaultGameSettings } from '../data/seed';
import { applyEnglishUpdate, ENGLISH_CONTENT_VERSION } from '../data/english';
import type { Db } from '../types';

export function SettingsPage() {
  const { db, saveSettings, restore, toast, save, remove } = useStore();
  const [updating, setUpdating] = useState(false);
  const updateEnglish = async () => {
    if (!(await askConfirm('Replace the old English sample exercises with the workbook exercises (Present Simple, time, New Words)? Student history is kept.', false))) return;
    setUpdating(true);
    try {
      const next = applyEnglishUpdate(db, defaultGameSettings);
      const kinds = [['topic', 'topics'], ['question', 'questions'], ['set', 'sets'], ['game', 'games']] as const;
      for (const [kind, key] of kinds) {
        const keep = new Set((next[key] as { id: string }[]).map(x => x.id));
        for (const old of db[key] as { id: string }[]) if (!keep.has(old.id)) await remove(kind, old.id);
        for (const it of next[key] as { id: string }[]) { const before = (db[key] as { id: string }[]).find(x => x.id === it.id); if (!before || JSON.stringify(before) !== JSON.stringify(it)) await save(kind, it); }
      }
      for (const sub of next.subjects) { const before = db.subjects.find(x => x.id === sub.id); if (before && before.description !== sub.description) await save('subject', sub); }
      await saveSettings({ ...db.settings, contentVersion: ENGLISH_CONTENT_VERSION });
      toast('English content updated ✅');
    } catch (e) { toast((e as Error).message, 'err'); }
    setUpdating(false);
  };
  const [s, setS] = useState(db.settings);
  const [ai, setAi] = useState<AiStatus | null>(null);
  useEffect(() => { aiStatus(true).then(setAi); }, []);
  const set = (p: Partial<typeof s>) => setS(x => ({ ...x, ...p }));
  const backup = () => downloadFile(`quiz-galaxy-backup-${todayStr()}.json`, JSON.stringify({ app: 'ai-learning-universe', version: 1, exportedAt: new Date().toISOString(), db }, null, 1));
  const doRestore = async (f: File) => {
    try {
      const j = JSON.parse(await readFileText(f)); const next: Db = j.db ?? j;
      if (!Array.isArray(next.subjects) || !Array.isArray(next.students)) throw new Error('This is not a Quiz Galaxy backup file.');
      if (!(await askConfirm(`Restore this backup from ${j.exportedAt ?? 'unknown date'}? Everything currently stored will be REPLACED.`))) return;
      await restore(next); toast('Backup restored');
    } catch (e) { toast((e as Error).message, 'err'); }
  };
  return (
    <div className="col" style={{ gap: 16 }}>
      <PageHead title="Settings" />
      <div className="grid g2">
        <div className="card col">
          <h3>👩‍🏫 Teacher</h3>
          <Field label="Display name"><input className="input" value={s.teacherName} onChange={e => set({ teacherName: e.target.value })} /></Field>
          <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={async () => { await saveSettings({ ...s, teacherPin: db.settings.teacherPin }); toast('Settings saved'); }}>Save settings</button>
        </div>
        <div className="card col">
          <h3>🤖 AI integration</h3>
          {ai && (ai.mode === 'live' ? <div className="chip ok" style={{ alignSelf: 'flex-start' }}>● Connected: {ai.provider} · {ai.model}</div> : <div className="demo-banner">🧪 <span><b>Demo mode.</b> {ai.reason}<br />AI features still work using rules over your own materials, and are labelled “demo”. To connect a real model, deploy the <code>ai</code> Edge Function and set your API key as a Supabase secret (README → AI integration). The key never touches the browser.</span></div>)}
          <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => aiStatus(true).then(setAi)}><RefreshCw size={14} /> Re-check connection</button>
          <label className="check"><input type="checkbox" checked={s.aiEnabled} onChange={e => set({ aiEnabled: e.target.checked })} /> Use the live AI model when available</label>
          <label className="check"><input type="checkbox" checked={s.aiRequireSources} onChange={e => set({ aiRequireSources: e.target.checked })} /> Only answer/generate when the topic has teacher materials (recommended)</label>
          <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={async () => { await saveSettings({ ...s, teacherPin: db.settings.teacherPin }); toast('Settings saved'); }}>Save AI settings</button>
        </div>
      </div>
      {(db.settings.contentVersion ?? 1) < ENGLISH_CONTENT_VERSION && db.subjects.some(x => x.id === 's_en') && <div className="card row between wrap" style={{ borderColor: 'var(--cyan)' }}>
        <div><h3>📘 New English exercises available</h3><p className="small muted">Built from your workbook pages: Present Simple, What\'s the time?, the train timetable and the New Words lists. Replaces the old sample English exercises; student history is kept.</p></div>
        <button className="btn primary" disabled={updating} onClick={updateEnglish}>{updating ? 'Updating…' : 'Update English content'}</button>
      </div>}
      <div className="card"><ChangePasscode who="teacher" /></div>
      <div className="card col">
        <h3>⚔️ Competition</h3>
        <p className="small muted">Which game types may be played two-player. Each game can also switch competition off in the Galaxy Game Lab.</p>
        <div className="row wrap">{TEMPLATES.filter(t => t.supportsDuo).map(t => <button key={t.id} className={`chip chip-btn ${s.competitionTemplates.includes(t.id) ? 'on' : ''}`} onClick={() => set({ competitionTemplates: s.competitionTemplates.includes(t.id) ? s.competitionTemplates.filter(x => x !== t.id) : [...s.competitionTemplates, t.id] })}>{t.icon} {t.name}</button>)}</div>
        <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={async () => { await saveSettings({ ...s, teacherPin: db.settings.teacherPin }); toast('Saved'); }}>Save</button>
      </div>
      <div className="card col">
        <h3>💾 Backup & export</h3>
        <p className="small muted">Storage: <b>{repo.mode === 'supabase' ? 'Supabase (Postgres, secure, permanent)' : repo.mode === 'netlify' ? 'Galaxy Quiz server (Netlify Database, shared by every device)' : 'Demo Mode — this browser only. Download backups regularly!'}</b></p>
        <div className="row wrap">
          <button className="btn" onClick={backup}><Download size={16} /> Download full backup (.json)</button>
          <label className="btn"><Upload size={16} /> Restore from backup<input type="file" accept=".json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) doRestore(f); e.target.value = ''; }} /></label>
          <button className="btn" onClick={() => exportReport(db)}><Download size={16} /> Progress report (.csv)</button>
          {repo.mode === 'local' && <button className="btn danger" onClick={async () => { if (await askConfirm('Erase ALL data in this browser and reload the starter content? Download a backup first if you need it.')) { await restore(makeSeed()); toast('Reset to starter content'); } }}>Reset demo data</button>}
        </div>
      </div>
    </div>
  );
}
