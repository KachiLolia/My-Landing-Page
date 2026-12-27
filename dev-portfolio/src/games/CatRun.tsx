'use client';

import { useEffect, useRef, useState, type PointerEvent as TouchOrMouse } from 'react';
import { SoundButton } from '@/components/SoundButton';
import { load, prefersReducedMotion, save } from '@/lib/browser';
import { play } from '@/lib/sound';
import { drawSprite, sprites, type SpriteName } from '@/lib/sprites';
import { CAT, GROUND, HEIGHT, isGrounded, levelOf, newWorld, pointsOf, tick, type Kind, type World } from './catRunWorld';

const STEP = 1000 / 60;
const BEST_KEY = 'cat-run-best';

type Phase = 'ready' | 'playing' | 'over';

const NEWS = ['', 'birds! duck!', 'runaway yarn!', 'a whole flock: duck!', 'the ufo drops things!'];
const ENDINGS: Record<Kind, string> = {
  cucumber: 'cucumber! the cat is offended.',
  highBird: 'bonked by a bird. duck next time.',
  lowBird: 'tripped over a bird.',
  yarn: 'the yarn won.',
  flock: 'too many birds. duck next time.',
  ufo: 'a cucumber from space!',
};
/** The sky changes with every level: day colours, then night colours. */
const SKIES = {
  light: ['#a9e0f5', '#f8c8d8', '#c9c4e6', '#fbe9a6', '#cfe8c9'],
  dark: ['#1b1850', '#3f1d4f', '#123a52', '#4a2338', '#17403c'],
};

type Stamp = (name: SpriteName, x: number, y: number) => void;

/** Paints each sprite once and then copies it, landing on whole screen pixels so movement stays smooth and sharp. */
function stamper(ctx: CanvasRenderingContext2D, scale: number): Stamp {
  const ready = new Map<SpriteName, HTMLCanvasElement>();
  return (name, x, y) => {
    let picture = ready.get(name);
    if (!picture) {
      picture = document.createElement('canvas');
      picture.width = sprites[name].w * scale;
      picture.height = sprites[name].h * scale;
      const brush = picture.getContext('2d')!;
      brush.scale(scale, scale);
      drawSprite(brush, name, 0, 0);
      ready.set(name, picture);
    }
    ctx.drawImage(picture, Math.round(x * scale) / scale, Math.round(y * scale) / scale, sprites[name].w, sprites[name].h);
  };
}

/** Somewhere between two ticks: 0 is the last one, 1 is this one. */
const between = (was: number, is: number, part: number) => was + (is - was) * part;

function drawThing(stamp: Stamp, t: World['things'][number], part: number, flap: boolean) {
  const x = between(t.was.x, t.x, part);
  const y = between(t.was.y, t.y, part);
  const bird = flap ? 'birdA' : 'birdB';
  if (t.kind === 'yarn') stamp(flap ? 'yarnA' : 'yarnB', x, y);
  else if (t.kind === 'highBird' || t.kind === 'lowBird') stamp(bird, x, y);
  else if (t.kind === 'flock') [0, 14, 28].forEach((down) => stamp(bird, x, y + down));
  else {
    if (t.kind === 'ufo') stamp(flap ? 'ufo' : 'ufoBlink', x - 6, 14);
    for (let i = 0; i < t.count; i++) stamp('cucumber', x + i * (sprites.cucumber.w + 1), y);
  }
}

/** Endless runner. Jump and duck, and every 100 points it gets harder. */
export function CatRun() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef({ jump: false, duck: false });
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [ending, setEnding] = useState('');
  const [best, setBest] = useState(() => Number(load(BEST_KEY)) || 0);
  const [calm] = useState(prefersReducedMotion);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d', { alpha: false });
    // After a crash the last picture stays up, so it is clear what happened.
    if (!el || !ctx || !el.clientWidth || phase === 'over') return;

    // Art pixels are at least 2 screen pixels, so a phone sees a shorter track, not a tiny cat.
    const width = Math.round(Math.min(320, el.clientWidth / 2));
    const sharpest = Math.max(1, Math.round((el.clientWidth * window.devicePixelRatio) / width));
    // Very sharp phone screens get half the detail: square pixels look the same, with a quarter of the drawing.
    const scale = sharpest > 4 && sharpest % 2 === 0 ? sharpest / 2 : sharpest;
    el.width = width * scale;
    el.height = HEIGHT * scale;
    el.style.aspectRatio = `${width} / ${HEIGHT}`;
    ctx.scale(scale, scale);

    const css = getComputedStyle(el);
    const grass = css.getPropertyValue('--grass').trim();
    const dirt = css.getPropertyValue('--dirt').trim();
    const skies = SKIES[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
    const world = newWorld(width);
    const stamp = stamper(ctx, scale);
    const snap = (x: number) => Math.round(x * scale) / scale;
    let party = 0; // ticks of level-up stars left
    let frame = 0;
    let last = 0;
    let due = 0; // milliseconds not yet played

    const draw = (part = 1) => {
      const distance = between(world.was.distance, world.distance, part);
      const catY = between(world.was.y, world.y, part);
      ctx.fillStyle = skies[(levelOf(world) - 1) % skies.length];
      ctx.fillRect(0, 0, width, HEIGHT);
      for (let i = 0; i < 3; i++) {
        const span = width + 40;
        stamp('cloud', span - ((distance * 0.25 + i * 110) % span) - 20, 14 + i * 13);
      }
      ctx.fillStyle = grass;
      ctx.fillRect(0, GROUND, width, 5);
      ctx.fillStyle = dirt;
      ctx.fillRect(0, GROUND + 5, width, HEIGHT - GROUND);
      ctx.fillStyle = grass;
      for (let x = -(distance % 24); x < width; x += 24) ctx.fillRect(snap(x), GROUND + 9, 6, 2);
      const flap = Math.floor(distance / 22) % 2 === 0;
      world.things.forEach((t) => drawThing(stamp, t, part, flap));
      const onGround = isGrounded(world);
      if (onGround && world.ducking) stamp('catDuck', CAT.x, GROUND - sprites.catDuck.h);
      else {
        const stride = phase === 'playing' && onGround && Math.floor(distance / 10) % 2;
        stamp(stride ? 'catWalkB' : 'catWalkA', CAT.x, catY);
      }
      if (party > 0 && !calm) {
        for (let i = 0; i < 7; i++) {
          const spread = 60 - party;
          const angle = (i / 7) * Math.PI * 2;
          stamp(i % 2 ? 'star' : 'heart', CAT.x + 6 + Math.cos(angle) * spread, catY + Math.sin(angle) * spread * 0.7);
        }
      }
    };

    if (phase !== 'playing') {
      draw();
      return;
    }

    setLevel(1);
    input.current = { jump: false, duck: false };

    const loop = (now: number) => {
      // Capped, so coming back from another browser tab does not skip ahead.
      due += last ? Math.min(now - last, 60) : STEP;
      let hit: World['things'][number] | null = null;
      while (due >= STEP && !hit) {
        const news = tick(world, input.current);
        input.current.jump = false;
        party = Math.max(0, party - 1);
        hit = news.hit;
        if (news.jumped) play('jump');
        if (news.levelledUp && !hit) {
          play('sparkle');
          party = 60;
          setLevel(levelOf(world));
        }
        due -= STEP;
      }
      last = now;
      // Screens refresh at 60, 90, 120 or 144 a second. The rules always run at 60, and the picture fills the gaps.
      draw(hit ? 1 : due / STEP);
      const points = pointsOf(world);
      setScore(points);
      if (hit) {
        play('lose');
        setEnding(ENDINGS[hit.kind]);
        setBest((b) => {
          const top = Math.max(b, points);
          save(BEST_KEY, String(top));
          return top;
        });
        setPhase('over');
        return;
      }
      frame = requestAnimationFrame(loop);
    };

    const isJump = (e: KeyboardEvent) => e.code === 'Space' || e.code === 'ArrowUp';
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isJump(e) && e.code !== 'ArrowDown') return;
      e.preventDefault();
      if (e.repeat) return;
      if (isJump(e)) input.current.jump = true;
      else {
        input.current.duck = true;
        play('duck');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown') input.current.duck = false;
      // Space must not press a button that still has focus.
      if (e.code === 'Space') e.preventDefault();
    };
    const letGo = () => {
      input.current.duck = false;
    };
    // Off the close button, which space would otherwise press.
    el.focus({ preventScroll: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', letGo);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', letGo);
    };
  }, [phase, calm]);

  const jump = (e: TouchOrMouse) => {
    e.preventDefault();
    input.current.jump = true;
  };
  const duck = (e: TouchOrMouse<HTMLElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    if (phase !== 'playing') return;
    input.current.duck = true;
    play('duck');
  };
  const stand = () => {
    input.current.duck = false;
  };

  return (
    <>
      <div className="game-bar">
        <span>level {level}</span>
        <span>score {score}</span>
        <span>best {best}</span>
        <SoundButton />
      </div>
      <div className="relative">
        <canvas ref={canvas} className="game-canvas" tabIndex={-1} aria-label="Cat run game" onPointerDown={jump} />
        <p className="game-news" role="status">
          {phase === 'playing' && level > 1 && (
            <span key={level}>level {level}: {NEWS[level - 1] ?? 'faster!'}</span>
          )}
        </p>
        {phase !== 'playing' && (
          <div className="game-cover">
            {phase === 'over' && <p>{ending}</p>}
            {phase === 'ready' && calm && <p>this game moves a lot.</p>}
            <button type="button" className="btn" autoFocus onClick={() => { play('pick'); setPhase('playing'); }}>
              {phase === 'over' ? 'try again' : calm ? 'play anyway' : 'play'}
            </button>
          </div>
        )}
      </div>
      <div className="game-pad" onContextMenu={(e) => e.preventDefault()}>
        <button type="button" className="btn" tabIndex={-1} onPointerDown={duck} onPointerUp={stand} onPointerCancel={stand}>
          hold to duck
        </button>
        <button type="button" className="btn" tabIndex={-1} onPointerDown={jump}>jump</button>
      </div>
      <p>Jump over it or duck under it. On a keyboard: space jumps, the down arrow ducks. Every 100 points is a new level.</p>
    </>
  );
}
