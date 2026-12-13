import { Link, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useStore } from '../store';
import { Bar, Empty, Mascot } from '../components/ui';
import { BADGES, levelProgress, MISSION_GOAL } from '../lib/xp';
import { actsOf, activityIcon, subjectMastery, weakTopics } from '../lib/analytics';
import { daysBetween, fmtDate, todayStr } from '../lib/util';
import { tmeta } from '../games/meta';

export function Home() {
  const { db, me } = useStore(); const nav = useNavigate();
  const st = me!; const lp = levelProgress(st.xp);
  const today = todayStr();
  const mission = st.mission?.day === today ? st.mission : { done: 0, goal: MISSION_GOAL, claimed: false };
  const streakAlive = st.lastActiveDay && daysBetween(st.lastActiveDay, today) <= 1 ? st.streak : 0;
  const tests = db.sets.filter(s => s.kind === 'test' && s.assignedTo.includes(st.id) && s.dueDate && s.dueDate >= today).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));
  const nextTest = tests[0];
  const recent = actsOf(db, st.id).slice(-5).reverse();
  const weak = weakTopics(db, st.id, 3);
  const games = db.games.filter(g => g.published && g.assignedTo.includes(st.id) && !g.isTemplate).slice(0, 4);
  const greeting = useMemo(() => {
    const h = new Date().getHours();
    const opts = [`Explore. Learn. Conquer. Ready for today's mission?`, mission.claimed ? `Daily mission done — you're a star! ⭐` : `Your mission today: finish ${mission.goal} activities.`, streakAlive > 1 ? `🔥 ${streakAlive}-day streak — keep it alive!` : `Hoo-ray! Let's start a new learning streak! 🦉`];
    return { hello: h < 12 ? 'Good morning' : h < 18 ? 'Welcome back' : 'Good evening', msg: opts[Math.floor(Date.now() / 60000) % opts.length] };
  }, [mission.claimed, streakAlive]);

  return (
    <div className="col" style={{ gap: 18 }}>
      <section className="card glow hero">
        <div className="planet" />
        <div className="mascot-wrap"><Mascot size={190} /></div>
        <div style={{ position: 'relative' }}>
          <h1>{greeting.hello},<br /><span className="grad-text" style={{ fontSize: '1.25em' }}>{st.name}! 🚀</span></h1>
          <div className="bubble mt" style={{ display: 'inline-block' }}>{greeting.msg}</div>
        </div>
        <div className="col hero-stats" style={{ position: 'relative' }}>
          <div className="card" style={{ padding: 14 }}>
            <div className="row between"><b style={{ fontSize: 22 }}>⭐ {st.xp} <span className="small">XP</span></b><b>Level {lp.level}</b></div>
            <div className="mt-s"><Bar value={lp.pct} /></div><div className="tiny muted mt-s">{lp.needed - lp.into} XP to level {lp.level + 1}</div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="row between"><b>🎯 Today's Mission</b>{mission.claimed ? <span className="chip ok">+50 XP ✓</span> : <span className="chip">🎁 +50 XP</span>}</div>
            <div className="small muted mt-s">Complete {mission.goal} practice activities or games</div>
            <div className="mt-s"><Bar value={(Math.min(mission.done, mission.goal) / mission.goal) * 100} tone="cyan" /></div><div className="tiny dim mt-s">{Math.min(mission.done, mission.goal)} / {mission.goal}</div>
          </div>
        </div>
      </section>

      <section className="grid g4">
        <Link to="/u/subjects" className="tile t-purple"><span className="t-ico">📖</span><b>My Subjects</b><span>Study & Practice</span></Link>
        <Link to="/u/games" className="tile t-green"><span className="t-ico">🎮</span><b>Game Zone</b><span>Play & Compete</span></Link>
        <Link to="/u/progress" className="tile t-orange"><span className="t-ico">📊</span><b>My Progress</b><span>Track your growth</span></Link>
        <Link to="/u/tutor" className="tile t-cyan"><span className="t-ico">🦉</span><b>AI Tutor</b><span>Get help</span></Link>
      </section>

      <section className="grid g3">
        <div className="card">
          <div className="stat"><div className="ico">🔥</div><div><b>{streakAlive} day{streakAlive === 1 ? '' : 's'}</b><span>Learning streak</span></div></div>
          <div className="heat mt">{Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = todayStr(d); const n = db.activity.filter(a => a.studentId === st.id && todayStr(new Date(a.at)) === k).length; return <i key={i} title={k} style={{ background: n ? `rgba(34,211,238,${Math.min(1, .25 + n * .2)})` : undefined }} />; })}</div>
          <div className="tiny dim mt-s">Last 14 days</div>
        </div>
        <div className="card">
          {nextTest ? (() => { const d = daysBetween(today, nextTest.dueDate!); return <>
            <div className="stat"><div className="ico">⏰</div><div><b>{d === 0 ? 'Today!' : `${d} day${d > 1 ? 's' : ''}`}</b><span>until {nextTest.title}</span></div></div>
            <button className="btn primary block mt" onClick={() => nav(`/u/run/${nextTest.id}`)}>Take practice test</button></>; })()
            : <div className="stat"><div className="ico">📅</div><div><b>No tests</b><span>Nothing scheduled — great time to practise!</span></div></div>}
        </div>
        <div className="card">
          <div className="card-title"><h3 style={{ margin: 0 }}>🏅 Recent achievements</h3><Link to="/u/achievements" className="small">All</Link></div>
          {st.badges.length ? <div className="row wrap">{st.badges.slice(-4).reverse().map(b => { const d = BADGES.find(x => x.id === b.id); return d && <span key={b.id} className="chip violet" title={d.desc}>{d.icon} {d.name}</span>; })}</div> : <p className="small muted">Finish an activity to earn your first badge!</p>}
        </div>
      </section>

      <section className="grid g2">
        <div className="card">
          <h3>💡 Recommended for you</h3>
          {weak.length ? <div className="list">{weak.map(w => (
            <div key={w.topic.id} className="list-item clickable" onClick={() => nav(`/u/topic/${w.topic.id}`)}>
              <span style={{ fontSize: 22 }}>{db.subjects.find(s => s.id === w.topic.subjectId)?.icon}</span>
              <div className="grow"><b>{w.topic.title}</b><div className="tiny muted">{w.acc === null ? 'Not practised yet' : `${w.acc}% accuracy — let's improve it!`}</div></div>
              <span className="chip cyan">Practice →</span>
            </div>))}</div> : <Empty icon="🌟" title="You're doing great everywhere!" />}
        </div>
        <div className="card">
          <h3>🕘 Recent activity</h3>
          {recent.length ? <div className="list">{recent.map(a => (
            <div key={a.id} className="list-item"><span style={{ fontSize: 20 }}>{activityIcon(a)}</span><div className="grow"><b className="small">{a.title}</b><div className="tiny muted">{fmtDate(a.at)} · {a.total ? `${a.correct}/${a.total} correct` : `${a.score} pts`}{a.won ? ' · 🏆 won' : ''}</div></div><span className="chip violet">+{a.xp} XP</span></div>))}</div>
            : <Empty icon="🚀" title="No activity yet">Start with a game or a practice set!</Empty>}
        </div>
      </section>

      <section>
        <div className="row between mb"><h2>📚 Subject progress</h2><Link to="/u/subjects" className="small">See all</Link></div>
        <div className="grid auto">{db.subjects.filter(s => !s.archived).map(s => { const m = subjectMastery(db, st.id, s.id); return (
          <Link key={s.id} to={`/u/subjects/${s.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit', borderColor: s.color + '88' }}>
            <div className="row"><span style={{ fontSize: 32 }}>{s.icon}</span><div className="grow"><b>{s.name}</b><div className="tiny muted">{db.topics.filter(t => t.subjectId === s.id).length} topics</div></div><b style={{ color: s.color }}>{m}%</b></div>
            <div className="mt-s"><Bar value={m} tone="violet" /></div>
          </Link>); })}</div>
      </section>

      {games.length > 0 && <section>
        <div className="row between mb"><h2>🎮 Quick play</h2><Link to="/u/games" className="small">Game Zone →</Link></div>
        <div className="grid auto-s">{games.map(g => { const m = tmeta(g.template); return (
          <button key={g.id} className="game-card" onClick={() => nav(`/u/games/${g.id}`)}><div className="gc-art" style={{ background: m.grad, height: 90 }}><span style={{ fontSize: 46 }}>{m.icon}</span></div><div className="gc-body"><b style={{ fontSize: 15 }}>{g.name}</b><span className="tiny muted">{m.tagline}</span></div></button>); })}</div>
      </section>}
    </div>
  );
}
