import { useState } from 'react';
import { NavLink, Route, Routes, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, ListTree, PencilRuler, ClipboardCheck, Sparkles, Wand2, Library, BarChart3, Settings as SettingsI, LogOut, Menu } from 'lucide-react';
import { useStore } from '../store';
import { repo } from '../data/repo';
import { Logo } from '../components/ui';
import { SoundToggle } from '../components/SoundToggle';
import { Dashboard } from './Dashboard';
import { StudentsPage } from './Students';
import { SubjectsAdmin, TopicsAdmin } from './Content';
import { ExerciseBuilder, TestBuilder, AiGenerator } from './Builders';
import { GameCreator, GameLibrary } from './Games';
import { AnalyticsPage } from './Analytics';
import { SettingsPage } from './Settings';

const NAV = [
  { to: '/studio', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/studio/students', label: 'Manage Students', icon: Users },
  { to: '/studio/subjects', label: 'Manage Subjects', icon: BookOpen },
  { to: '/studio/topics', label: 'Manage Topics', icon: ListTree },
  { to: '/studio/exercises', label: 'Exercise Builder', icon: PencilRuler },
  { to: '/studio/tests', label: 'Test Builder', icon: ClipboardCheck },
  { to: '/studio/ai', label: 'AI Question Generator', icon: Sparkles },
  { to: '/studio/creator', label: 'Galaxy Game Lab', icon: Wand2 },
  { to: '/studio/library', label: 'Game Library', icon: Library },
  { to: '/studio/analytics', label: 'Student Analytics', icon: BarChart3 },
  { to: '/studio/settings', label: 'Settings', icon: SettingsI },
];

export function TeacherShell() {
  const { db, logout } = useStore();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const current = [...NAV].reverse().find(n => loc.pathname.startsWith(n.to))?.label ?? 'Mission Control';
  return (
    <div className="studio">
      <aside className={`sidebar ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
        <Link to="/studio" className="brand" style={{ marginBottom: 14, padding: '0 6px' }}><Logo /><span>Quiz Galaxy<small>Mission Control</small></span></Link>
        {NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><n.icon />{n.label}</NavLink>)}
        <div style={{ flex: 1 }} />
        <div className="tiny dim" style={{ padding: '8px 12px' }}>{repo.mode === 'netlify' ? '🔒 Shared on the Galaxy Quiz server' : repo.mode === 'supabase' ? '🔒 Supabase · secure storage' : '🧪 Demo Mode · this browser only'}</div>
        <button className="side-link" style={{ background: 'none', border: 0 }} onClick={logout}><LogOut />Sign out</button>
      </aside>
      <div className="studio-main">
        <header className="studio-head">
          <button className="btn icon ghost menu-btn" onClick={() => setOpen(o => !o)} aria-label="Menu"><Menu /></button>
          <b style={{ fontFamily: 'var(--font-h)', fontSize: 20 }}>{current}</b>
          <span className="grow" />
          <SoundToggle />
          <span className="small muted">👩‍🏫 {db.settings.teacherName}</span>
        </header>
        <main className="page">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="subjects" element={<SubjectsAdmin />} />
            <Route path="topics" element={<TopicsAdmin />} />
            <Route path="exercises" element={<ExerciseBuilder />} />
            <Route path="tests" element={<TestBuilder />} />
            <Route path="ai" element={<AiGenerator />} />
            <Route path="creator" element={<GameCreator />} />
            <Route path="creator/:id" element={<GameCreator />} />
            <Route path="library" element={<GameLibrary />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
