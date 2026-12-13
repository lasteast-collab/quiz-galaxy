import { useMemo, useState, type CSSProperties } from 'react';
import { type GameProps, type Player, QuestionPanel, Scoreboard, usePlayers, pointsFor, NotEnough, useCountdown } from './engine';
import { shuffle } from '../lib/util';
import { sfx } from '../lib/sound';
import type { Game, Question, VocabItem } from '../types';

/** Synthetic question record so vocab-based games feed analytics & XP like any other answer. */
const vq = (game: Game, v: VocabItem, type: Question['type'] = 'short'): Question => ({
  id: `v_${game.id}_${v.term.toLowerCase().replace(/\W+/g, '_')}`, subjectId: game.subjectId, topicId: game.topicIds[0] ?? '', type,
  prompt: v.definition, accepted: [v.term], difficulty: v.term.length > 8 ? 'hard' : v.term.length > 5 ? 'medium' : 'easy', createdAt: 0,
});

/* 🃏 Memory Match */
export function MemoryMatch({ game, vocab, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const pairs = useMemo(() => vocab.slice(0, Math.max(3, Math.min(8, game.settings.numQuestions))), [vocab]);
  const cards = useMemo(() => shuffle(pairs.flatMap((v, k) => [{ k, text: v.term, side: 't' }, { k, text: v.definition, side: 'd' }])), [pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const icons = ['⭐', '🪐', '🚀', '🌙', '💫', '🔮', '🛸', '☄️'];
  if (pairs.length < 3) return <NotEnough what="Memory Match needs at least 3 vocabulary pairs (add vocabulary or matching questions to the topic)." onDone={() => onDone(P.results())} />;
  const flip = (idx: number) => {
    if (open.length === 2 || open.includes(idx) || matched.includes(cards[idx].k)) return;
    if (game.settings.sound) sfx.flip();
    const o = [...open, idx]; setOpen(o);
    if (o.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = o.map(x => cards[x]);
      setTimeout(() => {
        if (a.k === b.k) {
          if (game.settings.sound) { sfx.match(); setTimeout(sfx.coin, 180); }
          P.add(P.turn, vq(game, pairs[a.k], 'matching'), true, game.settings.pointsCorrect);
          const nm = [...matched, a.k]; setMatched(nm);
          if (nm.length === pairs.length) setTimeout(() => onDone(P.results()), 600);
        } else { P.nextTurn(); }
        setOpen([]);
      }, a.k === b.k ? 450 : 1100);
    }
  };
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">🃏 {matched.length} / {pairs.length} pairs</span><span className="hud-pill">🔁 {moves} moves</span></div>
      {players.length > 1 && <Scoreboard players={players} scores={P.scores} turn={P.turn} />}
      <div className="memory-grid" style={{ gridTemplateColumns: cards.length <= 6 ? 'repeat(3,1fr)' : undefined }}>
        {cards.map((c, idx) => {
          const isOpen = open.includes(idx) || matched.includes(c.k);
          return <button key={idx} className={`mcard ${isOpen ? 'flip' : ''} ${matched.includes(c.k) ? 'matched' : ''}`} onClick={() => flip(idx)} aria-label={isOpen ? c.text : 'Hidden card'}>
            <div className="inner"><div className="face front">{icons[idx % icons.length]}</div><div className="face back" style={{ fontSize: c.side === 't' ? 17 : undefined }}>{c.text}</div></div>
          </button>;
        })}
      </div>
    </div>
  );
}

/* Shared letter-tile unscrambler (Word Master + Mystery riddles). */
export function Unscramble({ word, clue, seconds, sound, onDone }: { word: string; clue: string; seconds: number; sound: boolean; onDone: (correct: boolean, left: number, usedHint: boolean) => void }) {
  const letters = useMemo(() => { const w = word.split(''); let s = shuffle(w.map((ch, i) => ({ ch, i }))); if (s.map(x => x.ch).join('') === word && word.length > 1) s = [...s.slice(1), s[0]]; return s; }, [word]);
  const [picked, setPicked] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);
  const left = useCountdown(seconds, result === null, word, () => finish(false));
  const guess = picked.map(i => letters[i].ch).join('');
  function finish(ok: boolean) { if (result !== null) return; setResult(ok); if (sound) ok ? sfx.correct() : sfx.wrong(); }
  const tap = (i: number) => { if (result !== null || picked.includes(i)) return; if (sound) sfx.click(); const np = [...picked, i]; setPicked(np); if (np.length === word.length) { const g = np.map(k => letters[k].ch).join(''); finish(g.toLowerCase() === word.toLowerCase()); } };
  return (
    <div className="card q-card fade-in" style={{ background: 'rgba(10,8,40,.55)', textAlign: 'center' }}>
      <div className="row between"><span className="chip">🔤 {word.length} letters</span>{seconds > 0 && result === null && <div className="timer-ring" style={{ '--p': (left / seconds) * 100 } as CSSProperties}>{left}</div>}</div>
      <div className="q-prompt">“{clue}”</div>
      <div className="letters mb">{word.split('').map((_, k) => <div key={k} className="slot" style={{ borderColor: result === null ? undefined : result ? '#4ade80' : '#fb7185' }}>{guess[k] ?? (hint && k === 0 ? <span className="dim">{word[0]}</span> : '')}</div>)}</div>
      <div className="letters">{letters.map((l, i) => <button key={i} className={`letter ${picked.includes(i) ? 'used' : ''}`} onClick={() => tap(i)} disabled={result !== null}>{l.ch === ' ' ? '␣' : l.ch}</button>)}</div>
      {result === null ? <div className="row wrap mt" style={{ justifyContent: 'center' }}>
        <button className="btn sm ghost" onClick={() => setPicked(p => p.slice(0, -1))}>⌫ Undo</button>
        <button className="btn sm ghost" onClick={() => setPicked([])}>Clear</button>
        <button className="btn sm" disabled={hint} onClick={() => setHint(true)}>💡 First letter</button>
        <button className="btn sm danger" onClick={() => finish(false)}>Skip</button>
      </div> : <div className={`feedback ${result ? 'ok' : 'bad'}`} style={{ textAlign: 'left' }}><div className="f-ico">{result ? '🎉' : '💥'}</div><div className="grow"><b>{result ? 'Brilliant!' : 'The word was:'}</b> {!result && <b className="grad-text" style={{ fontSize: 20 }}>{word}</b>}</div><button className="btn primary" autoFocus onClick={() => onDone(result, left, hint)}>Continue →</button></div>}
    </div>
  );
}

/* 🔤 Word Master */
export function WordMaster({ game, vocab, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const words = useMemo(() => { const good = vocab.filter(v => /^[\p{L}\p{N}' -]{2,14}$/u.test(v.term)); const n = Math.max(players.length, Math.floor(Math.min(good.length, game.settings.numQuestions) / players.length) * players.length); return good.slice(0, n); }, [vocab]);
  const [i, setI] = useState(0);
  if (words.length < 2) return <NotEnough what="Word Master needs vocabulary (single words with a definition) in the chosen topics." onDone={() => onDone(P.results())} />;
  const v = words[i]; const pi = P.turn;
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">🔤 Word {i + 1} / {words.length}</span></div>
      <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
      <Unscramble key={i} word={v.term} clue={v.definition} seconds={game.settings.timePerQuestion ? game.settings.timePerQuestion + 10 : 0} sound={game.settings.sound}
        onDone={(ok, left, h) => { const q = vq(game, v); P.add(pi, q, ok, ok ? pointsFor(game, q, true, left) - (h ? Math.round(game.settings.pointsCorrect * .3) : 0) : -game.settings.pointsWrong); if (i + 1 >= words.length) onDone(P.results()); else { setI(i + 1); P.nextTurn(); } }} />
    </div>
  );
}

/* 🎡 Lucky Wheel */
type Seg = { label: string; kind: 'topic' | 'double' | 'bonus' | 'spin'; topicId?: string; color: string };
export function LuckyWheel({ game, deck, players, onDone, topicNames = {} }: GameProps & { topicNames?: Record<string, string> }) {
  const P = usePlayers(players);
  const topicIds = [...new Set(deck.map(q => q.topicId))];
  const segs: Seg[] = useMemo(() => {
    const cols = ['#8b5cf6', '#22d3ee', '#f59e0b', '#ec4899', '#22c55e', '#3b82f6', '#f43f5e', '#a3e635'];
    const short = (id: string) => { const n = topicNames[id] ?? 'Quiz'; if (n.length <= 11) return n; const w = n.split(/\s+/); const last = w[w.length - 1]; return last.length <= 2 ? `${w[0].slice(0, 6)}… ${last}` : n.slice(0, 9) + '…'; };
    const multi = topicIds.length > 1;
    const ts: Seg[] = (topicIds.length ? topicIds : ['any']).slice(0, 4).map((id, k) => ({ label: multi ? short(id) : '❓ Quiz', kind: 'topic', topicId: id, color: cols[k] }));
    while (ts.length < 3) ts.push({ ...ts[0], label: '❓ Quiz', color: cols[ts.length] });
    return shuffle([...ts, { label: '⚡ x2', kind: 'double', color: cols[4] }, { label: '🎁 +50', kind: 'bonus', color: cols[5] }, { label: '🔄', kind: 'spin', color: cols[6] }]) as Seg[];
  }, []);
  const rounds = Math.max(players.length, Math.floor(game.settings.numQuestions / players.length) * players.length);
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<Seg | null>(null);
  const [double, setDouble] = useState(false);
  const [round, setRound] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [q, setQ] = useState<Question | null>(null);
  if (!deck.length) return <NotEnough what="Add questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const pi = P.turn; const segA = 360 / segs.length;
  const endRound = () => { setLanded(null); setQ(null); if (round + 1 >= rounds) onDone(P.results()); else { setRound(r => r + 1); P.nextTurn(); } };
  const spin = () => {
    if (spinning) return; setSpinning(true); setLanded(null);
    const target = Math.floor(Math.random() * segs.length);
    const nr = rot + 360 * 5 + (360 - (target * segA + segA / 2)) - (rot % 360);
    setRot(nr);
    if (game.settings.sound) { for (let k = 0; k < 20; k++) setTimeout(sfx.spin, k * k * 9); }
    setTimeout(() => {
      setSpinning(false); const s = segs[target]; setLanded(s);
      if (s.kind === 'bonus') { P.add(pi, null, null, 50); if (game.settings.sound) sfx.win(); }
      if (s.kind === 'double') setDouble(true);
      if (s.kind === 'topic') {
        const fresh = deck.filter(x => !used.includes(x.id));
        const pool = fresh.filter(x => s.topicId === 'any' || x.topicId === s.topicId);
        const src = pool.length ? pool : fresh.length ? fresh : deck;
        const pick = src[Math.floor(Math.random() * src.length)];
        setUsed(u => [...u, pick.id]); setQ(pick);
      }
    }, 4100);
  };
  const grad = `conic-gradient(${segs.map((s, k) => `${s.color} ${k * segA}deg ${(k + 1) * segA}deg`).join(',')})`;
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">🎡 Spin {round + 1} / {rounds}</span>{double && <span className="chip warn">⚡ Double points active!</span>}</div>
      <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div>
          <div className="wheel-wrap">
            <div className="wheel-pointer" />
            <div className="wheel" style={{ background: grad, transform: `rotate(${rot}deg)` }}>
              {segs.map((s, k) => <div key={k} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform: `rotate(${k * segA + segA / 2}deg)`, display: 'flex', justifyContent: 'center', paddingTop: '9%', fontWeight: 900, fontSize: 'clamp(13px,2.4vw,17px)', textShadow: '0 2px 4px rgba(0,0,0,.6)' }}>{s.label}</div>)}
            </div>
            <button className="wheel-hub" onClick={spin} disabled={spinning || !!q || (landed?.kind === 'bonus') || (landed?.kind === 'double')} aria-label="Spin">🎯</button>
          </div>
          <div style={{ textAlign: 'center', marginTop: 14 }}>
            {!landed && !spinning && <button className="btn hot lg" onClick={spin}>Spin the wheel!</button>}
            {spinning && <span className="chip">Spinning…</span>}
          </div>
        </div>
        <div>
          {landed?.kind === 'bonus' && <div className="card result-hero"><div className="big">🎁</div><h3>Bonus! +50 points</h3><button className="btn primary mt" onClick={endRound}>Continue →</button></div>}
          {landed?.kind === 'double' && <div className="card result-hero"><div className="big">⚡</div><h3>Double points on your next question!</h3><button className="btn primary mt" onClick={() => setLanded(null)}>Spin again</button></div>}
          {landed?.kind === 'spin' && <div className="card result-hero"><div className="big">🔄</div><h3>Free spin!</h3><button className="btn primary mt" onClick={() => { setLanded(null); spin(); }}>Spin again</button></div>}
          {q && <QuestionPanel q={q} game={game} compact onResolved={(c, l) => { const pts = pointsFor(game, q, c, l) * (double && c ? 2 : 1); P.add(pi, q, c, pts); setDouble(false); endRound(); }} />}
          {!landed && !q && <div className="empty"><div className="e-ico">🎡</div>{players.length > 1 ? <b>{players[pi].name}, spin!</b> : <b>Spin to get your challenge!</b>}</div>}
        </div>
      </div>
    </div>
  );
}

/* 🧠 Brain Jeopardy */
export function BrainJeopardy({ game, deck, players, onDone, topicNames }: GameProps & { topicNames: Record<string, string> }) {
  const P = usePlayers(players);
  const board = useMemo(() => {
    const byTopic = new Map<string, Question[]>(); deck.forEach(q => byTopic.set(q.topicId, [...(byTopic.get(q.topicId) || []), q]));
    let cats = [...byTopic.entries()].map(([id, qs]) => ({ name: topicNames[id] || 'Topic', qs }));
    if (cats.length < 2) { const groups: Record<string, Question[]> = { 'Warm-up': [], 'Challenge': [], 'Expert': [] }; const all = [...deck]; all.forEach((q, k) => groups[['Warm-up', 'Challenge', 'Expert'][k % 3]].push(q)); cats = Object.entries(groups).filter(([, v]) => v.length).map(([name, qs]) => ({ name, qs })); }
    const order = { easy: 0, medium: 1, hard: 2 };
    return cats.slice(0, 5).map(c => ({ name: c.name, cells: [...c.qs].sort((a, b) => order[a.difficulty] - order[b.difficulty]).slice(0, 4).map((q, r) => ({ q, value: (r + 1) * 100 })) }));
  }, []);
  const total = board.reduce((s, c) => s + c.cells.length, 0);
  const [used, setUsed] = useState<string[]>([]);
  const [cur, setCur] = useState<{ q: Question; value: number } | null>(null);
  if (!deck.length) return <NotEnough what="Add questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const rows = Math.max(...board.map(c => c.cells.length));
  const pi = P.turn;
  return (
    <div className="col">
      <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
      {cur ? <QuestionPanel q={cur.q} game={{ ...game, settings: { ...game.settings, speedBonus: false } }} label={<span className="chip warn">For {cur.value} points</span>}
        onResolved={c => { P.add(pi, cur.q, c, c ? cur.value : c === false && game.settings.pointsWrong ? -Math.round(cur.value / 2) : 0); const nu = [...used, cur.q.id]; setUsed(nu); setCur(null); if (nu.length >= total) onDone(P.results()); else P.nextTurn(); }} />
        : <div className="jeo-grid" style={{ gridTemplateColumns: `repeat(${board.length}, 1fr)` }}>
          {board.map(c => <div key={c.name} className="jeo-head">{c.name}</div>)}
          {Array.from({ length: rows }, (_, r) => board.map((c, ci) => { const cell = c.cells[r]; return cell ? <button key={`${ci}-${r}`} className="jeo-cell" disabled={used.includes(cell.q.id)} onClick={() => setCur(cell)}>{cell.value}</button> : <div key={`${ci}-${r}`} />; }))}
        </div>}
      {!cur && <div style={{ textAlign: 'center' }}><button className="btn sm ghost" onClick={() => onDone(P.results())}>End game early</button></div>}
    </div>
  );
}

/* 🎁 Mystery Challenge */
type Box = { kind: 'question' | 'double' | 'speed' | 'treasure' | 'riddle'; icon: string };
export function MysteryChallenge({ game, deck, vocab, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const boxes: Box[] = useMemo(() => {
    const n = Math.max(4, Math.min(9, game.settings.numQuestions));
    const kinds: Box['kind'][] = ['treasure', 'speed', 'double'];
    if (vocab.length) kinds.push('riddle');
    while (kinds.length < n) kinds.push('question');
    const icons = { question: '❓', double: '⚡', speed: '⏱️', treasure: '💰', riddle: '🔤' };
    return shuffle(kinds.slice(0, n)).map(k => ({ kind: k, icon: icons[k] }));
  }, []);
  const [opened, setOpened] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [qi, setQi] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [curQ, setCurQ] = useState<Question | null>(null);
  if (!deck.length) return <NotEnough what="Add questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const pi = P.turn;
  const nextQ = () => { const q = deck[qi % deck.length]; setQi(x => x + 1); return q; };
  const close = () => { const no = [...opened, active!]; setOpened(no); setActive(null); setStep(0); setReveal(false); if (no.length >= boxes.length) onDone(P.results()); else P.nextTurn(); };
  const open = (k: number) => { if (opened.includes(k) || active !== null) return; if (game.settings.sound) sfx.flip(); setActive(k); setReveal(true); setCurQ(nextQ()); if (boxes[k].kind === 'treasure') { P.add(pi, null, null, 100); if (game.settings.sound) sfx.win(); } };
  const box = active !== null ? boxes[active] : null;
  const titles = { question: 'Mystery Question', double: 'Double-Points Question!', speed: 'Speed Round! 3 questions, 10 seconds each', treasure: 'Treasure! +100 points', riddle: 'Word Riddle' };
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">🎁 {opened.length} / {boxes.length} opened</span></div>
      <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
      {box ? (
        <div className="col">
          <h3 style={{ textAlign: 'center' }}>{box.icon} {titles[box.kind]}</h3>
          {box.kind === 'treasure' && reveal && <div className="card result-hero"><div className="big">💰</div><button className="btn primary mt" onClick={close}>Collect & continue</button></div>}
          {(box.kind === 'question' || box.kind === 'double') && curQ && <QuestionPanel q={curQ} game={game} onResolved={(c, l) => { P.add(pi, curQ, c, pointsFor(game, curQ, c, l) * (box.kind === 'double' && c ? 2 : 1)); close(); }} />}
          {box.kind === 'speed' && curQ && <QuestionPanel key={step} q={curQ} game={{ ...game, settings: { ...game.settings, timePerQuestion: 10, speedBonus: true } }} label={<span className="chip cyan">{step + 1} / 3</span>} compact
            onResolved={(c, l) => { P.add(pi, curQ, c, pointsFor(game, curQ, c, l)); if (step + 1 >= 3) close(); else { setStep(step + 1); setCurQ(nextQ()); } }} />}
          {box.kind === 'riddle' && (() => { const v = vocab[active! % vocab.length]; return <Unscramble word={v.term} clue={v.definition} seconds={30} sound={game.settings.sound} onDone={(ok, l) => { P.add(pi, { ...curQ!, id: `riddle_${v.term}`, prompt: v.definition }, ok, ok ? game.settings.pointsCorrect + l * 3 : 0); close(); }} />; })()}
        </div>
      ) : (
        <div className="row wrap" style={{ justifyContent: 'center', gap: 16 }}>
          {boxes.map((b, k) => <button key={k} className={`mystery-box ${opened.includes(k) ? 'opened' : ''}`} onClick={() => open(k)} aria-label="Mystery box">{opened.includes(k) ? b.icon : '🎁'}</button>)}
        </div>
      )}
    </div>
  );
}
export type { Player };
