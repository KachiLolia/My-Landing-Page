import { sprites } from '@/lib/sprites';

/** The rules of cat run: no drawing, no sound. One tick is a sixtieth of a second. */

export const HEIGHT = 130;
export const GROUND = 112;
export const CAT = { x: 18, w: sprites.catWalkA.w, h: sprites.catWalkA.h };
const STAND = GROUND - CAT.h;
const GRAVITY = 0.17;
const JUMP = -3.7;
/** Ticks from take-off to landing, plus a few to react. Gaps are never shorter than this. */
const JUMP_TICKS = 48;
export const LEVEL_POINTS = 100;

export type Kind = 'cucumber' | 'highBird' | 'lowBird' | 'yarn' | 'flock' | 'ufo';
/** `was` is where it stood one tick ago, so the picture can glide between ticks. */
export interface Thing { kind: Kind; x: number; y: number; w: number; h: number; count: number; was: { x: number; y: number } }

/** What can turn up at each level. A kind listed twice turns up more often. */
const LEVELS: Kind[][] = [
  ['cucumber'],
  ['cucumber', 'highBird', 'lowBird'],
  ['cucumber', 'highBird', 'lowBird', 'yarn', 'yarn'],
  ['cucumber', 'highBird', 'lowBird', 'yarn', 'flock', 'flock'],
  ['cucumber', 'highBird', 'yarn', 'flock', 'ufo', 'ufo'],
  ['cucumber', 'highBird', 'lowBird', 'yarn', 'yarn', 'flock', 'flock', 'ufo', 'ufo'],
];

/** Yarn rolls at the cat, so it closes in faster than the ground does. */
const YARN_ROLL = 0.8;

export interface World {
  width: number;
  distance: number;
  y: number;
  speedY: number;
  ducking: boolean;
  /** Ticks a jump press is still remembered for. */
  held: number;
  things: Thing[];
  was: { y: number; distance: number };
  next: { kind: Kind; gap: number };
}
export interface Input { jump: boolean; duck: boolean }

export const newWorld = (width: number): World => ({
  width, distance: 0, y: STAND, speedY: 0, ducking: false, held: 0, things: [], was: { y: STAND, distance: 0 },
  next: { kind: 'cucumber', gap: width * 0.6 },
});

export const pointsOf = (w: World) => Math.floor(w.distance / 10);
export const levelOf = (w: World) => 1 + Math.floor(pointsOf(w) / LEVEL_POINTS);
export const isGrounded = (w: World) => w.y >= STAND;

/** Faster with distance. A short track (a phone) tops out sooner, or there would be no time to react. */
const speedOf = (w: World) => Math.min(2.6 + w.width / 140, 2.3 + w.distance / 2800);

function make(kind: Kind, x: number, level: number, random: () => number): Omit<Thing, 'was'> {
  const { w, h } = sprites.cucumber;
  const bird = sprites.birdA;
  switch (kind) {
    case 'highBird': return { kind, x, y: 94, w: bird.w, h: bird.h, count: 1 };
    case 'lowBird': return { kind, x, y: 102, w: bird.w, h: bird.h, count: 1 };
    // Three birds stacked too high to jump: only ducking works.
    case 'flock': return { kind, x, y: 66, w: bird.w, h: 36, count: 3 };
    case 'yarn': return { kind, x, y: GROUND - 9, w: 9, h: 9, count: 1 };
    // The ufo itself is harmless. The cucumber it drops is not.
    case 'ufo': return { kind, x, y: 24, w, h, count: 1 };
    case 'cucumber': {
      const count = 1 + Math.floor(random() * Math.min(3, 1 + level));
      return { kind, x, y: GROUND - h, w: count * (w + 1) - 1, h, count };
    }
  }
}

function plan(w: World, speed: number, random: () => number) {
  const level = levelOf(w);
  const kinds = LEVELS[Math.min(level, LEVELS.length) - 1];
  const kind = kinds[Math.floor(random() * kinds.length)];
  const breather = Math.max(16, 62 - level * 9) + random() * Math.max(40, 125 - level * 15);
  // Room for the yarn to catch up without landing on top of whatever is ahead of it.
  const catchUp = kind === 'yarn' ? (YARN_ROLL * w.width) / speed : 0;
  return { kind, gap: speed * JUMP_TICKS + breather + catchUp };
}

/** The hit boxes are a little smaller than the pictures, so near misses are misses. */
function touches(w: World, t: Thing) {
  const low = w.ducking && isGrounded(w);
  const top = low ? GROUND - sprites.catDuck.h + 1 : w.y + 2;
  const bottom = w.y + CAT.h - 2;
  return t.x + 1 < CAT.x + CAT.w - 4 && t.x + t.w - 1 > CAT.x + 5 && t.y + 1 < bottom && t.y + t.h - 1 > top;
}

/** Moves the world on by one tick and says what happened. */
export function tick(w: World, input: Input, random: () => number = Math.random) {
  const before = levelOf(w);
  const speed = speedOf(w);
  w.was = { y: w.y, distance: w.distance };
  w.distance += speed;

  if (input.jump) w.held = 8; // a slightly early press still counts
  const jumped = w.held > 0 && isGrounded(w);
  if (jumped) {
    w.speedY = JUMP;
    w.held = 0;
  }
  w.held = Math.max(0, w.held - 1);
  w.ducking = input.duck;
  // Ducking in the air drops the cat faster.
  w.speedY += input.duck ? GRAVITY * 3 : GRAVITY;
  w.y = Math.min(STAND, w.y + w.speedY);
  if (isGrounded(w)) w.speedY = 0;

  for (const t of w.things) {
    t.was = { x: t.x, y: t.y };
    t.x -= speed + (t.kind === 'yarn' ? YARN_ROLL : 0);
    if (t.kind === 'ufo' && t.x < w.width * 0.9) t.y = Math.min(GROUND - t.h, t.y + 4);
  }
  w.things = w.things.filter((t) => t.x > -30);

  w.next.gap -= speed;
  if (w.next.gap <= 0) {
    const thing = make(w.next.kind, w.width + 6, levelOf(w), random);
    w.things.push({ ...thing, was: { x: thing.x, y: thing.y } });
    w.next = plan(w, speed, random);
  }
  return { jumped, levelledUp: levelOf(w) > before, hit: w.things.find((t) => touches(w, t)) ?? null };
}
