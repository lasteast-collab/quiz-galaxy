import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Copy, X, Wifi, WifiOff } from 'lucide-react';
import { useStore } from '../store';
import { Avatar, Confetti, Empty, Mascot } from '../components/ui';
import { QuestionView } from '../engine/QuestionView';
import { correctText, QUICK_TYPES } from '../engine/grading';
import { buildDeck, pointsFor } from '../games/engine';
import { tmeta } from '../games/meta';
import { useFinish, playRewards, type FinishResult } from '../engine/finish';
import { openRoom, LIVE_LABEL, type LiveRoom, type Others, cleanCode } from '../lib/live';
import { sfx } from '../lib/sound';
import type { Game, Question } from '../types';

/*
 * LIVE DUEL — both students play on their own device at the same time.
 * The challenger is the "host": it picks the questions and moves the game forward.
 * Each side publishes one absolute state object; scores come from each player's own answers.
 */
type Phase = 'waiting' | 'countdown' | 'question' | 'reveal' | 'done' | 'declined';
interface PlayerInfo { id: string; name: string; avatar: string; color: string }
interface Mine { role: 'host' | 'guest'; player: PlayerInfo; score: number; answers: Record<number, { c: boolean | null; p: number }>; ready: boolean; declined?: boolean }
interface HostExtra { phase: Phase; qi: number; total: number; q?: Question; gameId: string; gameName: string; template: string; limit: number; v: number }

const COUNTDOWN = 3, REVEAL = 2600;

export function LiveDuel() {
  const { code: raw = '' } = useParams(); const [sp] = useSearchParams(); const nav = useNavigate();
  const code = cleanCode(raw); const role: 'host' | 'guest' = sp.get('host') === '1' ? 'host' : 'guest';
  const { db, me } = useStore();
  const game = db.games.find(g => g.id === sp.get('game')) ?? null;
  if (!me) return null;
  if (role === 'host' && !game) return <Empty title="Game not found" />;
  return <Duel key={code + role} code={code} role={role} game={game} to={sp.get('to') ?? undefined} onExit={() => nav('/u/games')} />;
}

function Duel({ code, role, game, onExit, to }: { code: string; role: 'host' | 'guest'; game: Game | null; onExit: () => void; to?: string }) {
  const { db, me } = useStore(); const finish = useFinish();
  const player: PlayerInfo = { id: me!.id, name: me!.name, avatar: me!.avatar, color: me!.color };
  const roomRef = useRef<LiveRoom | null>(null);
  const [kind, setKind] = useState<LiveRoom['kind'] | null>(null);
  const [others, setOthers] = useState<Others>({});
  const [lastSeen, setLastSeen] = useState(Date.now());
  // my state
  const [answers, setAnswers] = useState<Mine['answers']>({});
  const score = Object.values(answers).reduce((n, a) => n + a.p, 0);
  // host-only game control
  // Live duels favour quick one-tap / short-typing questions, so both players race on equal terms.
  const deck = useMemo(() => {
    if (role !== 'host' || !game) return [];
    const all = buildDeck(db, game, { limit: 60 }); const quick = all.filter(x => QUICK_TYPES.includes(x.type));
    return (quick.length >= 3 ? quick : all).slice(0, Math.max(3, game.settings.numQuestions));
  }, []);
  const limit = Math.max(10, game?.settings.timePerQuestion || 20);
  const [host, setHost] = useState<HostExtra | null>(role === 'host' && game ? { phase: 'waiting', qi: 0, total: deck.length, gameId: game.id, gameName: game.name, template: game.template, limit, v: 0 } : null);
  // what the guest learns from the host
  const opp = Object.values(others).find(o => (o.player as PlayerInfo | undefined)?.id && (o.player as PlayerInfo).id !== player.id) as (Mine & Partial<HostExtra>) | undefined;
  const ctl: HostExtra | null = role === 'host' ? host : opp && opp.role === 'host' ? (opp as unknown as HostExtra) : null;
  const [result, setResult] = useState<FinishResult | null>(null);
  const [left, setLeft] = useState(limit);
  const myLog = useRef<{ q: Question; correct: boolean | null }[]>([]);
  const started = useRef(Date.now());

  // connect
  useEffect(() => {
    let alive = true; let off = () => {};
    openRoom(`live-${code}`).then(r => {
      if (!alive) { r.leave(); return; }
      roomRef.current = r; setKind(r.kind);
      off = r.onChange(o => { setOthers(o); setLastSeen(Date.now()); });
    });
    return () => { alive = false; off(); roomRef.current?.leave(); };
  }, [code]);

  // publish my state (and re-send on a heartbeat, because messages can drop)
  const mine = { role, player, score, answers, ready: true, ...(role === 'host' && host ? { ...host, q: host.phase === 'question' || host.phase === 'reveal' ? deck[host.qi] : undefined } : {}) };
  const mineJson = JSON.stringify(mine);
  useEffect(() => { roomRef.current?.set(JSON.parse(mineJson)); }, [mineJson, kind]);
  useEffect(() => { const t = setInterval(() => roomRef.current?.set(JSON.parse(mineJson)), 1500); return () => clearInterval(t); }, [mineJson]);

  // host: start when the guest arrives
  useEffect(() => {
    if (role !== 'host' || !host) return;
    if (host.phase === 'waiting' && opp?.ready && !opp.declined) { sfx.start(); setHost({ ...host, phase: 'countdown', v: host.v + 1 }); }
    if (host.phase === 'waiting' && opp?.declined) setHost({ ...host, phase: 'declined' });
  }, [opp?.ready, opp?.declined]);

  // host: countdown → question → reveal → next
  useEffect(() => {
    if (role !== 'host' || !host) return;
    if (host.phase === 'countdown') { const t = setTimeout(() => setHost(h => h && ({ ...h, phase: 'question', v: h.v + 1 })), COUNTDOWN * 1000); return () => clearTimeout(t); }
    if (host.phase === 'reveal') {
      const t = setTimeout(() => setHost(h => h && (h.qi + 1 >= h.total ? { ...h, phase: 'done', v: h.v + 1 } : { ...h, qi: h.qi + 1, phase: 'question', v: h.v + 1 })), REVEAL);
      return () => clearTimeout(t);
    }
  }, [host?.phase, host?.qi]);
  // host: reveal when both answered, or when time is up (+1.5 s grace for the network)
  useEffect(() => {
    if (role !== 'host' || host?.phase !== 'question') return;
    const both = answers[host.qi] !== undefined && opp?.answers?.[host.qi] !== undefined;
    if (both) { setHost(h => h && ({ ...h, phase: 'reveal', v: h.v + 1 })); return; }
    const t = setTimeout(() => setHost(h => h && h.phase === 'question' && h.qi === host.qi ? { ...h, phase: 'reveal', v: h.v + 1 } : h), (limit + 1.5) * 1000);
    return () => clearTimeout(t);
  }, [host?.phase, host?.qi, answers, opp?.answers]);

  useSendInvite(role === 'host' && host?.phase === 'waiting' && to && game ? { code, to, gameName: game.name } : null, () => setHost(h => h && h.phase === 'waiting' ? { ...h, phase: 'declined' } : h));

  // per-question countdown on both devices
  const phase: Phase = ctl?.phase ?? 'waiting'; const qi = ctl?.qi ?? 0;
  const q = role === 'host' ? deck[qi] : (ctl?.q as Question | undefined);
  useEffect(() => { setLeft(ctl?.limit ?? limit); }, [qi, phase === 'question']);
  useEffect(() => {
    if (phase !== 'question' || answers[qi] !== undefined) return;
    if (left <= 0) { answer(false); return; }
    if (left <= 5) left <= 3 ? sfx.tickUrgent() : sfx.tick();
    const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t);
  }, [left, phase, qi, answers[qi]]);

  function answer(c: boolean | null) {
    if (!q || answers[qi] !== undefined || phase !== 'question') return;
    c ? sfx.correct() : sfx.wrong();
    const g = game ?? ({ settings: { pointsCorrect: 100, pointsWrong: 0, speedBonus: true, timePerQuestion: ctl?.limit ?? limit } } as Game);
    const p = Math.max(0, pointsFor({ ...g, settings: { ...g.settings, timePerQuestion: ctl?.limit ?? limit } }, q, c, left));
    myLog.current.push({ q, correct: c });
    setAnswers(a => ({ ...a, [qi]: { c, p } }));
  }

  // finished → record my own result once
  const recorded = useRef(false);
  const oppScore = opp?.score ?? 0;
  useEffect(() => {
    if (phase !== 'done' || recorded.current) return;
    recorded.current = true;
    const won = score > oppScore; const tie = score === oppScore;
    (won ? sfx.win : tie ? sfx.coin : sfx.lose)();
    finish({ studentId: player.id, kind: 'battle', refId: ctl?.gameId ?? game?.id, title: `⚡ Live: ${ctl?.gameName ?? game?.name ?? 'Duel'}`, subjectId: game?.subjectId ?? db.games.find(g => g.id === ctl?.gameId)?.subjectId,
      answers: myLog.current, score, seconds: (Date.now() - started.current) / 1000, won, duo: true, opponentId: opp?.player?.id })
      .then(r => { setResult(r); playRewards(r.notes, 1.2); });
  }, [phase]);

  // guest without a host for a while, or opponent vanished mid-game
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const oppGone = !!opp === false && phase !== 'waiting' && phase !== 'done' && now - lastSeen > 10000;

  const theme = `game-stage theme-${game?.settings.theme ?? 'neon'}`;
  const oppInfo = opp?.player;
  const progress = (a?: Mine['answers']) => Object.keys(a ?? {}).length;
  const total = ctl?.total ?? deck.length;

  const header = (
    <div className="row between mb">
      <div className="row"><span style={{ fontSize: 34 }}>⚡</span><div><h2>Live Duel{ctl?.gameName ? `: ${ctl.gameName}` : ''}</h2>
        <span className="small muted row" style={{ gap: 6 }}>{kind ? <><Wifi size={14} /> {LIVE_LABEL[kind]}</> : <><WifiOff size={14} /> Connecting…</>}</span></div></div>
      <button className="btn icon ghost" onClick={onExit} aria-label="Leave"><X /></button>
    </div>
  );

  const board = (
    <div className="row" style={{ justifyContent: 'center', gap: 'clamp(10px,4vw,40px)' }}>
      {[{ p: player, s: score, a: answers, me: true }, { p: oppInfo, s: oppScore, a: opp?.answers, me: false }].map((x, i) => <div key={i} style={{ display: 'contents' }}>
        {i === 1 && <div className="vs">VS</div>}
        <div className="player-card" style={{ minWidth: 140 }}>
          {x.p ? <Avatar s={x.p} size="lg" /> : <div className="avatar lg" style={{ opacity: .4 }}>?</div>}
          <b>{x.p?.name ?? 'Waiting…'}{x.me && ' (you)'}</b>
          <span className="score-badge" style={i ? { background: 'linear-gradient(135deg,#0ea5e9,#2563eb)' } : undefined}>{x.s}</span>
          {total > 0 && <div style={{ width: 120 }}><div className="bar cyan"><i style={{ width: `${(progress(x.a) / total) * 100}%` }} /></div></div>}
          {phase === 'question' && <span className="tiny">{x.a?.[qi] !== undefined ? '✅ answered' : '🤔 thinking…'}</span>}
        </div>
      </div>)}
    </div>
  );

  if (phase === 'declined') return <div className={theme}>{header}<div className="result-hero"><Mascot size={120} mood="think" /><h2>{oppInfo?.name ?? 'Your friend'} can't play right now</h2><p className="muted">Try again later — or play solo!</p><button className="btn lg mt" onClick={onExit}>Back to Game Zone</button></div></div>;

  if (phase === 'waiting') return (
    <div className={theme}>{header}
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div className="col" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Mascot size={150} mood="wow" />
          {role === 'host' ? <>
            <h2>Waiting for your opponent…</h2>
            <p className="muted">An invite pops up on their screen when they're in Quiz Galaxy. They can also join with this code:</p>
            <div className="row"><span className="score-badge" style={{ fontSize: 40, letterSpacing: 8, padding: '6px 22px' }}>{code.toUpperCase()}</span>
              <button className="btn icon" aria-label="Copy code" onClick={() => navigator.clipboard?.writeText(code.toUpperCase()).catch(() => {})}><Copy size={16} /></button></div>
          </> : <><h2>Joining room {code.toUpperCase()}…</h2><p className="muted">{opp ? 'Connected! Get ready…' : 'Looking for the challenger. Make sure the code is right.'}</p></>}
          {kind === 'local' && <div className="demo-banner" style={{ maxWidth: 420 }}>🧪 Demo Mode has no live server, so this only connects to another tab in this same browser. Connect Supabase (see README) to play across two devices.</div>}
        </div>
        <div>{board}</div>
      </div>
    </div>
  );

  if (phase === 'done') {
    const won = score > oppScore, tie = score === oppScore;
    return (
      <div className={theme}>{header}{(won || tie) && <Confetti />}
        <div className="result-hero">
          <Mascot size={120} mood={won ? 'wow' : 'happy'} />
          <h1 className="grad-text">{tie ? "It's a tie! 🤝" : won ? 'You win! 🏆' : `${oppInfo?.name ?? 'Your friend'} wins this time!`}</h1>
          {board}
          {result && <div className="card mt" style={{ maxWidth: 480, margin: '16px auto 0' }}><b className="grad-text" style={{ fontSize: 22 }}>+{result.xp} XP</b><div className="row wrap mt-s" style={{ gap: 6, justifyContent: 'center' }}>{[...result.lines, ...result.notes].map((n, i) => <span key={i} className="chip">{n}</span>)}</div></div>}
          <p className="small muted mt">Both players earn XP for playing — great match! 💜</p>
          <button className="btn hot lg mt" onClick={onExit}>Back to Game Zone</button>
        </div>
      </div>
    );
  }

  return (
    <div className={theme}>{header}
      {board}
      {oppGone && <div className="demo-banner mt">📡 Lost connection to your opponent. <button className="btn sm" onClick={() => role === 'host' ? setHost(h => h && ({ ...h, phase: 'done' })) : onExit()}>{role === 'host' ? 'Finish now' : 'Leave'}</button></div>}
      <div className="mt">
        {phase === 'countdown' && <div className="result-hero"><div className="big" style={{ fontSize: 110 }}>🚀</div><h1 className="grad-text">Get ready!</h1><p className="muted">{total} questions · {ctl?.limit ?? limit}s each</p></div>}
        {(phase === 'question' || phase === 'reveal') && q && (
          <div className="card q-card fade-in" style={{ background: 'rgba(10,8,40,.55)' }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <span className="chip cyan">Question {qi + 1} / {total}</span>
              {phase === 'question' && answers[qi] === undefined && <div className="timer-ring" style={{ '--p': (left / (ctl?.limit ?? limit)) * 100, '--tc': left <= 5 ? '#f43f5e' : '#22d3ee' } as CSSProperties}>{left}</div>}
            </div>
            <QuestionView key={`${qi}`} q={q} locked={answers[qi] !== undefined || phase === 'reveal'} onAnswer={(_a, c) => answer(c)} allowHint={false} compact />
            {answers[qi] !== undefined && phase === 'question' && <div className="feedback neutral"><div className="f-ico">⏳</div><b>Answer locked in! Waiting for {oppInfo?.name ?? 'your opponent'}…</b></div>}
            {phase === 'reveal' && <div className={`feedback ${answers[qi]?.c ? 'ok' : 'bad'}`}><div className="f-ico">{answers[qi]?.c ? '🎉' : '💥'}</div><div className="grow">
              <b>{answers[qi]?.c ? `Correct! +${answers[qi].p}` : 'Not this time'}</b> · {oppInfo?.name}: {opp?.answers?.[qi]?.c ? `✅ +${opp.answers[qi].p}` : '❌'}
              <div className="small">Answer: <b>{correctText(q)}</b></div></div></div>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Lobby invites: the challenged student sees them wherever they are in Galaxy Explorer. */
type Invite = { code: string; from: PlayerInfo; gameName: string };
export function useLiveInvites(onInvite: (inv: Invite | null) => void) {
  const { me } = useStore(); const ref = useRef<LiveRoom | null>(null);
  useEffect(() => {
    if (!me) return; let alive = true;
    openRoom('lobby').then(room => {
      if (!alive) { room.leave(); return; } ref.current = room;
      room.onChange(o => {
        const inv = Object.values(o).find(s => s.kind === 'invite' && s.to === me.id && Date.now() - Number(s.at) < 120000) as Invite | undefined;
        onInvite(inv ?? null);
      });
    });
    return () => { alive = false; ref.current?.leave(); ref.current = null; };
  }, [me?.id]);
  return { decline: (code: string) => ref.current?.set({ kind: 'decline', code, id: me?.id }) };
}

/** The challenger announces the invite in the lobby until the duel starts, and hears "no thanks". */
function useSendInvite(inv: { code: string; to: string; gameName: string } | null, onDecline: () => void) {
  const { me } = useStore(); const cb = useRef(onDecline); cb.current = onDecline;
  useEffect(() => {
    if (!inv || !me) return; let r: LiveRoom | null = null; let alive = true; let t: ReturnType<typeof setInterval>;
    openRoom('lobby').then(room => {
      if (!alive) { room.leave(); return; } r = room;
      const send = () => room.set({ kind: 'invite', code: inv.code, to: inv.to, gameName: inv.gameName, at: Date.now(), from: { id: me.id, name: me.name, avatar: me.avatar, color: me.color } });
      send(); t = setInterval(send, 3000);
      room.onChange(o => { if (Object.values(o).some(s => s.kind === 'decline' && s.code === inv.code)) cb.current(); });
    });
    return () => { alive = false; clearInterval(t); r?.leave(); };
  }, [inv?.code]);
}

export { tmeta };
