import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../store';
import { Avatar, InlineAvatar, PageHead } from '../components/ui';
import { StudentStats } from '../components/StudentStats';
import { subjectAccuracy, topicStats, totals, weakTopics, weeklyXp, xpByDay } from '../lib/analytics';
import { downloadFile, toCsv, todayStr } from '../lib/util';
import { levelFor } from '../lib/xp';
import type { Db } from '../types';

const tip = { contentStyle: { background: '#140f4a', border: '1px solid rgba(140,160,255,.35)', borderRadius: 12, color: '#eef0ff' }, cursor: { fill: 'rgba(255,255,255,.05)' } };
const axis = { stroke: '#7c82b8', fontSize: 12, tickLine: false, axisLine: false };

export function exportReport(db: Db) {
  const rows: (string | number)[][] = [['Student', 'Level', 'XP', 'Streak', 'Badges', 'Accuracy %', 'Answered', 'Minutes', 'Games', 'Tests']];
  for (const s of db.students) { const T = totals(db, s.id); rows.push([s.name, levelFor(s.xp), s.xp, s.streak, s.badges.length, T.acc, T.answered, T.minutes, T.games, T.tests]); }
  rows.push([], ['Student', 'Subject', 'Topic', 'Correct', 'Total', 'Accuracy %']);
  for (const s of db.students) for (const t of topicStats(db, s.id).filter(x => x.total)) rows.push([s.name, db.subjects.find(x => x.id === t.topic.subjectId)?.name ?? '', t.topic.title, t.correct, t.total, t.acc ?? '']);
  rows.push([], ['Date', 'Student', 'Kind', 'Activity', 'Correct', 'Total', 'Score', 'XP', 'Seconds']);
  for (const a of db.activity.slice().sort((x, y) => x.at - y.at)) rows.push([new Date(a.at).toISOString(), db.students.find(s => s.id === a.studentId)?.name ?? '', a.kind, a.title, a.correct, a.total, a.score, a.xp, a.seconds]);
  downloadFile(`progress-report-${todayStr()}.csv`, toCsv(rows), 'text/csv');
}

export function AnalyticsPage() {
  const { db } = useStore();
  const [params] = useSearchParams();
  const [sel, setSel] = useState(params.get('s') || 'compare');
  const st = db.students;
  const subj = db.subjects.filter(s => !s.archived).map(s => { const row: Record<string, string | number> = { name: s.name }; st.forEach(x => { row[x.name] = subjectAccuracy(db, x.id).find(a => a.subject.id === s.id)?.acc ?? 0; }); return row; });
  const days = xpByDay(db, st[0]?.id ?? '', 14).map((d, i) => { const row: Record<string, string | number> = { day: d.day }; st.forEach(x => { row[x.name] = xpByDay(db, x.id, 14)[i].xp; }); return row; });
  return (
    <div>
      <PageHead title="Student Analytics" sub="Compare both students or dive into one.">
        <button className="btn" onClick={() => exportReport(db)}><Download size={16} /> Export report (CSV)</button>
      </PageHead>
      <div className="tabs"><button className={`tab ${sel === 'compare' ? 'on' : ''}`} onClick={() => setSel('compare')}>⚖️ Compare</button>{st.map(s => <button key={s.id} className={`tab ${sel === s.id ? 'on' : ''}`} onClick={() => setSel(s.id)}><InlineAvatar a={s.avatar} /> {s.name}</button>)}</div>
      {sel === 'compare' ? <div className="col" style={{ gap: 16 }}>
        <div className="card table-wrap"><table className="table"><thead><tr><th>Metric</th>{st.map(s => <th key={s.id}><div className="row"><Avatar s={s} size="sm" />{s.name}</div></th>)}</tr></thead><tbody>
          {([['Level', s => levelFor(s.xp)], ['Total XP', s => s.xp], ['XP this week', s => weeklyXp(db, s.id)], ['Streak', s => `${s.streak} 🔥`], ['Accuracy', s => `${totals(db, s.id).acc}%`], ['Questions answered', s => totals(db, s.id).answered], ['Correct / incorrect', s => `${totals(db, s.id).correct} / ${totals(db, s.id).wrong}`], ['Time learning', s => `${totals(db, s.id).minutes} min`], ['Games played', s => totals(db, s.id).games], ['Tests taken', s => totals(db, s.id).tests], ['Badges', s => s.badges.length], ['Needs practice', s => weakTopics(db, s.id, 3).map(w => w.topic.title).join(', ') || '—']] as [string, (s: typeof st[0]) => string | number][]).map(([l, f]) => <tr key={l}><td className="muted">{l}</td>{st.map(s => <td key={s.id}><b>{f(s)}</b></td>)}</tr>)}
        </tbody></table></div>
        <div className="grid g2">
          <div className="card"><h3>📚 Accuracy by subject</h3><div style={{ height: 260 }}><ResponsiveContainer><BarChart data={subj}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis domain={[0, 100]} unit="%" {...axis} width={40} /><Tooltip {...tip} /><Legend />{st.map(s => <Bar key={s.id} dataKey={s.name} fill={s.color} radius={[8, 8, 0, 0]} />)}</BarChart></ResponsiveContainer></div></div>
          <div className="card"><h3>⚡ XP per day</h3><div style={{ height: 260 }}><ResponsiveContainer><LineChart data={days}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="day" {...axis} interval={2} /><YAxis {...axis} width={36} /><Tooltip {...tip} /><Legend />{st.map(s => <Line key={s.id} type="monotone" dataKey={s.name} stroke={s.color} strokeWidth={3} dot={false} />)}</LineChart></ResponsiveContainer></div></div>
        </div>
      </div> : <StudentStats sid={sel} />}
    </div>
  );
}
