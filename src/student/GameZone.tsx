import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { useStore } from '../store';
import { Avatar, Empty, InlineAvatar, PageHead } from '../components/ui';
import { tmeta } from '../games/meta';
import { GamePlayer, canDuo } from '../games/GamePlayer';
import { bestScore, weeklyXp } from '../lib/analytics';
import { fmtDate } from '../lib/util';
import { cleanCode } from '../lib/live';

export function GameZone() {
  const { db, me } = useStore(); const nav = useNavigate();
  const [tab, setTab] = useState<'games' | 'arena'>('games');
  const [subj, setSubj] = useState('');
  const games = db.games.filter(g => g.published && !g.isTemplate && g.assignedTo.includes(me!.id) && (!subj || g.subjectId === subj));
  return (
    <div>
      <PageHead title={<>🎮 Game Zone</>} sub="Choose your favourite game — play solo or challenge a friend!">
        <div className="tabs" style={{ margin: 0 }}><button className={`tab ${tab === 'games' ? 'on' : ''}`} onClick={() => setTab('games')}>🕹️ Games</button><button className={`tab ${tab === 'arena' ? 'on' : ''}`} onClick={() => setTab('arena')}>🏆 Arena</button></div>
      </PageHead>
      {tab === 'games' ? <>
        <div className="row wrap mb">
          <button className={`chip chip-btn ${!subj ? 'on' : ''}`} onClick={() => setSubj('')}>All</button>
          {db.subjects.filter(s => !s.archived).map(s => <button key={s.id} className={`chip chip-btn ${subj === s.id ? 'on' : ''}`} onClick={() => setSubj(s.id)}>{s.icon} {s.name}</button>)}
        </div>
        {games.length ? <div className="grid auto">{games.map(g => { const m = tmeta(g.template); const b = bestScore(db, me!.id, g.id); return (
          <button key={g.id} className="game-card" onClick={() => nav(`/u/games/${g.id}`)}>
            <div className="gc-art" style={{ background: m.grad }}><span>{m.icon}</span></div>
            <div className="gc-body">
              <b>{g.name}</b><span className="small muted">{m.name} · {m.tagline}</span>
              <div className="row wrap" style={{ gap: 6, marginTop: 4 }}>{canDuo(db, g) && <span className="chip violet tiny">👥 2 players</span>}{b !== null && <span className="chip tiny">🏅 Best {b}</span>}</div>
            </div>
            <span className="play-dot"><Play size={16} fill="white" /></span>
          </button>); })}</div> : <Empty icon="🕹️" title="No games here yet">Your teacher can create games in the Galaxy Game Lab.</Empty>}
      </> : <Arena />}
    </div>
  );
}

function Arena() {
  const { db, me } = useStore(); const nav = useNavigate();
  const [code, setCode] = useState('');
  const st = db.students;
  const board = st.map(s => ({ s, xp: weeklyXp(db, s.id) })).sort((a, b) => b.xp - a.xp);
  const battles = db.activity.filter(a => a.kind === 'battle').sort((a, b) => b.at - a.at);
  const mine = battles.filter(a => a.studentId === me!.id);
  const wins = (id: string) => battles.filter(a => a.studentId === id && a.won).length;
  const other = st.find(s => s.id !== me!.id);
  const challenges = other ? db.games.filter(g => g.published && canDuo(db, g) && g.assignedTo.includes(me!.id)).map(g => ({ g, mine: bestScore(db, me!.id, g.id), theirs: bestScore(db, other.id, g.id) })).filter(c => c.theirs !== null && (c.mine === null || c.mine < c.theirs!)) : [];
  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="grid g2">
        <div className="card glow">
          <h3>📅 Weekly leaderboard <span className="tiny muted">(XP earned since Monday)</span></h3>
          <div className="list">{board.map((b, i) => <div key={b.s.id} className="list-item"><b style={{ fontSize: 22, width: 30 }}>{['🥇', '🥈', '🥉'][i] ?? i + 1}</b><Avatar s={b.s} /><b className="grow">{b.s.name}</b><span className="score-badge" style={{ fontSize: 18 }}>{b.xp} XP</span></div>)}</div>
          <p className="tiny dim mt-s">XP rewards effort, improvement and consistency — not only wins.</p>
        </div>
        <div className="card">
          <h3>⚔️ Head to head</h3>
          {st.length > 1 ? <div className="row" style={{ justifyContent: 'center', gap: 24 }}>
            {st.slice(0, 2).map((s, i) => <div key={s.id} style={{ display: 'contents' }}>{i === 1 && <div className="vs" style={{ fontSize: 40 }}>VS</div>}<div className="col" style={{ alignItems: 'center', gap: 4 }}><Avatar s={s} size="lg" /><b>{s.name}</b><span className="chip ok">{wins(s.id)} wins</span></div></div>)}
          </div> : <p className="muted">Needs two students.</p>}
          <p className="small muted mt" style={{ textAlign: 'center' }}>{Math.floor(battles.length / 2)} matches played together</p>
        </div>
      </div>
      <form className="card glow row wrap between" onSubmit={e => { e.preventDefault(); if (cleanCode(code).length === 4) nav(`/u/live/${cleanCode(code)}`); }}>
        <div><h3 style={{ margin: 0 }}>⚡ Live duel</h3><p className="small muted">Pick any 👥 game and press <b>Live challenge</b> — or join a friend's room with their code.</p></div>
        <div className="row"><input className="input" style={{ width: 130, textAlign: 'center', fontSize: 22, letterSpacing: 6, textTransform: 'uppercase', fontWeight: 900 }} maxLength={4} placeholder="CODE" aria-label="Room code" value={code} onChange={e => setCode(cleanCode(e.target.value))} /><button className="btn hot" disabled={code.length !== 4}>Join</button></div>
      </form>
      <div className="card">
        <h3>🎯 Friendly challenges</h3>
        {challenges.length ? <div className="list">{challenges.map(c => <div key={c.g.id} className="list-item clickable" onClick={() => nav(`/u/games/${c.g.id}`)}><span style={{ fontSize: 22 }}>{tmeta(c.g.template).icon}</span><div className="grow"><b>{other!.name} scored {c.theirs} in {c.g.name}</b><div className="tiny muted">{c.mine === null ? 'You haven\'t played it yet' : `Your best: ${c.mine}`} — can you beat it?</div></div><span className="chip warn">Accept →</span></div>)}</div>
          : <p className="small muted">No open challenges — you're ahead on every game! Play a new one to set a score for {other?.name ?? 'your friend'} to beat.</p>}
      </div>
      <div className="card">
        <h3>📜 Competition history</h3>
        {mine.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Date</th><th>Game</th><th>Opponent</th><th>Score</th><th>Result</th></tr></thead><tbody>
          {mine.slice(0, 20).map(a => { const opp = st.find(s => s.id === a.opponentId); const oppAct = battles.find(b => b.studentId === a.opponentId && b.refId === a.refId && Math.abs(b.at - a.at) < 60000); return <tr key={a.id}><td>{fmtDate(a.at)}</td><td>{a.title}</td><td>{opp && <InlineAvatar a={opp.avatar} />} {opp?.name}</td><td>{a.score}{oppAct ? ` – ${oppAct.score}` : ''}</td><td>{a.won ? <span className="chip ok">Won</span> : oppAct && oppAct.score === a.score ? <span className="chip">Tie</span> : <span className="chip">Good game</span>}</td></tr>; })}
        </tbody></table></div> : <p className="small muted">Challenge your friend in any 👥 game to start your history.</p>}
      </div>
    </div>
  );
}

export function PlayGame() {
  const { id } = useParams(); const { db } = useStore(); const nav = useNavigate();
  const g = db.games.find(x => x.id === id);
  if (!g) return <Empty title="Game not found" />;
  return <GamePlayer key={g.id} game={g} onExit={() => nav("/u/games")} />;
}
