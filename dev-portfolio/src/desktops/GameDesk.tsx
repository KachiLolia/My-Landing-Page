'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { Desk, type DeskProps } from '@/components/Desk';
import { Pet } from '@/components/Pet';
import { Pixel, type Bit } from '@/components/Pixel';
import { Popup } from '@/components/Popup';
import { CatRun } from '@/games/CatRun';
import { CakeGift, CakeShop } from '@/games/CakeShop';
import { Matching } from '@/games/Matching';
import { fromText, type Cake } from '@/games/cake';
import type { SpriteName } from '@/lib/sprites';

interface Game {
  file: string;
  name: string;
  blurb: string;
  art: SpriteName;
  Play: ComponentType;
}

const CAKE_SHOP: Game = {
  file: 'my-cake.exe', name: 'decorate a cake', blurb: 'Bake it, decorate it, box it, then send it to someone.', art: 'cake', Play: CakeShop,
};

/** Add a game here and it gets its own card. */
const GAMES: Game[] = [
  { file: 'cat-run.exe', name: 'cat run', blurb: 'Jump, duck, survive. It gets harder every 100 points.', art: 'catWalkA', Play: CatRun },
  { file: 'matching.exe', name: 'matching', blurb: 'Find the pairs from memory before time runs out.', art: 'cards', Play: Matching },
  CAKE_SHOP,
];

const BITS: Bit[] = [
  { name: 'cloud', x: 6, y: 12, scale: 7, move: 'drift' },
  { name: 'cloud', x: 62, y: 6, scale: 6, move: 'drift' },
  { name: 'cloud', x: 84, y: 30, scale: 5, move: 'drift' },
  { name: 'star', x: 30, y: 8, move: 'twinkle' },
  { name: 'gem', x: 92, y: 60, scale: 4, wide: true },
  { name: 'heart', x: 4, y: 55, scale: 4, wide: true },
];

export function GameDesk({ active }: DeskProps) {
  const [open, setOpen] = useState<Game | null>(null);
  const [gift, setGift] = useState<Cake | null>(null);

  // A link that ends in #game?... carries a cake someone sent.
  useEffect(() => {
    const look = () => {
      const [desk, cake] = window.location.hash.split('?');
      setGift(desk === '#game' && cake ? fromText(cake) : null);
    };
    look();
    window.addEventListener('hashchange', look);
    return () => window.removeEventListener('hashchange', look);
  }, []);

  function closeGift() {
    window.history.replaceState(null, '', '#game');
    setGift(null);
  }

  // Sliding to another desktop closes whatever was open here.
  useEffect(() => {
    if (!active) setOpen(null);
  }, [active]);

  return (
    <Desk
      id="game"
      label="Games"
      active={active}
      bits={BITS}
      floor={
        <Pet
          label="Wave at the butterfly"
          frames={['butterfly', 'butterflyClosed']}
          rest="butterfly"
          says={['are you bored?', 'weeee', 'play a game']}
          active={active}
          start={70}
          flies
        />
      }
    >
      <h1 className="big-title game-title"><span>bored?</span> <span>play a game</span></h1>
      <ul className="cartridges">
        {GAMES.map((game) => (
          <li key={game.file}>
            <button type="button" className="cartridge" aria-haspopup="dialog" onClick={() => setOpen(game)}>
              <span className="cartridge-art"><Pixel name={game.art} scale={6} /></span>
              <strong>{game.name}</strong>
              <span>{game.blurb}</span>
              <span className="btn">play</span>
            </button>
          </li>
        ))}
      </ul>
      {active && gift && (
        <Popup title="special-delivery.exe" onClose={closeGift}>
          <CakeGift
            cake={gift}
            onBake={() => {
              closeGift();
              setOpen(CAKE_SHOP);
            }}
          />
        </Popup>
      )}
      {open && (
        <Popup title={open.file} onClose={() => setOpen(null)}>
          <open.Play />
        </Popup>
      )}
    </Desk>
  );
}
