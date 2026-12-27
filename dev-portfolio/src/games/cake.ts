import type { SpriteName } from '@/lib/sprites';

/** What a cake is, and how one is written into a link. */

export const FLAVOURS = [
  { name: 'vanilla', colour: '#fbe3a4', shade: '#e8c377' },
  { name: 'strawberry', colour: '#f7a8c0', shade: '#dd7f9f' },
  { name: 'chocolate', colour: '#8a5a44', shade: '#6a4132' },
];
export const ICINGS = [
  { name: 'cream', colour: '#fff8ee' },
  { name: 'pink', colour: '#f59bbd' },
  { name: 'chocolate', colour: '#6a4132' },
  { name: 'lavender', colour: '#c9c4e6' },
  { name: 'mint', colour: '#bfe6c8' },
];
/** Box and ribbon colours. */
export const PAPERS = [
  { name: 'pink', colour: '#f8c8d8' },
  { name: 'yellow', colour: '#fbe08a' },
  { name: 'blue', colour: '#8ecbf0' },
  { name: 'red', colour: '#d94f88' },
  { name: 'navy', colour: '#3a345b' },
];
export const TOPPINGS: { art: SpriteName; name: string }[] = [
  { art: 'strawberry', name: 'strawberry' },
  { art: 'cherry', name: 'cherries' },
  { art: 'candle', name: 'candle' },
  { art: 'chocolate', name: 'chocolate' },
  { art: 'sprinkles', name: 'sprinkles' },
  { art: 'heart', name: 'heart' },
  { art: 'star', name: 'star' },
  { art: 'flower', name: 'flower' },
  { art: 'butterfly', name: 'butterfly' },
  { art: 'catSit', name: 'cat' },
];
export const WISHES = ['happy birthday', 'congratulations', 'thank you', 'i miss you', 'get well soon', 'just because'];

/** The cake board, in art pixels. */
export const STAGE = { w: 120, h: 104 };
export const MAX_LAYERS = 3;
export const MAX_TOPPINGS = 30;
export const MAX_NAME = 16;

export interface Topping { id: number; kind: number; x: number; y: number }
export interface Cake {
  layers: number[];
  icing: number;
  toppings: Topping[];
  box: number;
  ribbon: number;
  wish: number;
  to: string;
  by: string;
}

export const EMPTY: Cake = { layers: [], icing: 0, toppings: [], box: 0, ribbon: 3, wish: 0, to: '', by: '' };

const pair = (n: number) => n.toString(36).padStart(2, '0');

export function toText(cake: Cake) {
  return new URLSearchParams({
    c: cake.layers.join(''),
    l: `${cake.icing}${cake.box}${cake.ribbon}${cake.wish}`,
    t: cake.toppings.map((t) => t.kind.toString(36) + pair(t.x) + pair(t.y)).join(''),
    to: cake.to,
    by: cake.by,
  }).toString();
}

/** Reads a cake back. Links can be edited by anyone, so anything odd means no cake. */
export function fromText(text: string): Cake | null {
  const q = new URLSearchParams(text);
  const layers = [...(q.get('c') ?? '')].map(Number);
  const [icing, box, ribbon, wish] = [...(q.get('l') ?? '')].map(Number);
  const codes = (q.get('t') ?? '').match(/.{5}/g) ?? [];
  const toppings = codes.map((code, i) => ({
    id: i + 1,
    kind: parseInt(code[0], 36),
    x: parseInt(code.slice(1, 3), 36),
    y: parseInt(code.slice(3), 36),
  }));
  const good =
    layers.length > 0 && layers.length <= MAX_LAYERS && layers.every((f) => f in FLAVOURS) &&
    icing in ICINGS && box in PAPERS && ribbon in PAPERS && wish in WISHES &&
    toppings.length <= MAX_TOPPINGS &&
    toppings.every((t) => t.kind in TOPPINGS && t.x >= 0 && t.x < STAGE.w && t.y >= 0 && t.y < STAGE.h);
  if (!good) return null;
  const name = (key: string) => (q.get(key) ?? '').slice(0, MAX_NAME);
  return { layers, icing, toppings, box, ribbon, wish, to: name('to'), by: name('by') };
}

/** Where each layer sits. The bottom one is the widest. */
export const tiers = (layers: number[]) =>
  layers.map((flavour, i) => {
    const w = 92 - i * 24;
    return { flavour, w, x: (STAGE.w - w) / 2, y: 94 - 22 * (i + 1), h: 22 };
  });
