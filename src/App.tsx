import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store';
import { Particles, Planets, Logo } from './components/ui';
import { Login } from './Login';
import { StudentShell } from './student/StudentShell';
import { TeacherShell } from './teacher/TeacherShell';
import { ConfirmHost } from './components/confirm';
import { UiSounds } from './components/SoundToggle';

export function App() {
  const { ready, session, toasts } = useStore();
  return (
    <HashRouter>
      <UiSounds />
      <Planets />
      <Particles />
      <div className="app">
        {!ready ? <div className="login-wrap"><div className="brand"><span className="spin" style={{ display: 'inline-flex' }}><Logo /></span>Loading your galaxy…</div></div>
          : !session ? <Login />
          : <Routes>
              {session.role === 'teacher' ? <Route path="/studio/*" element={<TeacherShell />} /> : <Route path="/u/*" element={<StudentShell />} />}
              <Route path="*" element={<Navigate to={session.role === 'teacher' ? '/studio' : '/u'} replace />} />
            </Routes>}
      </div>
      <ConfirmHost />
      <div className="toasts" aria-live="polite">{toasts.map(t => <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>)}</div>
    </HashRouter>
  );
}
