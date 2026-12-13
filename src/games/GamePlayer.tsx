import { askConfirm } from '../components/confirm';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { newCode } from '../lib/live';
import { X, Volume2, VolumeX, Users, User } from 'lucide-react';
import type { Db, Game } from '../types';
import { useStore } from '../store';
import { tmeta } from './meta';
import { buildDeck, buildVocab, type Player, type PlayerResult, type GameProps } from './engine';
import { QuizBattle, KnowledgeRace, Survival, BossBattle, EscapeRoom } from './questionGames';
import { MemoryMatch, WordMaster, LuckyWheel, BrainJeopardy, MysteryChallenge } from './boardGames';
import { useFinish, type FinishResult } from '../engine/finish';
import { Avatar, Confetti, InlineAvatar, Mascot } from '../components/ui';
import { setGameSound, sfx } from '../lib/sound';
import { playRewards } from '../engine/finish';

export function canDuo(db: Db, g: Game) {
  return tmeta(g.template).supportsDuo && g.competitive && g.settings.mode !== 'single' && db.settings.competitionTemplates.includes(g.template) && db.students.length > 1;
}

function Template(p: GameProps & { topicNames: Record<string, string> }) {
  switch (p.game.template) {
    case 'quiz_battle': return <QuizBattle {...p} />;
    case 'knowledge_race': return <KnowledgeRace {...p} />;
    case 'survival': return <Survival {...p} />;
    case 'boss_battle': return <BossBattle {...p} />;
    case 'escape_room': return <EscapeRoom {...p} />;
    case 'memory_match': return <MemoryMatch {...p} />;
    case 'word_master': return <WordMaster {...p} />;
    case 'lucky_wheel': return <LuckyWheel {...p} />;
    case 'brain_jeopardy': return <BrainJeopardy {...p} />;
    case 'mystery_challenge': return <MysteryChallenge {...p} />;
  }
}

/** Lobby → play → results, for any template. `preview` = teacher test run, nothing is recorded. */
export function GamePlayer({ game, onExit, preview }: { game: Game; onExit: () => void; preview?: boolean }) {
  const { db, me } = useStore();
  const finish = useFinish();
  const nav = useNavigate();
  const m = tmeta(game.template);
  const [sound, setSound] = useState(game.settings.sound);
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<{ r: PlayerResult; f?: FinishResult }[] | null>(null);
  const [started] = useState(() => Date.now());
  const g = useMemo(() => ({ ...game, settings: { ...game.settings, sound } }), [game, sound]);
  const deck = useMemo(() => buildDeck(db, game, { sortByDifficulty: game.template === 'boss_battle', limit: ['brain_jeopardy', 'lucky_wheel', 'knowledge_race', 'escape_room', 'survival', 'mystery_challenge'].includes(game.template) ? 40 : undefined }), [db.questions, game, round]);
  const vocab = useMemo(() => buildVocab(db, game), [db.topics, db.questions, game, round]);
  const topicNames = Object.fromEntries(db.topics.map(t => [t.id, t.title]));
  useEffect(() => { setGameSound(sound); return () => setGameSound(true); }, [sound]);
  useEffect(() => { if (players) sfx.start(); }, [players]);

  const self: Player = me ?? { id: 'preview', name: 'Preview', avatar: '🧪', color: '#64748b' };
  const others = db.students.filter(s => s.id !== self.id);
  const duoAllowed = preview ? m.supportsDuo : canDuo(db, game);

  const done = async (rs: PlayerResult[]) => {
    const duo = rs.length > 1; const top = Math.max(...rs.map(r => r.score));
    const winners = rs.filter(r => r.score === top).length === 1 ? rs.filter(r => r.score === top).map(r => r.player.id) : [];
    const out: { r: PlayerResult; f?: FinishResult }[] = [];
    for (const r of rs) {
      if (preview || r.player.id === 'preview') { out.push({ r }); continue; }
      const f = await finish({
        studentId: r.player.id, kind: duo ? 'battle' : 'game', refId: game.id, title: game.name, subjectId: game.subjectId,
        answers: r.answers, score: r.score, seconds: (Date.now() - started) / 1000,
        won: duo ? winners.includes(r.player.id) : undefined, duo, opponentId: duo ? rs.find(x => x !== r)?.player.id : undefined,
      });
      out.push({ r, f });
    }
    winners.length || !duo ? sfx.win() : sfx.lose();
    playRewards(out.flatMap(o => o.f?.notes ?? []), 1.1);
    setResults(out);
  };

  const themeCls = `game-stage theme-${game.settings.theme}`;
  const header = (
    <div className="row between mb">
      <div className="row"><span style={{ fontSize: 34 }}>{m.icon}</span><div><h2>{game.name}</h2><span className="small muted">{m.name}{preview && ' · Preview mode (nothing is saved)'}</span></div></div>
      <div className="row"><button className="btn icon ghost" onClick={() => setSound(s => !s)} aria-label="Toggle sound">{sound ? <Volume2 /> : <VolumeX />}</button><button className="btn icon ghost" onClick={async () => (!players || results || await askConfirm('Quit this game? Progress will not be saved.')) && onExit()} aria-label="Quit"><X /></button></div>
    </div>
  );

  if (!players) return (
    <div className={themeCls}>{header}
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div className="col" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 110, filter: 'drop-shadow(0 12px 30px rgba(0,0,0,.5))' }}>{m.icon}</div>
          <p className="muted" style={{ maxWidth: 380 }}>{m.desc}</p>
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <span className="chip">📚 {db.subjects.find(s => s.id === game.subjectId)?.name}</span>
            <span className="chip">🎯 {game.settings.difficulty}</span>
            {game.settings.timePerQuestion > 0 && <span className="chip">⏱️ {game.settings.timePerQuestion}s / question</span>}
            {game.settings.duration > 0 && <span className="chip">⏳ {game.settings.duration} min</span>}
          </div>
        </div>
        <div className="col">
          {game.settings.mode !== 'duo' || !duoAllowed ? <button className="btn primary lg block" onClick={() => setPlayers([self])}><User /> Play solo</button> : null}
          {duoAllowed && (preview ? [{ id: 'preview2', name: 'Player 2', avatar: '🎮', color: '#0ea5e9' }] : others).map(o => (
            <button key={o.id} className="btn hot lg block" onClick={() => setPlayers([self, o])}><Users /> Challenge {o.name} <InlineAvatar a={o.avatar} /></button>
          ))}
          {duoAllowed && !preview && me && others.map(o => (
            <button key={'live' + o.id} className="btn primary lg block" onClick={() => nav(`/u/live/${newCode()}?host=1&game=${game.id}&to=${o.id}`)}>⚡ Live challenge {o.name} <span className="small" style={{ opacity: .85 }}>· on their own device</span></button>
          ))}
          {duoAllowed && <p className="small muted" style={{ textAlign: 'center' }}><b>Challenge</b> = take turns on this device. <b>Live challenge</b> = both play at the same time, each on your own phone or computer.</p>}
          {!duoAllowed && game.settings.mode !== 'single' && m.supportsDuo && <p className="tiny dim" style={{ textAlign: 'center' }}>Your teacher has set this game to solo play.</p>}
        </div>
      </div>
    </div>
  );

  if (results) {
    const duo = results.length > 1; const top = Math.max(...results.map(x => x.r.score)); const tie = results.filter(x => x.r.score === top).length > 1;
    return (
      <div className={themeCls}>{header}
        {(!duo || !tie) && <Confetti />}
        <div className="result-hero">
          <Mascot size={110} mood="wow" />
          <h1 className="grad-text">{duo ? (tie ? 'It\'s a tie! 🤝' : `${results.find(x => x.r.score === top)!.r.player.name} wins! 🏆`) : 'Game complete!'}</h1>
          <div className="row wrap mt" style={{ justifyContent: 'center', gap: 16 }}>
            {results.map(({ r, f }) => (
              <div key={r.player.id} className="card" style={{ minWidth: 220, textAlign: 'center' }}>
                <div className="row" style={{ justifyContent: 'center' }}><Avatar s={r.player} size="lg" /></div>
                <h3 className="mt-s" style={{ justifyContent: 'center' }}>{r.player.name} {duo && r.score === top && !tie && '👑'}</h3>
                <div className="score-badge" style={{ display: 'inline-block' }}>{r.score} pts</div>
                <div className="small muted mt-s">{r.answers.filter(a => a.correct).length} / {r.answers.length} correct</div>
                {f && <><b className="grad-text" style={{ fontSize: 20 }}>+{f.xp} XP</b><div className="row wrap" style={{ justifyContent: 'center', gap: 4, marginTop: 6 }}>{f.notes.map((n, i) => <span key={i} className="chip tiny">{n}</span>)}</div></>}
              </div>
            ))}
          </div>
          {duo && <p className="small muted mt">Both players earn XP for playing — improving matters more than winning! 💜</p>}
          <div className="row mt" style={{ justifyContent: 'center' }}>
            <button className="btn hot lg" onClick={() => { setResults(null); setRound(r => r + 1); }}>Rematch</button>
            <button className="btn lg" onClick={() => { setResults(null); setPlayers(null); setRound(r => r + 1); }}>Change players</button>
            <button className="btn lg ghost" onClick={onExit}>Exit</button>
          </div>
        </div>
      </div>
    );
  }

  return <div className={themeCls}>{header}<Template key={round} game={g} deck={deck} vocab={vocab} players={players} onDone={done} preview={preview} topicNames={topicNames} /></div>;
}
