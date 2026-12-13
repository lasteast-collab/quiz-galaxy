import { useMemo, useRef, useState } from 'react';
import { type GameProps, QuestionPanel, Scoreboard, usePlayers, pointsFor, NotEnough, useGameClock } from './engine';
import { Avatar, InlineAvatar } from '../components/ui';
import { sfx } from '../lib/sound';
import { shuffle, fmtTime } from '../lib/util';
import type { Question } from '../types';
import { correctText } from '../engine/grading';

const ClockPill = ({ left }: { left: number | null }) => left === null ? null : <span className="hud-pill" style={{ color: left < 30 ? '#fda4af' : undefined }}>⏳ {fmtTime(left)}</span>;

/* ⚔️ Quiz Battle — alternate turns, equal number of questions each. */
export function QuizBattle({ game, deck, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const total = players.length > 1 ? Math.max(players.length, Math.floor(deck.length / players.length) * players.length) : deck.length;
  const [i, setI] = useState(0);
  const finish = () => onDone(P.results());
  const left = useGameClock(game.settings.duration, finish);
  if (deck.length < players.length) return <NotEnough what="Add more questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const pi = i % players.length; const q = deck[i % deck.length];
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">⚔️ Round {Math.floor(i / players.length) + 1} / {Math.ceil(total / players.length)}</span><ClockPill left={left} /></div>
      <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
      <QuestionPanel key={i} q={q} game={game} label={players.length > 1 && <span className="row small"><Avatar s={players[pi]} size="sm" /> <b>{players[pi].name}</b>, answer!</span>}
        onResolved={(c, l) => { P.add(pi, q, c, pointsFor(game, q, c, l)); if (i + 1 >= total) finish(); else setI(i + 1); }} />
    </div>
  );
}

/* 🏎️ Knowledge Race — each correct answer moves your car; first to the line wins. */
export function KnowledgeRace({ game, deck, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const goal = Math.max(3, Math.min(8, Math.ceil(deck.length / players.length * 0.7)));
  const [pos, setPos] = useState(players.map(() => 0));
  const [i, setI] = useState(0);
  const pool = useRef(deck);
  const finish = () => onDone(P.results());
  const left = useGameClock(game.settings.duration || (players.length === 1 ? 3 : 0), finish);
  if (deck.length < 2) return <NotEnough what="Add at least 2 questions to the chosen topics." onDone={finish} />;
  const pi = P.turn; const q = pool.current[i % pool.current.length];
  const cars = ['🏎️', '🚙'];
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill">🏁 First to {goal} correct</span><ClockPill left={left} /></div>
      {players.map((p, k) => (
        <div key={p.id} className="track" style={{ borderColor: k === pi && players.length > 1 ? 'var(--cyan)' : undefined }}>
          <span className="lane-name"><InlineAvatar a={p.avatar} /> {p.name} · {P.scores[k]} pts</span>
          <span className="car" style={{ left: `calc(${(pos[k] / goal) * 88 + 6}%)` }}>{cars[k]}</span>
          <div className="finish" />
        </div>
      ))}
      <QuestionPanel key={i} q={q} game={game} compact label={players.length > 1 && <b><InlineAvatar a={players[pi].avatar} /> {players[pi].name}'s turn</b>}
        onResolved={(c, l) => {
          P.add(pi, q, c, pointsFor(game, q, c, l));
          const np = pos.map((v, k) => k === pi && c ? v + 1 : v); setPos(np);
          if (np[pi] >= goal) { if (game.settings.sound) sfx.win(); setTimeout(finish, 700); return; }
          if (i + 1 >= pool.current.length * 2) { finish(); return; }
          if ((i + 1) % pool.current.length === 0) pool.current = shuffle(pool.current);
          setI(i + 1); P.nextTurn();
        }} />
    </div>
  );
}

/* ❤️‍🔥 Survival — answer until lives run out. Questions recycle. */
export function Survival({ game, deck, players, onDone }: GameProps) {
  const P = usePlayers(players.slice(0, 1));
  const max = Math.max(1, game.settings.maxMistakes);
  const [lives, setLives] = useState(max);
  const [streak, setStreak] = useState(0);
  const [i, setI] = useState(0);
  const pool = useRef(deck);
  if (!deck.length) return <NotEnough what="Add questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const q = pool.current[i % pool.current.length];
  const cap = Math.max(game.settings.numQuestions, deck.length) * 3;
  return (
    <div className="col">
      <div className="hud">
        <span className="hearts">{'❤️'.repeat(lives)}{'🖤'.repeat(max - lives)}</span>
        <span className="hud-pill">🔥 Streak {streak}</span>
        <span className="hud-pill">⭐ {P.scores[0]}</span>
      </div>
      <QuestionPanel key={i} q={q} game={game} label={<b>Question {i + 1}</b>}
        onResolved={(c, l) => {
          const bonus = c ? Math.round(streak * game.settings.pointsCorrect * 0.1) : 0;
          P.add(0, q, c, pointsFor(game, q, c, l) + bonus);
          const nl = c ? lives : lives - 1; setLives(nl); setStreak(c ? streak + 1 : 0);
          if (nl <= 0 || i + 1 >= cap) { onDone(P.results()); return; }
          if ((i + 1) % pool.current.length === 0) pool.current = shuffle(pool.current);
          setI(i + 1);
        }} />
    </div>
  );
}

/* 👾 Boss Battle — questions get harder; correct answers deal damage. Duo = co-op, most damage wins. */
const BOSSES = ['👾', '🐉', '🤖', '👹', '🦑'];
export function BossBattle({ game, deck, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const boss = useMemo(() => BOSSES[Math.floor(Math.random() * BOSSES.length)], []);
  const dmg = (q: Question) => ({ easy: 10, medium: 15, hard: 20 })[q.difficulty];
  const maxHp = useMemo(() => Math.max(30, Math.round(deck.reduce((s, q) => s + dmg(q), 0) * 0.75)), [deck]);
  const [hp, setHp] = useState(maxHp);
  const [heroHp, setHeroHp] = useState(Math.max(3, game.settings.maxMistakes + players.length));
  const heroMax = useRef(heroHp).current;
  const [i, setI] = useState(0);
  const [hit, setHit] = useState(false);
  if (!deck.length) return <NotEnough what="Add questions to the chosen topics." onDone={() => onDone(P.results())} />;
  const pi = P.turn; const q = deck[i];
  return (
    <div className="col">
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div className="col" style={{ alignItems: 'center' }}>
          <div className={`boss ${hit ? 'hit' : ''}`}>{boss}</div>
          <div style={{ width: '100%', maxWidth: 360 }}><div className="row between small"><b>BOSS</b><span>{hp} / {maxHp}</span></div><div className="hp"><i style={{ width: `${(hp / maxHp) * 100}%` }} /></div></div>
        </div>
        <div className="col">
          <Scoreboard players={players} scores={P.scores} turn={players.length > 1 ? pi : undefined} />
          <div><div className="row between small"><b>Team HP</b><span>{heroHp} / {heroMax}</span></div><div className="hp me"><i style={{ width: `${(heroHp / heroMax) * 100}%` }} /></div></div>
        </div>
      </div>
      <QuestionPanel key={i} q={q} game={game} compact label={<b>{players.length > 1 ? <><InlineAvatar a={players[pi].avatar} /> {players[pi].name} attacks!</> : `Attack ${i + 1}`}</b>}
        onResolved={(c, l) => {
          P.add(pi, q, c, pointsFor(game, q, c, l));
          let nh = hp, nhero = heroHp;
          if (c) { nh = Math.max(0, hp - dmg(q)); setHit(true); if (game.settings.sound) sfx.hit(); setTimeout(() => setHit(false), 450); }
          else nhero = heroHp - 1;
          setHp(nh); setHeroHp(nhero);
          if (nh <= 0) { players.forEach((_, k) => P.add(k, null, null, 200)); if (game.settings.sound) sfx.win(); setTimeout(() => onDone(P.results()), 800); return; }
          if (nhero <= 0 || i + 1 >= deck.length) { onDone(P.results()); return; }
          setI(i + 1); P.nextTurn();
        }} />
    </div>
  );
}

/* 🚪 Escape Room — open every lock before the clock runs out. Wrong answers cost 15 seconds. */
export function EscapeRoom({ game, deck, players, onDone }: GameProps) {
  const P = usePlayers(players);
  const locks = Math.min(deck.length, Math.max(3, game.settings.numQuestions));
  const [opened, setOpened] = useState(0);
  const [i, setI] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [clues, setClues] = useState(2);
  const [won, setWon] = useState(false);
  const ended = useRef(false);
  const finish = () => { if (!ended.current) { ended.current = true; onDone(P.results()); } };
  const base = game.settings.duration || Math.max(3, Math.ceil(locks * 0.75));
  const rawLeft = useGameClock(base, finish) ?? 0;
  const left = Math.max(0, rawLeft - penalty);
  if (left <= 0 && !won && rawLeft > 0) setTimeout(finish, 0);
  if (deck.length < 2) return <NotEnough what="Add at least 2 questions to the chosen topics." onDone={finish} />;
  const pi = P.turn; const q = deck[i % deck.length];
  const rooms = ['🗝️', '🔮', '📜', '🧪', '⚙️', '💎', '🕯️', '🧭'];
  return (
    <div className="col">
      <div className="hud"><span className="hud-pill" style={{ color: left < 30 ? '#fda4af' : undefined }}>⏳ {fmtTime(left)}</span><span className="hud-pill">🔓 {opened} / {locks}</span>
        <button className="btn sm" disabled={!clues} onClick={() => { setClues(c => c - 1); alertHint(q); }}>💡 Clue ({clues})</button></div>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div className="col" style={{ alignItems: 'center' }}>
          <div className={`door ${won ? 'open' : ''}`}>{won ? '✨' : rooms[opened % rooms.length]}</div>
          <div className="locks">{Array.from({ length: locks }, (_, k) => <span key={k} style={{ fontSize: 26 }}>{k < opened ? '🔓' : '🔒'}</span>)}</div>
          {players.length > 1 && <span className="chip cyan">Team escape · {players[pi].name}'s turn</span>}
        </div>
        {won ? <div className="card result-hero"><div className="big">🏆</div><h2>You escaped!</h2><button className="btn hot mt" onClick={finish}>See results</button></div> :
          <QuestionPanel key={i} q={q} game={game} compact label={<b>Puzzle {opened + 1}</b>}
            onResolved={(c, l) => {
              P.add(pi, q, c, pointsFor(game, q, c, l));
              if (c) { const no = opened + 1; setOpened(no); if (game.settings.sound) setTimeout(sfx.unlock, 250); if (no >= locks) { players.forEach((_, k) => P.add(k, null, null, Math.round(left * 2))); setWon(true); if (game.settings.sound) sfx.win(); return; } }
              else setPenalty(p => p + 15);
              if (i + 1 >= deck.length * 3) { finish(); return; }
              setI(i + 1); P.nextTurn();
            }} />}
      </div>
    </div>
  );
}
function alertHint(q: Question) { window.dispatchEvent(new CustomEvent('alu-toast', { detail: `💡 Clue: ${q.hint || `the answer starts with "${correctText(q).slice(0, 2)}…"`}` })); }
