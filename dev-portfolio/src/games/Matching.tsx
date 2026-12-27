'use client';

import { useEffect, useRef, useState } from 'react';
import { Pixel } from '@/components/Pixel';
import { SoundButton } from '@/components/SoundButton';
import { play } from '@/lib/sound';
import type { SpriteName } from '@/lib/sprites';

/** More cards get more time, but not as much more as you would like. */
const BOARDS = [
  { columns: 4, pairs: 6, seconds: 30 },
  { columns: 4, pairs: 8, seconds: 40 },
  { columns: 5, pairs: 10, seconds: 50 },
  { columns: 6, pairs: 12, seconds: 60 },
];
/** How long a wrong pair stays face up. */
const PEEK = 800;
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

type Phase = 'ready' | 'playing' | 'lost' | 'cleared' | 'finished';

function shuffled<T>(list: T[]) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

/** Each number is a picture, and every picture is there twice. */
function deal(board: number) {
  const pictures = shuffled(ART.map((_, i) => i)).slice(0, BOARDS[board].pairs);
  return shuffled([...pictures, ...pictures]);
}

/** Memory game: turn over two cards at a time and find the pairs before the time runs out. */
export function Matching() {
  const [board, setBoard] = useState(0);
  // Dealt when play is pressed, so nothing can be seen early.
  const [cards, setCards] = useState<number[]>(() => Array(BOARDS[0].pairs * 2).fill(0));
  const [phase, setPhase] = useState<Phase>('ready');
  /** Places of the cards turned over right now: none, one, or a wrong pair about to turn back. */
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [left, setLeft] = useState(BOARDS[0].seconds);
  const table = useRef<HTMLDivElement>(null);

  const { columns, pairs, seconds } = BOARDS[board];
  const pairsLeft = pairs - found.length / 2;

  useEffect(() => {
    if (phase !== 'playing') return;
    const end = performance.now() + seconds * 1000;
    let shown = seconds;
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
  }, [phase, seconds]);

  // The cards can only be reached while the clock is running.
  useEffect(() => {
    if (!table.current) return;
    table.current.inert = phase !== 'playing';
    if (phase === 'playing') table.current.focus({ preventScroll: true });
  }, [phase]);

  // A wrong pair turns back by itself.
  useEffect(() => {
    if (open.length < 2 || phase !== 'playing') return;
    const timer = setTimeout(() => setOpen([]), PEEK);
    return () => clearTimeout(timer);
  }, [open, phase]);

  function start(which: number) {
    play('shuffle');
    setBoard(which);
    setCards(deal(which));
    setOpen([]);
    setFound([]);
    setLeft(BOARDS[which].seconds);
    setPhase('playing');
  }

  function turn(place: number) {
    if (phase !== 'playing' || found.includes(place) || open.includes(place)) return;
    // Nothing open, or a wrong pair still showing: this card starts a new try.
    if (open.length !== 1) {
      play('pick');
      setOpen([place]);
      return;
    }
    const [first] = open;
    if (cards[first] !== cards[place]) {
      play('wrong');
      setOpen([first, place]);
      return;
    }
    const all = [...found, first, place];
    setOpen([]);
    setFound(all);
    if (all.length < cards.length) {
      play('match');
      return;
    }
    const last = board === BOARDS.length - 1;
    play(last ? 'win' : 'sparkle');
    setPhase(last ? 'finished' : 'cleared');
  }

  const cover = {
    ready: { text: 'find every pair in 30 seconds.', button: 'play', next: 0 },
    lost: { text: `time's up! ${pairsLeft} ${pairsLeft === 1 ? 'pair' : 'pairs'} to go.`, button: 'try again', next: board },
    cleared: { text: `cleared with ${left} ${left === 1 ? 'second' : 'seconds'} left!`, button: `level ${board + 2}`, next: board + 1 },
    finished: { text: 'all four levels! what a memory.', button: 'play again', next: 0 },
  };
  const now = phase === 'playing' ? null : cover[phase];

  return (
    <>
      <div className="game-bar">
        <span>level {board + 1} of {BOARDS.length}</span>
        <span>{pairsLeft} {pairsLeft === 1 ? 'pair' : 'pairs'} left</span>
        <span className="tabular-nums" data-hurry={phase === 'playing' && left <= 10}>{left}s</span>
        <SoundButton />
      </div>
      <div className="time-bar" aria-hidden="true">
        <span data-hurry={left <= 10} style={{ transform: `scaleX(${left / seconds})` }} />
      </div>
      <div className="relative">
        <div
          ref={table}
          className="card-table"
          tabIndex={-1}
          role="group"
          aria-label="Cards"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {cards.map((picture, place) => {
            const matched = found.includes(place);
            const up = matched || open.includes(place);
            const { art, name } = ART[picture];
            return (
              <button
                key={place}
                type="button"
                className="card"
                aria-label={`Card ${place + 1}: ${matched ? `${name}, matched` : up ? name : 'face down'}`}
                data-up={up}
                data-matched={matched}
                data-wrong={open.length === 2 && up && !matched}
                onClick={() => turn(place)}
              >
                <span className="card-back"><Pixel name="heart" /></span>
                {/* The picture is only put on the page once the card is turned. */}
                <span className="card-face">{up && <Pixel name={art} />}</span>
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
      <p>Turn over two cards at a time. If they match, they stay. If not, they turn back, so remember where they were.</p>
      <p className="sr-only" role="status">{open.map((place) => ART[cards[place]].name).join(', ')}</p>
    </>
  );
}
