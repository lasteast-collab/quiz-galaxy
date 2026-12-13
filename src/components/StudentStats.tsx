import { Bar as RBar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../store';
import { Bar, Empty, Ring } from './ui';
import { activityIcon, actsOf, subjectAccuracy, topicStats, totals, weakTopics, xpByDay } from '../lib/analytics';
import { fmtDate } from '../lib/util';
import { levelProgress } from '../lib/xp';

const tip = { contentStyle: { background: '#140f4a', border: '1px solid rgba(140,160,255,.35)', borderRadius: 12, color: '#eef0ff' }, cursor: { fill: 'rgba(255,255,255,.05)' } };
const axis = { stroke: '#7c82b8', fontSize: 12, tickLine: false, axisLine: false };

/** Full progress dashboard for one student — shared by the student and the teacher views. */
export function StudentStats({ sid }: { sid: string }) {
  const { db } = useStore();
  const st = db.students.find(s => s.id === sid)!;
  const T = totals(db, sid); const lp = levelProgress(st.xp);
  const subj = subjectAccuracy(db, sid);
  const days = xpByDay(db, sid, 14);
  const ts = topicStats(db, sid).filter(t => t.total > 0).sort((a, b) => (a.acc ?? 0) - (b.acc ?? 0));
  const weak = weakTopics(db, sid, 5);
  const acts = actsOf(db, sid);
  const games = acts.filter(a => a.kind === 'game' || a.kind === 'battle').slice(-8);
  const tests = acts.filter(a => a.kind === 'test');
  // improvement: accuracy of first half vs second half of history
  const half = Math.floor(acts.length / 2);
  const accOf = (xs: typeof acts) => { const c = xs.reduce((n, a) => n + a.correct, 0); const t = xs.reduce((n, a) => n + a.total, 0); return t ? Math.round((c / t) * 100) : null; };
  const early = accOf(acts.slice(0, half)); const late = accOf(acts.slice(half));
  let cum = 0; const growth = acts.map(a => ({ name: fmtDate(a.at), acc: a.total ? Math.round((a.correct / a.total) * 100) : null, xp: (cum += a.xp) })).filter(x => x.acc !== null);

  if (!acts.length) return <Empty icon="📈" title="No progress data yet">Complete an exercise or a game and your charts will appear here.</Empty>;
  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="grid g4">
        <div className="card"><div className="stat"><div className="ico">⭐</div><div><b>{st.xp}</b><span>XP · Level {lp.level}</span></div></div></div>
        <div className="card"><div className="stat"><div className="ico">✅</div><div><b>{T.correct}</b><span>correct of {T.answered}</span></div></div></div>
        <div className="card"><div className="stat"><div className="ico">⏱️</div><div><b>{T.minutes}m</b><span>time learning</span></div></div></div>
        <div className="card"><div className="stat"><div className="ico">📈</div><div><b>{early !== null && late !== null ? `${late - early >= 0 ? '+' : ''}${late - early}%` : '—'}</b><span>accuracy change</span></div></div></div>
      </div>
      <div className="grid g3">
        <div className="card col" style={{ alignItems: 'center' }}>
          <h3 style={{ alignSelf: 'flex-start' }}>🎯 Overall accuracy</h3>
          <Ring value={T.acc} label="correct answers" color="#fbbf24" />
          <div style={{ width: '100%', height: 140 }}>
            <ResponsiveContainer><PieChart><Pie data={[{ name: 'Correct', v: T.correct }, { name: 'Incorrect', v: T.wrong }]} dataKey="v" innerRadius={38} outerRadius={58} paddingAngle={3} stroke="none"><Cell fill="#22c55e" /><Cell fill="#f43f5e" /></Pie><Tooltip {...tip} /></PieChart></ResponsiveContainer>
          </div>
          <div className="row small"><span className="chip ok">✔ {T.correct}</span><span className="chip err">✘ {T.wrong}</span></div>
        </div>
        <div className="card span2">
          <h3>📚 Subject performance</h3>
          <div style={{ height: 250 }}><ResponsiveContainer><BarChart data={subj.map(s => ({ name: s.subject.name, acc: s.acc, color: s.subject.color }))}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis domain={[0, 100]} unit="%" {...axis} width={40} /><Tooltip {...tip} /><RBar dataKey="acc" name="Accuracy" radius={[10, 10, 0, 0]}>{subj.map((s, i) => <Cell key={i} fill={s.subject.color} />)}</RBar></BarChart></ResponsiveContainer></div>
        </div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h3>⚡ XP & time — last 14 days</h3>
          <div style={{ height: 220 }}><ResponsiveContainer><BarChart data={days}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="day" {...axis} interval={1} /><YAxis {...axis} width={34} /><Tooltip {...tip} /><RBar dataKey="xp" name="XP" fill="#a855f7" radius={[8, 8, 0, 0]} /><RBar dataKey="minutes" name="Minutes" fill="#22d3ee" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="card">
          <h3>📈 Improvement over time</h3>
          {growth.length > 1 ? <div style={{ height: 220 }}><ResponsiveContainer><LineChart data={growth}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis domain={[0, 100]} unit="%" {...axis} width={40} /><Tooltip {...tip} /><Line type="monotone" dataKey="acc" name="Accuracy" stroke="#fbbf24" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div> : <p className="small muted">Complete a few more activities to see your trend.</p>}
        </div>
      </div>
      <div className="grid g2">
        <div className="card">
          <h3>🗂️ Topic performance</h3>
          {ts.length ? <div className="list">{ts.map(t => <div key={t.topic.id} className="list-item"><div className="grow"><b className="small">{t.topic.title}</b><div className="mt-s"><Bar value={t.acc ?? 0} tone={(t.acc ?? 0) >= 80 ? 'cyan' : 'violet'} /></div></div><span className="chip">{t.acc}% · {t.correct}/{t.total}</span></div>)}</div> : <p className="muted small">No topic data yet.</p>}
        </div>
        <div className="col">
          <div className="card"><h3>🎯 Needs more practice</h3>{weak.length ? <div className="row wrap">{weak.map(w => <span key={w.topic.id} className="chip warn">{w.topic.title} {w.acc !== null ? `· ${w.acc}%` : '· new'}</span>)}</div> : <p className="small muted">No weak areas — fantastic!</p>}</div>
          <div className="card"><h3>🎮 Game scores</h3>{games.length ? <div style={{ height: 160 }}><ResponsiveContainer><BarChart data={games.map(g => ({ name: fmtDate(g.at), score: g.score, title: g.title }))}><XAxis dataKey="name" {...axis} /><YAxis {...axis} width={40} /><Tooltip {...tip} /><RBar dataKey="score" name="Score" fill="#22c55e" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="small muted">No games played yet.</p>}</div>
        </div>
      </div>
      <div className="grid g2">
        <div className="card"><h3>📝 Test results</h3>{tests.length ? <div className="list">{tests.slice().reverse().map(a => <div key={a.id} className="list-item"><span>📝</span><div className="grow"><b className="small">{a.title}</b><div className="tiny muted">{fmtDate(a.at)}</div></div><span className={`chip ${a.correct / a.total >= .8 ? 'ok' : a.correct / a.total >= .5 ? 'warn' : 'err'}`}>{Math.round((a.correct / Math.max(1, a.total)) * 100)}%</span></div>)}</div> : <p className="small muted">No tests taken yet.</p>}</div>
        <div className="card"><h3>🕘 Practice history</h3><div className="list" style={{ maxHeight: 320, overflow: 'auto' }}>{acts.slice().reverse().slice(0, 25).map(a => <div key={a.id} className="list-item"><span>{activityIcon(a)}</span><div className="grow"><b className="small">{a.title}</b><div className="tiny muted">{fmtDate(a.at)} · {Math.round(a.seconds / 60)} min</div></div><span className="chip">{a.total ? `${a.correct}/${a.total}` : `${a.score} pts`}</span><span className="chip violet">+{a.xp}</span></div>)}</div></div>
      </div>
    </div>
  );
}
