'use client';

import { useEffect, useRef, useState } from 'react';
import { Pixel } from '@/components/Pixel';
import { SoundButton } from '@/components/SoundButton';
import { play } from '@/lib/sound';
import type { SpriteName } from '@/lib/sprites';

const SECONDS = 30;
/** The table is five cards wide and four deep. */
const TABLE = { w: 5, h: 4 };
/** Each board is a pile: the first layer is the bottom one. */
const BOARDS: [w: number, h: number][][] = [
  [[4, 3], [2, 2]],
  [[4, 4], [3, 2]],
  [[5, 4], [4, 2]],
  [[5, 4], [4, 3], [2, 1]],
];
const ART: { art: SpriteName; name: string }[] = [
  { art: 'heart', name: 'heart' },
  { art: 'star', name: 'star' },
  { art: 'gem', name: 'gem' },
  { art: 'butterfly', name: 'butterfly' },
  { art: 'mug', name: 'mug' },
  { art: 'cherry', name: 'cherries' },
  { art: 'strawberry', name: 'strawberry' },
  { art: 'gift', name: 'gift' },
  { art: 'catSit', name: 'cat' },
  { art: 'duck', name: 'duck' },
  { art: 'flower', name: 'flower' },
  { art: 'house', name: 'house' },
];

interface Spot { x: number; y: number; layer: number }
interface Card extends Spot { id: number; art: number }
type Phase = 'ready' | 'playing' | 'lost' | 'cleared' | 'finished';

/** A card is free when nothing lies on top of it, not even a corner. */
const isFree = (card: Spot, all: Spot[]) =>
  !all.some((c) => c.layer > card.layer && Math.abs(c.x - card.x) < 1 && Math.abs(c.y - card.y) < 1);

const centred = (w: number, h: number, layer: number): Spot[] =>
  Array.from({ length: w * h }, (_, i) => ({
    x: (i % w) + (TABLE.w - w) / 2,
    y: Math.floor(i / w) + (TABLE.h - h) / 2,
    layer,
  }));

const takeRandom = <T,>(from: T[]) => from.splice(Math.floor(Math.random() * from.length), 1)[0];

/** Deals pairs in the order they could be picked up, so every pile can be cleared. */
function deal(spots: Spot[], arts: number[]): Card[] {
  for (let attempt = 0; attempt < 60; attempt++) {
    const pairs = [...arts];
    const cards: Card[] = [];
    let left = spots;
    while (left.length) {
      const free = left.filter((s) => isFree(s, left));
      if (free.length < 2) break;
      const two = [takeRandom(free), takeRandom(free)];
      const art = takeRandom(pairs);
      two.forEach((spot) => cards.push({ ...spot, id: cards.length, art }));
      left = left.filter((s) => !two.includes(s));
    }
    if (!left.length) return cards;
  }
  // Only a stack of a few cards can get here: lay them out flat instead.
  return deal(centred(TABLE.w, TABLE.h, 0).slice(0, spots.length), arts);
}

function newBoard(board: number) {
  const spots = BOARDS[board].flatMap(([w, h], layer) => centred(w, h, layer));
  const bag = ART.map((_, i) => i);
  const arts = Array.from({ length: spots.length / 2 }, () => {
    if (!bag.length) bag.push(...ART.map((_, i) => i));
    return takeRandom(bag);
  });
  return deal(spots, arts);
}

const canMove = (cards: Card[]) => {
  const free = cards.filter((c) => isFree(c, cards)).map((c) => c.art);
  return new Set(free).size < free.length;
};

/** Mahjong-style matching: tap two free cards that look the same, before the time runs out. */
export function Matching() {
  const [board, setBoard] = useState(0);
  const [cards, setCards] = useState(() => newBoard(0));
  const [phase, setPhase] = useState<Phase>('ready');
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [left, setLeft] = useState(SECONDS);
  const [news, setNews] = useState('');
  const table = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    const end = performance.now() + SECONDS * 1000;
    let shown = SECONDS;
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      if (now === shown) return;
      shown = now;
      setLeft(now);
      if (now === 0) {
        play('lose');
        setPhase('lost');
      } else if (now <= 10) play('tick');
    }, 100);
    return () => clearInterval(timer);
  }, [phase]);

  // The cards can only be reached while the clock is running.
  useEffect(() => {
    if (!table.current) return;
    table.current.inert = phase !== 'playing';
    if (phase === 'playing') table.current.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    if (!wrong.length) return;
    const timer = setTimeout(() => setWrong([]), 350);
    return () => clearTimeout(timer);
  }, [wrong]);

  function start(which: number) {
    play('shuffle');
    setBoard(which);
    setCards(newBoard(which));
    setPicked(null);
    setNews('');
    setLeft(SECONDS);
    setPhase('playing');
  }

  function pick(card: Card) {
    if (phase !== 'playing' || !isFree(card, cards)) return;
    const other = cards.find((c) => c.id === picked);
    if (!other || other.id === card.id) {
      play('pick');
      setPicked(other ? null : card.id);
      return;
    }
    setPicked(null);
    if (other.art !== card.art) {
      play('wrong');
      setWrong([other.id, card.id]);
      return;
    }
    const rest = cards.filter((c) => c !== card && c !== other);
    // The button just pressed is gone, so keep the keyboard on the table.
    table.current?.focus({ preventScroll: true });
    if (!rest.length) {
      const last = board === BOARDS.length - 1;
      setCards(rest);
      setPhase(last ? 'finished' : 'cleared');
      play(last ? 'win' : 'sparkle');
      return;
    }
    if (canMove(rest)) {
      play('match');
      setNews('');
      setCards(rest);
      return;
    }
    // Nothing left to match: the same cards are dealt again. Every pair is still whole.
    play('shuffle');
    setNews('no pairs left, so the cards were shuffled');
    const arts = rest.map((c) => c.art).sort((a, b) => a - b).filter((_, i) => i % 2 === 0);
    setCards(deal(rest.map(({ x, y, layer }) => ({ x, y, layer })), arts));
  }

  const cover = {
    ready: { text: 'match every card in 30 seconds.', button: 'play', next: 0 },
    lost: { text: `time's up! ${cards.length / 2} ${cards.length === 2 ? 'pair' : 'pairs'} to go.`, button: 'try again', next: board },
    cleared: { text: `cleared with ${left} ${left === 1 ? 'second' : 'seconds'} left!`, button: `level ${board + 2}`, next: board + 1 },
    finished: { text: 'all four levels! your eyes are fast.', button: 'play again', next: 0 },
  };
  const now = phase === 'playing' ? null : cover[phase];

  return (
    <>
      <div className="game-bar">
        <span>level {board + 1} of {BOARDS.length}</span>
        <span>{cards.length / 2} {cards.length === 2 ? 'pair' : 'pairs'} left</span>
        <span className="tabular-nums" data-hurry={phase === 'playing' && left <= 10}>{left}s</span>
        <SoundButton />
      </div>
      <div className="time-bar" aria-hidden="true">
        <span data-hurry={left <= 10} style={{ transform: `scaleX(${left / SECONDS})` }} />
      </div>
      <div className="relative">
        <div ref={table} className="card-table" tabIndex={-1} role="group" aria-label="Cards">
          {cards.map((card) => {
            const free = isFree(card, cards);
            return (
              <button
                key={`${card.id}-${card.layer}-${card.x}-${card.y}`}
                type="button"
                className="card"
                disabled={!free}
                aria-pressed={picked === card.id}
                aria-label={free ? ART[card.art].name : 'covered card'}
                data-wrong={wrong.includes(card.id)}
                style={{
                  left: `${((card.x + 0.1) / (TABLE.w + 0.2)) * 100}%`,
                  top: `${((card.y + 0.25 - card.layer * 0.1) / (TABLE.h + 0.35)) * 100}%`,
                  zIndex: card.layer * 10 + 1,
                }}
                onClick={() => pick(card)}
              >
                <Pixel name={ART[card.art].art} scale={4} />
              </button>
            );
          })}
        </div>
        {now && (
          <div className="game-cover">
            <p>{now.text}</p>
            <button key={phase} type="button" className="btn" autoFocus onClick={() => start(now.next)}>{now.button}</button>
          </div>
        )}
      </div>
      <p role="status">{news || 'Tap two cards that look the same. A card with another on top is stuck until you clear it.'}</p>
    </>
  );
}
