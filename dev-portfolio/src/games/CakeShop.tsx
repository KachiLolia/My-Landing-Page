'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Pixel } from '@/components/Pixel';
import { SoundButton } from '@/components/SoundButton';
import { load, save } from '@/lib/browser';
import { play } from '@/lib/sound';
import { sprites } from '@/lib/sprites';
import { CakeBox, FinishedCake, Layers, placeOf } from './CakeArt';
import {
  EMPTY, FLAVOURS, ICINGS, MAX_LAYERS, MAX_NAME, MAX_TOPPINGS, PAPERS, STAGE, TOPPINGS, WISHES,
  fromText, tiers, toText, type Cake, type Topping,
} from './cake';

const SAVE_KEY = 'my-cake';
const OVEN_SECONDS = 3;
const STEPS = ['bake', 'decorate', 'box', 'send'] as const;
type Step = (typeof STEPS)[number] | 'oven';

const clamp = (v: number, max: number) => Math.min(Math.max(Math.round(v), 0), max);

interface StepProps { cake: Cake; change: (part: Partial<Cake>) => void }

function Swatches({ label, options, value, onPick }: {
  label: string;
  options: { name: string; colour: string }[];
  value: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="swatches" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(({ name, colour }, i) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-pressed={i === value}
          style={{ background: colour }}
          onClick={() => {
            play('pick');
            onPick(i);
          }}
        />
      ))}
    </div>
  );
}

/** The iced cake, with toppings that can be dragged or moved with the arrow keys. */
function Decorate({ cake, change }: StepProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const { toppings } = cake;

  const place = (id: number, x: number, y: number) =>
    change({
      toppings: toppings.map((t) => {
        if (t.id !== id) return t;
        const { w, h } = sprites[TOPPINGS[t.kind].art];
        return { ...t, x: clamp(x, STAGE.w - w), y: clamp(y, STAGE.h - h) };
      }),
    });

  function add(kind: number) {
    const { w, h } = sprites[TOPPINGS[kind].art];
    const id = Math.max(0, ...toppings.map((t) => t.id)) + 1;
    // New ones land on top of a layer: the highest first, then the steps below it.
    const layer = tiers(cake.layers).reverse()[toppings.length % cake.layers.length];
    const x = clamp(layer.x + ((id * 29) % Math.max(1, layer.w - w)), STAGE.w - w);
    play('plop');
    change({ toppings: [...toppings, { id, kind, x, y: clamp(layer.y - h + 4, STAGE.h - h) }] });
    setPicked(id);
  }

  function remove(id: number) {
    play('pick');
    change({ toppings: toppings.filter((t) => t.id !== id) });
    setPicked(null);
  }

  /** Pointer position in art pixels. */
  function point(e: PointerEvent) {
    const box = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * STAGE.w, y: ((e.clientY - box.top) / box.height) * STAGE.h };
  }

  function onKey(e: KeyboardEvent, t: Topping) {
    const by: Record<string, [number, number]> = {
      ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2],
    };
    if (by[e.key]) {
      e.preventDefault();
      place(t.id, t.x + by[e.key][0], t.y + by[e.key][1]);
    } else if (e.key === 'Delete' || e.key === 'Backspace') remove(t.id);
  }

  return (
    <>
      <div ref={stage} className="stage">
        <Layers cake={cake} iced />
        {toppings.map((t) => (
          <button
            key={t.id}
            type="button"
            className="topping"
            aria-label={`${TOPPINGS[t.kind].name}. Arrow keys move it, delete removes it.`}
            data-picked={picked === t.id}
            style={placeOf(t)}
            onFocus={() => setPicked(t.id)}
            onKeyDown={(e) => onKey(e, t)}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const p = point(e);
              grab.current = { dx: p.x - t.x, dy: p.y - t.y };
              setPicked(t.id);
            }}
            onPointerMove={(e) => {
              if (!grab.current) return;
              const p = point(e);
              place(t.id, p.x - grab.current.dx, p.y - grab.current.dy);
            }}
            onPointerUp={() => {
              grab.current = null;
              play('plop');
            }}
            onPointerCancel={() => (grab.current = null)}
          >
            <Pixel name={TOPPINGS[t.kind].art} />
          </button>
        ))}
      </div>
      <Swatches label="icing" options={ICINGS} value={cake.icing} onPick={(icing) => change({ icing })} />
      <ul className="shop" aria-label="Toppings">
        {TOPPINGS.map(({ art, name }, kind) => (
          <li key={art}>
            <button type="button" aria-label={`Add ${name}`} disabled={toppings.length >= MAX_TOPPINGS} onClick={() => add(kind)}>
              <Pixel name={art} scale={2.5} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-plain" disabled={picked === null} onClick={() => picked !== null && remove(picked)}>
        take it off
      </button>
    </>
  );
}

function Oven({ cake, onDone }: { cake: Cake; onDone: () => void }) {
  const [left, setLeft] = useState(OVEN_SECONDS);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (left > 1) {
        play('tick');
        setLeft(left - 1);
      } else {
        play('ding');
        done.current();
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return (
    <div className="oven">
      <p role="status">baking... {left}</p>
      <div className="oven-door"><Layers cake={cake} iced={false} /></div>
    </div>
  );
}

function Pack({ cake, change }: StepProps) {
  return (
    <>
      <CakeBox cake={cake} />
      <Swatches label="box" options={PAPERS} value={cake.box} onPick={(box) => change({ box })} />
      <Swatches label="ribbon" options={PAPERS} value={cake.ribbon} onPick={(ribbon) => change({ ribbon })} />
      <div className="tag-form">
        <label>
          to
          <input value={cake.to} maxLength={MAX_NAME} autoComplete="off" placeholder="their name" onChange={(e) => change({ to: e.target.value })} />
        </label>
        <label>
          from
          <input value={cake.by} maxLength={MAX_NAME} autoComplete="off" placeholder="your name" onChange={(e) => change({ by: e.target.value })} />
        </label>
        <label>
          tag
          <select value={cake.wish} onChange={(e) => change({ wish: Number(e.target.value) })}>
            {WISHES.map((wish, i) => <option key={wish} value={i}>{wish}</option>)}
          </select>
        </label>
      </div>
    </>
  );
}

function Send({ cake, onAgain }: { cake: Cake; onAgain: () => void }) {
  const [note, setNote] = useState('');
  const [link] = useState(() => `${window.location.origin}${window.location.pathname}#game?${toText(cake)}`);
  const [canShare] = useState(() => 'share' in navigator);
  const who = cake.to.trim() || 'them';

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      play('match');
      setNote(`copied. now paste it to ${who}.`);
    } catch {
      setNote('could not copy. hold the link below to copy it.');
    }
  }
  async function share() {
    try {
      await navigator.share({ title: 'a cake for you', text: 'I baked you a cake. Open the box:', url: link });
      play('match');
      setNote('sent!');
    } catch (e) {
      // Closing the share sheet is not an error.
      if ((e as Error).name !== 'AbortError') await copy();
    }
  }

  return (
    <>
      <div className="road" aria-hidden="true"><span className="van"><Pixel name="van" scale={4} /></span></div>
      <p>Your cake is in the van. Send {who} this link so it gets to the right door. They open it and unwrap the cake.</p>
      <div className="flex flex-wrap gap-3">
        {canShare && <button type="button" className="btn" onClick={share}>send the cake</button>}
        <button type="button" className={canShare ? 'btn btn-plain' : 'btn'} onClick={copy}>copy the link</button>
        <button type="button" className="btn btn-plain" onClick={onAgain}>bake another</button>
      </div>
      <p role="status">{note}</p>
      <input className="cake-link" readOnly value={link} aria-label="Link to your cake" onFocus={(e) => e.target.select()} />
    </>
  );
}

/** Bake it, decorate it, box it, send it. The cake is saved on the visitor's own device. */
export function CakeShop() {
  const [cake, setCake] = useState<Cake>(() => fromText(load(SAVE_KEY) ?? '') ?? EMPTY);
  // A saved cake is already baked.
  const [step, setStep] = useState<Step>(cake.layers.length ? 'decorate' : 'bake');

  useEffect(() => {
    // An unbaked cake is not worth keeping.
    if (step !== 'oven') save(SAVE_KEY, step === 'bake' ? '' : toText(cake));
  }, [cake, step]);

  const change = (part: Partial<Cake>) => setCake((c) => ({ ...c, ...part }));
  const go = (to: Step, sound: Parameters<typeof play>[0] = 'pick') => {
    play(sound);
    setStep(to);
  };
  const startAgain = () => {
    setCake({ ...EMPTY, by: cake.by });
    go('bake');
  };
  const at = STEPS.indexOf(step === 'oven' ? 'bake' : step);

  return (
    <>
      <div className="game-bar">
        <ol className="cake-steps">
          {STEPS.map((name, i) => <li key={name} aria-current={i === at ? 'step' : undefined}>{name}</li>)}
        </ol>
        <SoundButton />
      </div>

      {step === 'bake' && (
        <>
          <div className="stage"><Layers cake={cake} iced={false} /></div>
          <p>Pick up to three layers, bottom first. Mix the flavours if you like.</p>
          <div className="flavours" role="group" aria-label="Add a layer">
            {FLAVOURS.map(({ name, colour }, i) => (
              <button
                key={name}
                type="button"
                disabled={cake.layers.length >= MAX_LAYERS}
                onClick={() => {
                  play('plop');
                  change({ layers: [...cake.layers, i] });
                }}
              >
                <span style={{ background: colour }} />
                {name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn" disabled={!cake.layers.length} onClick={() => go('oven')}>bake it</button>
            <button
              type="button"
              className="btn btn-plain"
              disabled={!cake.layers.length}
              onClick={() => {
                play('pick');
                change({ layers: cake.layers.slice(0, -1) });
              }}
            >
              undo
            </button>
          </div>
        </>
      )}

      {step === 'oven' && <Oven cake={cake} onDone={() => setStep('decorate')} />}

      {step === 'decorate' && (
        <>
          <Decorate cake={cake} change={change} />
          <p>Tap to add, drag to move.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => go('box', 'match')}>box it up</button>
            <button type="button" className="btn btn-plain" onClick={startAgain}>new cake</button>
          </div>
        </>
      )}

      {step === 'box' && (
        <>
          <Pack cake={cake} change={change} />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => go('send', 'send')}>send it</button>
            <button type="button" className="btn btn-plain" onClick={() => go('decorate')}>back</button>
          </div>
        </>
      )}

      {step === 'send' && <Send cake={cake} onAgain={startAgain} />}
    </>
  );
}

/** What someone sees when they open a cake link. */
export function CakeGift({ cake, onBake }: { cake: Cake; onBake: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="game-bar">
        <span role="status">{open ? `${WISHES[cake.wish]}${cake.to ? `, ${cake.to}` : ''}!` : 'a cake for you!'}</span>
        <SoundButton />
      </div>
      {open ? <FinishedCake cake={cake} /> : <CakeBox cake={cake} />}
      <button
        key={String(open)}
        type="button"
        className="btn"
        autoFocus
        onClick={() => {
          if (open) return onBake();
          play('sparkle');
          setOpen(true);
        }}
      >
        {open ? 'bake one back' : 'open the box'}
      </button>
    </>
  );
}
