import { useStore } from '../store';
import { Bar, PageHead } from '../components/ui';
import { BADGES, levelProgress, xpForLevel } from '../lib/xp';
import { fmtDate } from '../lib/util';

const TITLES = ['Rookie', 'Explorer', 'Navigator', 'Pilot', 'Commander', 'Star Captain', 'Galaxy Guardian', 'Nova Scholar', 'Cosmic Genius', 'Learning Legend'];

export function AchievementsPage() {
  const { me } = useStore(); const st = me!; const lp = levelProgress(st.xp);
  return (
    <div className="col" style={{ gap: 18 }}>
      <PageHead title="🏆 Achievements" sub={`${st.badges.length} of ${BADGES.length} badges collected`} />
      <div className="card glow">
        <div className="row between wrap"><div><span className="tiny muted">CURRENT RANK</span><h2 className="grad-text">Level {lp.level} · {TITLES[Math.min(TITLES.length - 1, lp.level - 1)]}</h2></div><b>{st.xp} XP</b></div>
        <div className="mt-s"><Bar value={lp.pct} /></div>
        <div className="row wrap mt" style={{ gap: 8 }}>{TITLES.map((t, i) => <span key={t} className={`chip ${i + 1 <= lp.level ? 'violet' : ''}`} style={{ opacity: i + 1 <= lp.level ? 1 : .5 }}>Lv {i + 1} {t} · {xpForLevel(i + 1)} XP</span>)}</div>
      </div>
      <div className="grid auto-s">{BADGES.map(b => { const got = st.badges.find(x => x.id === b.id); return (
        <div key={b.id} className={`badge-tile ${got ? '' : 'locked'}`}><div className="b-ico">{got ? b.icon : '🔒'}</div><b>{b.name}</b><span className="tiny muted">{b.desc}</span>{got && <span className="chip ok tiny">Earned {fmtDate(got.at)}</span>}</div>); })}</div>
      <div className="card"><h3>✨ How to earn XP</h3><div className="grid g3 small">
        <div className="list-item">✅ Correct answers — harder questions give more</div><div className="list-item">📈 +25 for beating your personal best</div><div className="list-item">🎯 +50 for completing your daily mission</div>
        <div className="list-item">🔥 Streak bonus every day you practise</div><div className="list-item">🤝 +10 for every two-player match, +20 for a win</div><div className="list-item">🏁 +10 just for finishing any activity</div>
      </div></div>
    </div>
  );
}
