/** Pixel art, stored as text: one character per pixel, "." is see-through. */

export const PALETTE: Record<string, string> = {
  K: '#3a2340', W: '#fff8ee', P: '#f59bbd', R: '#d94f88', Y: '#fbe08a', O: '#f0a35e',
  B: '#8ecbf0', N: '#3a345b', G: '#6fbf73', D: '#3e8a58', L: '#c9c4e6', M: '#670626',
  S: '#8a5a44', T: '#e0b48c', C: '#3df5ff', E: '#9a94b0',
};

export type Rect = [x: number, y: number, w: number, h: number, colour: string];
export interface Sprite { w: number; h: number; rects: Rect[] }

/** Text rows to rectangles, joining runs of the same colour. */
function art(text: string): Sprite {
  const rows = text.split('\n').filter((row) => row.trim());
  const rects: Rect[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      let end = x + 1;
      while (row[end] === row[x]) end++;
      const colour = PALETTE[row[x]];
      if (colour) rects.push([x, y, end - x, 1, colour]);
      x = end;
    }
  });
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, rects };
}

/** Boxy things are shorter to write as blocks: "x,y,w,h,colour" separated by spaces. */
function blocks(w: number, h: number, spec: string): Sprite {
  const rects = spec.trim().split(/\s+/).map((part): Rect => {
    const [x, y, bw, bh, c] = part.split(',');
    return [+x, +y, +bw, +bh, PALETTE[c]];
  });
  return { w, h, rects };
}

export const sprites = {
  catWalkA: art(`
.............K..K.
............KOKKOK
KK..........KOOOOK
KOK.........KOKOKK
.KOK........KOOPOK
.KOK.KKKKKKKKOOOOK
..KOKOOYOOYOOOKKK.
..KKOOOOOOOOOOK...
...KOOOOOOOOOOK...
...KOOOWWWWOOOK...
...KOKKOKKOKKOK...
...KOK.KOKKOKOK...
...KK...KK.KKK....`),
  catWalkB: art(`
.............K..K.
............KOKKOK
.KK.........KOOOOK
.KOK........KOKOKK
..KOK.......KOOPOK
..KOKKKKKKKKKOOOOK
..KOKOOYOOYOOOKKK.
..KKOOOOOOOOOOK...
...KOOOOOOOOOOK...
...KOOOWWWWOOOK...
...KKOOKKKKOOKK...
....KOOK..KOOK....
....KKK....KKK....`),
  catSit: art(`
..K...K.......
.KOK.KOK......
.KOOOOOK......
.KKOOKOK......
.KOOPOOK.....K
.KOOOOOKKK..KO
..KOOOOOOOK.KO
..KOWWOOOOOKOK
..KOWWOOOOOKK.
..KOKOKOOOOK..
..KKKKKKKKKK..`),
  robot: art(`
.....KK.....
.....KP.....
..KKKKKKKK..
.KLLLLLLLLK.
.KLNNNNNNLK.
.KLNCNNCNLK.
.KLNNNNNNLK.
.KLLLLLLLLK.
..KKKKKKKK..
.KKPPPPPPKK.
KLKPPRRPPKLK
.KKPPPPPPKK.
...KK..KK...
..KKK..KKK..`),
  robotStep: art(`
............
.....KP.....
..KKKKKKKK..
.KLLLLLLLLK.
.KLNNNNNNLK.
.KLNCNNCNLK.
.KLNNNNNNLK.
.KLLLLLLLLK.
..KKKKKKKK..
KKKPPPPPPKKK
KLKPPYYPPKLK
.KKPPPPPPKK.
..KKK..KK...
......KKK...`),
  duck: art(`
......KKKK...
.....KYYYYK..
.....KYYKYK..
.....KYYYYOOO
.....KYYYYOO.
K.....KWWK...
KK..KKKYMYK..
KYKKYYYYMMYK.
KYYYYYYYMMYK.
.KYYKYYYMYYK.
..KYYKKYYYK..
...KKKKKKK...
.....O..O....
....OO.OO....`),
  duckStep: art(`
......KKKK...
.....KYYYYK..
.....KYYKYK..
.....KYYYYOOO
.....KYYYYOO.
K.....KWWK...
KK..KKKYMYK..
KYKKYYYYMMYK.
KYYYYYYYMMYK.
.KYYKYYYMYYK.
..KYYKKYYYK..
...KKKKKKK...
....O....O...
...OO...OO...`),
  butterfly: art(`
KK.......KK
KPPK...KPPK
KPYPK.KPYPK
.KPPPKPPPK.
..KPPKPPK..
.KRRKKKRRK.
.KRYK.KYRK.
..KK...KK..`),
  butterflyClosed: art(`
...KK.KK...
...KPKPK...
...KYKYK...
...KPKPK...
...KPKPK...
...KRKRK...
...KYKYK...
....K.K....`),
  flower: art(`
...KKK...
..KPPPK..
.KPPKPPK.
KPPKYKPPK
KPPPKPPPK
.KPPKPPK.
..KK.KK..
....D....
.DD.D.DD.
.DGDDDGD.
..DGDGD..
...DDD...`),
  heart: art(`
.KK.KK.
KPPKPPK
KPWPPPK
KPPPPPK
.KPPPK.
..KPK..
...K...`),
  star: art(`
...Y...
...Y...
..YWY..
YYWWWYY
..YWY..
...Y...
...Y...`),
  cloud: art(`
......WWWW........
....WWWWWWWW.WWW..
..WWWWWWWWWWWWWWW.
.WWWWWWWWWWWWWWWWW
WWWWWWWWWWWWWWWWWW
LLWWWWWWWWWWWWWLLL
..LLLLLLLLLLLLL...`),
  mug: art(`
..L..L....
...L..L...
..L..L....
KKKKKKKK..
KPPPPPPKKK
KPWPPWPK.K
KPPWWPPK.K
KPPPPPPKKK
.KKKKKK...`),
  cucumber: art(`
.KK.
KGGK
KGDK
KGGK
KDGK
KGGK
KGDK
KGGK
.KK.`),
  chest: art(`
.KKKKKKKKKK.
KSSSSSSSSSSK
KSSSSSSSSSSK
KYYYYYYYYYYK
KKKKKYYKKKKK
KSSSKYYKSSSK
KSSSSKKSSSSK
KSSSSSSSSSSK
KKKKKKKKKKKK`),
  house: art(`
.....KK.....
....KRRK....
...KRRRRK...
..KRRRRRRK..
.KRRRRRRRRK.
KKKKKKKKKKKK
.KWWWWWWWWK.
.KWBBWWSSWK.
.KWBBWWSSWK.
.KWWWWWSYWK.
.KWWWWWSSWK.
.KKKKKKKKKK.`),
  gem: art(`
..KKKKK..
.KBWBBBK.
KBWBBBBBK
KKKKKKKKK
.KBBBBBK.
..KBBBK..
...KBK...
....K....`),
  cap: art(`
......KK.....
....KKNNKK...
..KKNNNNNNKK.
KKNNNNNNNNNNK
..KKNNNNNNKKY
..KNKKNNKKNKY
..KNNNKKNNNKY
...KKNNNNKK.R
.....KKKK....`),
  bus: art(`
.KKKKKKKKKKKK.
KBBBBBBBBBBBBK
KBWWKWWKWWKWWK
KBWWKWWKWWKWWK
KYYYYYYYYYYYYK
KBBBBBBBBBBBBR
KBBBBBBBBBBBBK
KKKKKKKKKKKKKK
..KEK....KEK..
...K......K...`),
  flask: art(`
..KKKKK..
...KWK...
...KWK...
..KWWWK..
..KWWWK..
.KGGGGGK.
KGGWGGGGK
KGGGGWGGK
KDDDDDDDK
.KKKKKKK.`),
  pill: art(`
..KKKKKKKK..
.KRRRRWWWWK.
KRPRRRWWWWWK
KRPRRRWWWWWK
KRRRRRWWWWWK
.KRRRRWWWLK.
..KKKKKKKK..`),
  bag: art(`
...KKKK...
..K....K..
KKKKKKKKKK
KYYKYYKYYK
KYYYYYYYYK
KYYYRRYYYK
KYYYRRYYYK
KYYYYYYYYK
KOOOOOOOOK
KKKKKKKKKK`),
  gift: art(`
..KK.KK..
.KYYKYYK.
..KKYKK..
KKKKKKKKK
KRRRYRRRK
KKKKKKKKK
KRRRYRRRK
KRRRYRRRK
KRRRYRRRK
KKKKKKKKK`),
  floppy: art(`
KKKKKKKKKK.
KBKWWWWKBKK
KBKWWKWKBBK
KBKWWKWKBBK
KBKKKKKKBBK
KBBBBBBBBBK
KBKKKKKKKBK
KBKWWWWWKBK
KBKWLLLWKBK
KBKWWWWWKBK
KKKKKKKKKKK`),
  cursor: art(`
K.......
KK......
KWK.....
KWWK....
KWWWK...
KWWWWK..
KWWWWWK.
KWWWKKKK
KWKWWK..
KK.KWWK.
K...KK..`),
  ufo: art(`
......KKKK......
....KKBWWBKK....
...KBWGGGGBBK...
...KBGKGGKGBK...
.KKKKGGGGGGKKKK.
KLLLLLLLLLLLLLLK
KEYEEPEEYEEPEEYK
.KKEEEEEEEEEEKK.
...KKKKKKKKKK...`),
  ufoBlink: art(`
......KKKK......
....KKBWWBKK....
...KBWGGGGBBK...
...KBGGGGGGBK...
.KKKKGGGGGGKKKK.
KLLLLLLLLLLLLLLK
KEPEEYEEPEEYEEPK
.KKEEEEEEEEEEKK.
...KKKKKKKKKK...`),
  computer: blocks(18, 16, `0,0,18,12,K 1,1,16,10,L 3,3,12,6,N 4,4,3,1,C 4,6,6,1,P 7,12,4,2,K 3,14,12,2,K 4,14,10,1,L`),
  disc: art(`
..KKKKK..
.KLLWWPK.
KLLWWPPYK
KLWWKPYYK
KWWKWKYBK
KWPPKYBBK
KPPYYBBLK
.KPYBBLK.
..KKKKK..`),
  plant: blocks(12, 18, `5,3,2,9,D 1,1,4,5,G 7,0,4,6,G 0,5,5,4,D 7,6,5,4,D 3,3,2,3,G 2,11,8,2,K 3,13,6,5,K 3,12,6,1,R 4,13,4,4,R`),
  window: blocks(20, 20, `0,0,20,20,K 1,1,18,18,W 3,3,6,6,B 11,3,6,6,B 3,11,6,6,B 11,11,6,6,B 4,4,2,2,W 12,12,2,2,W`),
  picture: blocks(16, 14, `0,0,16,14,K 1,1,14,12,Y 3,3,10,8,B 3,8,10,3,G 9,4,2,2,W`),
  catDuck: art(`
KK................
KOK.........K..K..
.KOKKKKKKKKKOKKOK.
..KOOYOOYOOKOOOOK.
.KOOOOOOOOOKOKOKK.
.KOOOWWWWOOKOOPOK.
.KOKKOKKOKKKOOOOK.
..KK.KK.KK..KKKK..`),
  birdA: art(`
......KK....
.....KBBK...
..KKK.KBBK..
.KBBBKKBBKKK
OKBKBBBBBBBK
OOBBBBWWBBK.
..KBBWWWBK..
...KKKKKK...`),
  birdB: art(`
............
............
..KKK.......
.KBBBKKKKKKK
OKBKBBKBBKBK
OOBBBKBBBKK.
..KBBKBBK...
...KKKKK....`),
  yarnA: art(`
..KKKKK..
.KPPRPPK.
KPPRPPRPK
KPRPPRPPK
KRPPRPPRK
KPPRPPRPK
KPRPPRPPK
.KPPRPPK.
..KKKKK..`),
  yarnB: art(`
..KKKKK..
.KPPRPPK.
KPRPPRPPK
KPPRPPRPK
KRPPRPPRK
KPRPPRPPK
KPPRPPRPK
.KPPRPPK.
..KKKKK..`),
  strawberry: art(`
..DD.DD..
...DGD...
.KKGGGKK.
KRRRGRRRK
KRYRRRYRK
KRRRYRRRK
.KRYRRRK.
..KRRRK..
...KKK...`),
  cherry: art(`
....DD...
...D.D...
..D...D..
.KKK.KKK.
KRRRKRRRK
KRWRKRWRK
KRRRKRRRK
.KKK.KKK.`),
  candle: art(`
..Y..
.YOY.
.YOY.
..K..
KKKKK
KWPPK
KPWPK
KPPWK
KWPPK
KPWPK
KPPWK
KWPPK
KKKKK`),
  chocolate: art(`
KKKKKKK
KTSKTSK
KSSKSSK
KKKKKKK
KTSKTSK
KSSKSSK
KKKKKKK`),
  sprinkles: art(`
PP..Y...BB...
....Y.G....R.
.R....G..Y.R.
.R.BB....Y...
.....RR....GG`),
  bow: art(`
.KK...KK.
KPPK.KPPK
KPRPKPRPK
KPPRRRPPK
KPRPKPRPK
KPPK.KPPK
.KK...KK.`),
  cake: art(`
......Y......
......K......
...KKKKKKK...
...KPPPPPK...
...KWPWPWK...
...KTTTTTK...
.KKKKKKKKKKK.
.KPPPPPPPPPK.
.KWPPWPPWPWK.
.KTTTTTTTTTK.
.KTTTTTTTTTK.
KKKKKKKKKKKKK`),
  cards: blocks(17, 16, `0,3,10,13,K 1,4,8,11,W 3,7,4,5,R 7,0,10,13,K 8,1,8,11,W 10,4,4,5,B`),
  van: blocks(26, 15, `0,0,17,12,K 1,1,15,10,P 5,4,2,2,R 9,4,2,2,R 5,5,6,2,R 6,7,4,1,R 7,8,2,1,R 16,3,8,9,K 17,4,6,7,P 18,5,4,3,B 23,8,3,4,K 23,9,2,1,Y 3,10,6,5,K 5,12,2,2,L 17,10,6,5,K 19,12,2,2,L`),
} satisfies Record<string, Sprite>;

export type SpriteName = keyof typeof sprites;

export function drawSprite(ctx: CanvasRenderingContext2D, name: SpriteName, x: number, y: number) {
  for (const [rx, ry, rw, rh, colour] of sprites[name].rects) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x) + rx, Math.round(y) + ry, rw, rh);
  }
}
