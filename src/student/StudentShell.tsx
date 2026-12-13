import { NavLink, Route, Routes, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { LiveDuel, useLiveInvites } from './LiveDuel';
import { sfx } from '../lib/sound';
import { Home as HomeI, BookOpen, Target, Gamepad2, Bot, TrendingUp, Trophy, UserRound } from 'lucide-react';
import { useStore } from '../store';
import { Avatar, Logo } from '../components/ui';
import { SoundToggle } from '../components/SoundToggle';
import { Home } from './Home';
import { SubjectsPage, SubjectPage, TopicPage } from './Subjects';
import { PracticePage, RunSet } from './Practice';
import { GameZone, PlayGame } from './GameZone';
import { TutorPage } from './Tutor';
import { ProgressPage } from './Progress';
import { AchievementsPage } from './Achievements';
import { ProfilePage } from './Profile';
import { levelFor } from '../lib/xp';

const NAV = [
  { to: '/u', label: 'Home', icon: HomeI, end: true },
  { to: '/u/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/u/practice', label: 'Practice', icon: Target },
  { to: '/u/games', label: 'Game Zone', icon: Gamepad2 },
  { to: '/u/tutor', label: 'AI Tutor', icon: Bot },
  { to: '/u/progress', label: 'My Progress', icon: TrendingUp },
  { to: '/u/achievements', label: 'Achievements', icon: Trophy },
  { to: '/u/profile', label: 'Profile', icon: UserRound },
];

export function StudentShell() {
  const { me } = useStore();
  if (!me) return <div className="page"><p>Student profile not found. Ask your teacher.</p></div>;
  return (
    <>
      <header className="topbar">
        <Link to="/u" className="brand"><Logo /><span>Quiz Galaxy<small>Galaxy Explorer</small></span></Link>
        <nav className="navlinks">{NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `navlink ${isActive ? 'active' : ''}`}><n.icon />{n.label}</NavLink>)}</nav>
        <div style={{ marginLeft: 'auto' }}><SoundToggle /></div>
        <Link to="/u/profile" className="row" style={{ textDecoration: 'none', color: 'inherit', gap: 8 }}>
          <div style={{ textAlign: 'right' }} className="small me-text"><b>{me.name}</b><div className="tiny muted">Lvl {levelFor(me.xp)} · {me.xp} XP</div></div>
          <Avatar s={me} />
        </Link>
      </header>
      <main className="page">
        <Routes>
          <Route index element={<Home />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="subjects/:id" element={<SubjectPage />} />
          <Route path="topic/:id" element={<TopicPage />} />
          <Route path="practice" element={<PracticePage />} />
          <Route path="run/:id" element={<RunSet />} />
          <Route path="games" element={<GameZone />} />
          <Route path="games/:id" element={<PlayGame />} />
          <Route path="live/:code" element={<LiveDuel />} />
          <Route path="tutor" element={<TutorPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Routes>
      </main>
      <InviteBanner />
      <nav className="bottomnav">{NAV.slice(0, 6).map(n => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `navlink ${isActive ? 'active' : ''}`}><n.icon />{n.label.replace('My ', '').replace('Game Zone', 'Games')}</NavLink>)}</nav>
    </>
  );
}

/** "Aya challenges you to a live duel!" — pops up anywhere in Galaxy Explorer. */
function InviteBanner() {
  const nav = useNavigate();
  const [inv, setInv] = useState<{ code: string; from: { id: string; name: string; avatar: string; color: string }; gameName: string } | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const { decline } = useLiveInvites(i => setInv(prev => { if (i && i.code !== prev?.code) sfx.streak(); return i; }));
  if (!inv || dismissed.includes(inv.code) || location.hash.includes('/live/')) return null;
  return (
    <div className="invite-banner fade-in" role="alertdialog" aria-label="Live challenge invite">
      <Avatar s={inv.from} />
      <div className="grow"><b>⚡ {inv.from.name} challenges you to a live duel!</b><div className="small muted">{inv.gameName}</div></div>
      <button className="btn hot" onClick={() => { setDismissed(d => [...d, inv.code]); nav(`/u/live/${inv.code}`); }}>Join</button>
      <button className="btn ghost" onClick={() => { decline(inv.code); setDismissed(d => [...d, inv.code]); }}>Not now</button>
    </div>
  );
}
