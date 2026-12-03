// Snowfall at the Thais Depot: a snow globe you can shake.
// A pixel-art depot (drawn pixel by pixel into a 160 x 160 canvas) inside a smooth, glassy globe.
// Everything is drawn in code; there are no image or sound files.

type Ctx = CanvasRenderingContext2D;

const SW = 160;
const SH = 160;
const TAU = Math.PI * 2;
const rr = (a: number, b: number): number => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;

const makeCanvas = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (x === null) throw new Error('This browser has no 2D canvas');
  return [c, x];
};

const byId = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (el === null) throw new Error(`Missing #${id} in index.html`);
  return el as T;
};

const mulberry32 = (seed: number): (() => number) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const rgb = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: string, b: string, t: number): string => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};
const shade = (hex: string, f: number): string => {
  const [r, g, b] = rgb(hex);
  return toHex(r * f, g * f, b * f);
};
const grey = (hex: string): string => {
  const [r, g, b] = rgb(hex);
  const l = (r + g + b) / 3;
  return toHex(l * 0.75 + 20, l * 0.75 + 18, l * 0.75 + 22);
};

// ---------------------------------------------------------------- the town, drawn once

// g: the ground, which snow covers. props: things that stand up out of the snow.
function drawStatic(g: Ctx, props: Ctx): void {
  const rnd = mulberry32(20261203);
  let target = g;
  const F = (x: number, y: number, w: number, h: number, c: string): void => {
    target.fillStyle = c;
    target.fillRect(x, y, w, h);
  };
  const snowCap = '#c8d2e6';
  const lit = '#f2c45a';
  const night = '#182040';

  // Night sky, stars and moon
  for (let y = 0; y < 60; y++) F(0, y, SW, 1, mix('#0a1230', '#2c3d68', y / 60));
  for (let i = 0; i < 50; i++) {
    F(Math.floor(rnd() * SW), Math.floor(rnd() * 36), 1, 1, `rgba(255,250,225,${(0.35 + rnd() * 0.65).toFixed(2)})`);
  }
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 25 && (dx - 2) * (dx - 2) + (dy + 2) * (dy + 2) > 20) F(128 + dx, 14 + dy, 1, 1, '#f3ecc8');
    }
  }

  // The castle on the left, the rooftops of the city on the right
  F(8, 36, 64, 10, night);
  for (let x = 8; x < 72; x += 3) {
    F(x, 34, 2, 2, night);
    F(x, 34, 2, 1, snowCap);
  }
  const towers: [number, number, number][] = [
    [12, 9, 24],
    [32, 12, 16],
    [58, 9, 26],
  ];
  for (const [x, w, top] of towers) {
    F(x, top, w, 46 - top, night);
    for (let i = 0; i < w; i += 2) {
      F(x + i, top - 2, 1, 2, night);
      F(x + i, top - 2, 1, 1, snowCap);
    }
  }
  for (let i = 1; i <= 6; i++) {
    F(38 - i, 9 + i, 2 * i, 1, night);
    F(38 - i, 9 + i, 1, 1, snowCap);
  }
  F(37, 3, 1, 7, '#2a2a33');
  F(38, 3, 4, 2, '#b8232f');
  F(39, 3, 1, 1, '#e2ab2f');
  const windows: [number, number][] = [
    [15, 30],
    [18, 30],
    [36, 22],
    [39, 22],
    [37, 30],
    [61, 32],
    [22, 40],
    [48, 40],
    [66, 40],
  ];
  for (const [x, y] of windows) F(x, y, 1, 2, lit);
  const houses: [number, number, number][] = [
    [80, 18, 38],
    [99, 16, 34],
    [116, 22, 37],
    [139, 18, 33],
  ];
  for (const [x, w, top] of houses) {
    F(x, top, w, 46 - top, '#1c2646');
    const hr = Math.round(w * 0.4);
    const mid = x + Math.floor(w / 2);
    for (let j = 0; j <= hr; j++) {
      const hw = Math.round((j / hr) * (w / 2 + 1));
      const y = top - hr + j;
      F(mid - hw, y, hw * 2, 1, '#27325a');
      F(mid - hw, y, 1, 1, snowCap);
      F(mid + hw - 1, y, 1, 1, snowCap);
    }
    for (let i = 3; i < w - 2; i += 5) if (rnd() < 0.7) F(x + i, top + 3, 2, 2, lit);
  }
  F(131, 24, 3, 6, '#1c2646');
  F(131, 24, 3, 1, snowCap);

  // Ground outside the depot: a cobbled street
  F(0, 44, SW, 116, '#474d5e');
  let row = 0;
  for (let y = 110; y < SH; y += 3, row++) {
    for (let x = (row % 2) * 2; x < SW; x += 4) F(x, y, 3, 2, ['#596073', '#545a6c', '#616879'][Math.floor(rnd() * 3)] as string);
  }

  // Back wall of the depot
  for (let y = 44; y < 60; y++) {
    for (let x = 4; x < 156; x++) {
      let c: string;
      if (y === 44) c = '#8f8c97';
      else if (y === 45) c = '#7d7a86';
      else {
        const r = Math.floor((y - 46) / 4);
        const off = r % 2 ? 4 : 0;
        if ((y - 46) % 4 === 3 || (x + off) % 8 === 7) c = '#4a4752';
        else c = ['#6e6a75', '#66626d', '#75717c'][(Math.floor((x + off) / 8) * 31 + r * 17) % 3] as string;
      }
      F(x, y, 1, 1, c);
    }
  }

  // Wooden floor
  for (let y = 60; y < 106; y++) {
    for (let x = 8; x < 152; x++) {
      const r = Math.floor((y - 60) / 3);
      let c: string;
      if ((y - 60) % 3 === 2) c = '#4f3621';
      else if ((x + r * 11) % 19 === 0) c = '#5a3d25';
      else c = ['#7a5533', '#73502f', '#80593a'][(Math.floor((x + r * 11) / 19) + r) % 3] as string;
      F(x, y, 1, 1, c);
    }
  }

  // Red carpets
  const carpet = (x: number, y: number, w: number, h: number): void => {
    F(x, y, w, h, '#c9a24a');
    F(x + 1, y + 1, w - 2, h - 2, '#7d1e28');
    for (let i = x + 3; i < x + w - 3; i += 4) for (let j = y + 3; j < y + h - 2; j += 4) F(i, j, 1, 1, '#a8323a');
  };
  carpet(75, 88, 10, 18);
  carpet(12, 82, 136, 9);
  F(76, 90, 8, 1, '#7d1e28');

  // Side and front walls, with the door
  F(4, 44, 4, 66, '#7d7a86');
  F(4, 44, 1, 66, '#8f8c97');
  F(7, 46, 1, 62, '#4a4752');
  F(152, 44, 4, 66, '#7d7a86');
  F(155, 44, 1, 66, '#8f8c97');
  F(152, 46, 1, 62, '#4a4752');
  for (const [x0, x1] of [
    [4, 72],
    [88, 156],
  ] as const) {
    F(x0, 106, x1 - x0, 2, '#8f8c97');
    F(x0, 108, x1 - x0, 2, '#5f5c68');
    for (let x = x0 + 3; x < x1; x += 6) F(x, 108, 1, 2, '#4a4752');
  }
  F(72, 106, 16, 4, '#5a3d25');

  target = props;
  // Lockers, one per depot slot, and the counters between the slots
  for (let k = 0; k < 6; k++) {
    const cx = 20 + 24 * k;
    F(cx - 6, 52, 12, 2, '#a8743d');
    F(cx - 6, 52, 12, 1, '#c6d0e4');
    F(cx - 6, 54, 12, 8, '#8a5a2b');
    F(cx - 5, 58, 10, 1, '#7a4e25');
    F(cx - 6, 54, 12, 1, '#3c3c44');
    F(cx - 6, 61, 12, 1, '#3c3c44');
    F(cx - 6, 54, 1, 8, '#3c3c44');
    F(cx + 5, 54, 1, 8, '#3c3c44');
    F(cx - 1, 56, 2, 2, '#e2ab2f');
  }
  for (let k = 1; k < 6; k++) {
    const x = 8 + 24 * k;
    F(x - 1, 60, 3, 16, '#9a97a0');
    F(x - 1, 60, 1, 16, '#b3b0b9');
    F(x + 1, 60, 1, 16, '#77747f');
    F(x - 1, 76, 3, 3, '#5e5b66');
  }
  for (const x of [56, 104]) {
    F(x, 50, 1, 4, '#3a2a1c');
    F(x - 1, 50, 3, 1, '#3a2a1c');
  }

  // The temple, where the fallen wake up
  F(8, 118, 38, 16, '#b9b3a7');
  for (let i = 0; i <= 7; i++) {
    const hw = i * 3;
    F(27 - hw, 111 + i, hw * 2 + 1, 1, '#a39d91');
    F(27 - hw, 111 + i, 1, 1, snowCap);
    F(27 + hw, 111 + i, 1, 1, snowCap);
  }
  F(26, 114, 3, 3, '#e2ab2f');
  for (const x of [11, 17, 37, 43]) {
    F(x, 119, 2, 15, '#e4e0d6');
    F(x + 1, 119, 1, 15, '#c8c3b8');
  }
  F(23, 124, 9, 10, '#2a1e1c');
  F(24, 123, 7, 1, '#2a1e1c');
  F(6, 134, 42, 2, '#d2cdc2');
  F(4, 136, 46, 2, '#c2bdb1');
  F(2, 138, 50, 2, '#b0ab9f');

  // Street lamp and fir trees
  F(118, 119, 1, 17, '#26262e');
  F(116, 135, 5, 2, '#26262e');
  F(116, 115, 5, 4, '#26262e');
  F(117, 116, 3, 2, '#ffd77a');
  F(117, 114, 3, 1, '#26262e');
  const fir = (x: number, y: number, h: number): void => {
    F(x - 1, y - 2, 2, 3, '#4a3020');
    for (let i = 0; i < h; i++) {
      const hw = Math.floor(1 + (i % 5) * 0.9 + (i / h) * 3);
      const yy = y - 2 - h + i;
      F(x - hw, yy, hw, 1, '#1a4430');
      F(x, yy, hw, 1, '#24603f');
      if (i % 5 === 0) F(x - hw, yy, hw * 2, 1, snowCap);
      else if (i % 5 === 1) F(x - hw, yy, 1, 1, snowCap);
    }
  };
  fir(142, 140, 16);
  fir(100, 146, 14);
  fir(60, 142, 13);
}

// ---------------------------------------------------------------- the people

type Kind = 'druid' | 'sorc';
interface Look {
  name: string;
  voc: string;
  lvl: number;
  she: boolean;
  kind: Kind;
  hat: string;
  robe: string;
  gem: string;
  beard: boolean;
}
interface Speech {
  lines: string[];
  color: string;
  until: number;
}
interface Char extends Look {
  x: number;
  y: number;
  hx: number;
  hy: number;
  hp: number;
  mana: number;
  state: 'slot' | 'walking' | 'dead';
  down: boolean;
  downUntil: number;
  nextSay: number;
  nextCast: number;
  respawnAt: number;
  path: { x: number; y: number }[];
  speech: Speech | null;
  runes: number;
  react: boolean;
}

const PEOPLE: Look[] = [
  { name: 'Eldrin', voc: 'elder druid', lvl: 54, she: false, kind: 'druid', hat: '#2f6b3a', robe: '#3d7f47', gem: '#7dffb0', beard: false },
  { name: 'Runebrand', voc: 'master sorcerer', lvl: 71, she: false, kind: 'sorc', hat: '#363a94', robe: '#4a50b8', gem: '#9cc8ff', beard: false },
  { name: 'Mirela', voc: 'master sorcerer', lvl: 38, she: true, kind: 'sorc', hat: '#8c1f2a', robe: '#a8323a', gem: '#ffb06b', beard: false },
  { name: 'Old Torvin', voc: 'elder druid', lvl: 89, she: false, kind: 'druid', hat: '#5b4a3a', robe: '#6d5a45', gem: '#7dffb0', beard: true },
  { name: 'Kazz', voc: 'sorcerer', lvl: 27, she: false, kind: 'sorc', hat: '#55555e', robe: '#72727c', gem: '#d0e0ff', beard: false },
  { name: 'Lunaria', voc: 'druid', lvl: 33, she: true, kind: 'druid', hat: '#5a2f7a', robe: '#6e3d94', gem: '#e0a0ff', beard: false },
];

const TRADE = [
  'selling sd runes, 180gp each',
  'buying uh runes, paying well',
  'trade? got 3 bps of hmm',
  'anyone selling a dwarven shield?',
  'need blank runes pls',
  'selling fire bombs cheap',
  'who wants to trade a crossbow?',
  'rune for rune? :D',
  'buying mana fluids, 50gp',
  'afk making runes, dont pm',
  'brb mana',
  'hiho',
  'gz on the level!',
  'this server lags again',
  'anyone up for a rotworm hunt?',
  'who stole my blank runes',
  'snow in the depot again lol',
  'selling 1 bp of gfb, 2k',
];
const SPELLS = ['adori vita vis', 'adori gran flam', 'adura vita', 'adevo grav flam', 'adori flam', 'adevo mas hur', 'adura gran'];
const REACT = [
  'what was that?!',
  'earthquake??',
  'my runes!!',
  'stop shaking the depot!',
  'who did that',
  'lol',
  'ok who rang the bell',
  'my potions are everywhere',
  'i think i dropped a blank rune',
];
const RESPAWN = ['who killed me?? a SNOW GLOBE?', 'noooo my bp', 'not again...', 'lost a level to a snow globe', 'ok thats it, i log out'];
const PICKUP = ['phew, got my bp back', 'thx for not looting my bp', 'all runes still here :)', 'back to work'];

const SORC = [
  '....h....',
  '...hhh...',
  '...hhh...',
  '..hhhhh..',
  '.bbbbbbb.',
  '..seses..',
  '..sssss..',
  '.rrrtrrr.',
  'arrrtrrda',
  '.rrrtrrd.',
  '.rrrtrrd.',
  '.rrrtrrd.',
  '..rrrrd..',
  '..k...k..',
];
const DRUID = [
  '.........',
  '...hhh...',
  '..hhhhh..',
  '.hhhhhhh.',
  '.hhssshh.',
  '.hsesesh.',
  '.hsssssh.',
  '.rrrtrrr.',
  'arrrtrrda',
  '.rrrtrrd.',
  '.rrrtrrd.',
  '.rrrtrrd.',
  '..rrrrd..',
  '..k...k..',
];
const BACKPACK = ['.ddd.', 'dbbbd', 'bbtbb', 'bbbbb', 'bbbbb', '.bbb.'];

const spriteOf = (c: Look): string[] => {
  const rows = [...(c.kind === 'sorc' ? SORC : DRUID)];
  if (c.beard) {
    rows[6] = c.kind === 'druid' ? '.hswwwsh.' : '..swwws..';
    rows[7] = '.rwwwwwr.';
  }
  return rows;
};

const SLOT_Y = 72;
const TEMPLE: { x: number; y: number } = { x: 27, y: 138 };

const chars: Char[] = PEOPLE.map((p, i) => ({
  ...p,
  x: 20 + 24 * i,
  y: SLOT_Y,
  hx: 20 + 24 * i,
  hy: SLOT_Y,
  hp: 100,
  mana: rr(10, 95),
  state: 'slot',
  down: false,
  downUntil: 0,
  nextSay: rr(2, 14),
  nextCast: 0,
  respawnAt: 0,
  path: [],
  speech: null,
  runes: Math.floor(rr(3, 40)),
  react: false,
}));
interface Corpse {
  x: number;
  y: number;
  who: Char;
  until: number;
}
interface Pack {
  x: number;
  y: number;
  owner: Char;
}
const bodies: Corpse[] = [];
const packs: Pack[] = [];

// ---------------------------------------------------------------- snow

interface Flake {
  gx: number;
  gy: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fall: number;
  ph: number;
  settled: boolean;
}
// Big, soft flakes close to the glass, in globe units (radius 1)
interface Mote {
  u: number;
  v: number;
  vu: number;
  vv: number;
  r: number;
  ph: number;
  rest: boolean;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
}

const inGround = (x: number, y: number): boolean => (x - 80) ** 2 + (y - 80) ** 2 <= 77 * 77 && y >= 44 && y <= 147;
const skyTop = (x: number): number => 80 - Math.sqrt(Math.max(0, 78 * 78 - (x - 80) ** 2));

const randomGround = (): [number, number] => {
  for (;;) {
    const x = rr(5, 155);
    const y = rr(44, 147);
    if (inGround(x, y)) return [x, y];
  }
};

const indoors = (x: number, y: number): boolean => x >= 8 && x < 152 && y >= 62 && y < 106;
const randomOutdoors = (): [number, number] => {
  for (;;) {
    const [x, y] = randomGround();
    if (!indoors(x, y)) return [x, y];
  }
};

const flakes: Flake[] = [];
for (let i = 0; i < 1800; i++) {
  const airborne = i < 220;
  const [gx, gy] = airborne || Math.random() < 0.08 ? randomGround() : randomOutdoors();
  flakes.push({
    gx,
    gy,
    z: airborne ? rr(0, gy - skyTop(gx) - 2) : 0,
    vx: 0,
    vy: 0,
    vz: 0,
    fall: rr(3.5, 7.5),
    ph: rr(0, TAU),
    settled: !airborne,
  });
}
const motes: Mote[] = [];
for (let i = 0; i < 46; i++) {
  motes.push({ u: rr(-0.6, 0.6), v: rr(0.74, 0.78), vu: 0, vv: 0, r: rr(0.009, 0.02), ph: rr(0, TAU), rest: i > 8 });
  const m = motes[i];
  if (m !== undefined && !m.rest) m.v = rr(-0.8, 0.6);
}
const sparks: Spark[] = [];

// ---------------------------------------------------------------- page, state

const canvas = byId<HTMLCanvasElement>('globe');
const ctxOrNull = canvas.getContext('2d');
if (ctxOrNull === null) throw new Error('This browser has no 2D canvas');
const ctx: Ctx = ctxOrNull;
const [staticCanvas, staticCtx] = makeCanvas(SW, SH);
const [propsCanvas, propsCtx] = makeCanvas(SW, SH);
drawStatic(staticCtx, propsCtx);
const [sceneCanvas, scene] = makeCanvas(SW, SH);
const [covCanvas, covCtx] = makeCanvas(SW, SH);
const covImg = covCtx.createImageData(SW, SH);
const cover = new Float32Array(SW * SH);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const coverTmp = new Float32Array(SW * SH);
// Box blur of radius 2, horizontal then vertical
function blur(a: Float32Array, tmp: Float32Array): void {
  const r = 2;
  const n = 2 * r + 1;
  for (let y = 0; y < SH; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += a[y * SW + clamp(x, 0, SW - 1)] ?? 0;
    for (let x = 0; x < SW; x++) {
      tmp[y * SW + x] = sum / n;
      sum += (a[y * SW + Math.min(SW - 1, x + r + 1)] ?? 0) - (a[y * SW + Math.max(0, x - r)] ?? 0);
    }
  }
  for (let x = 0; x < SW; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clamp(y, 0, SH - 1) * SW + x] ?? 0;
    for (let y = 0; y < SH; y++) {
      a[y * SW + x] = sum / n;
      sum += (tmp[Math.min(SH - 1, y + r + 1) * SW + x] ?? 0) - (tmp[Math.max(0, y - r) * SW + x] ?? 0);
    }
  }
}

const logEl = byId<HTMLDivElement>('log');
const toastEl = byId<HTMLDivElement>('toast');
const lookEl = byId<HTMLDivElement>('look');
const shieldEl = byId<HTMLElement>('shield');
const shieldBarEl = byId<HTMLElement>('shieldbar');
const runesEl = byId<HTMLElement>('runes');
const deathsEl = byId<HTMLElement>('deaths');
const soundBtn = byId<HTMLButtonElement>('sound');
const motionBtn = byId<HTMLButtonElement>('motion');
const shakeBtn = byId<HTMLButtonElement>('shake');
const poster = new URLSearchParams(location.search).has('poster');
if (poster) document.body.classList.add('poster');

let W = 0;
let H = 0;
let dpr = 1;
let R = 200; // globe radius in CSS pixels
let K = 2.5; // CSS pixels per scene pixel
let CX = 0;
let CY = 0;
let now = 0;

const globe = { ox: 0, oy: 0, vx: 0, vy: 0, mvx: 0, mvy: 0, ax: 0, ay: 0, dragging: false, tx: 0, ty: 0, grabX: 0, grabY: 0 };
let shakeLevel = 0; // smoothed shake strength
let deviceLevel = 0;
let turbulence = 0;
let wasRough = false;
let shielding = 10;
let shieldPts = 0;
let runesMade = chars.reduce((s, c) => s + c.runes, 0);
let deaths = 0;

const pad = (n: number): string => String(n).padStart(2, '0');
function log(text: string, cls: 'look' | 'say' | 'adv' | 'death' | 'info'): void {
  const d = document.createElement('div');
  d.className = cls;
  const t = new Date();
  d.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())} ${text}`;
  logEl.append(d);
  while (logEl.childElementCount > 120) logEl.firstElementChild?.remove();
  logEl.scrollTop = logEl.scrollHeight;
}
const floatTimers = new Map<HTMLElement, number>();
function flash(el: HTMLElement, text: string, secs: number): void {
  el.textContent = text;
  el.classList.add('show');
  window.clearTimeout(floatTimers.get(el));
  floatTimers.set(
    el,
    window.setTimeout(() => el.classList.remove('show'), secs * 1000),
  );
}

// ---------------------------------------------------------------- sound, all synthesised

class Sound {
  on = true;
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private note = 2;
  private beat = 0;

  start(): void {
    if (this.ac !== null) {
      if (this.ac.state === 'suspended') void this.ac.resume();
      return;
    }
    const ac = new AudioContext();
    this.ac = ac;
    this.master = ac.createGain();
    this.master.gain.value = this.on ? 0.7 : 0;
    this.master.connect(ac.destination);
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
      data[i] = last * 3.5;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    this.windFilter = ac.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 500;
    this.windFilter.Q.value = 0.7;
    this.windGain = ac.createGain();
    this.windGain.gain.value = 0;
    src.connect(this.windFilter).connect(this.windGain).connect(this.master);
    src.start();
    window.setInterval(() => this.musicBox(), 520);
  }

  toggle(): boolean {
    this.on = !this.on;
    if (this.ac !== null && this.master !== null) this.master.gain.setTargetAtTime(this.on ? 0.7 : 0, this.ac.currentTime, 0.05);
    return this.on;
  }

  wind(level: number): void {
    if (this.ac === null || this.windGain === null || this.windFilter === null) return;
    const t = this.ac.currentTime;
    this.windGain.gain.setTargetAtTime(Math.min(0.5, level / 260), t, 0.12);
    this.windFilter.frequency.setTargetAtTime(380 + level * 7, t, 0.12);
  }

  tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, slideTo = 0): void {
    if (this.ac === null || this.master === null || !this.on) return;
    const t = this.ac.currentTime + delay;
    const o = this.ac.createOscillator();
    const g = this.ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo > 0) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  chime(): void {
    [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.12, i * 0.09));
  }
  thud(): void {
    this.tone(150, 0.25, 'sine', 0.25, 0, 55);
  }
  death(): void {
    this.tone(330, 0.7, 'triangle', 0.12, 0, 110);
  }
  spell(): void {
    this.tone(1760 + Math.random() * 600, 0.25, 'sine', 0.025);
  }
  respawn(): void {
    [523, 659, 784].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.06, i * 0.07));
  }

  // A quiet music box that wanders over a pentatonic scale
  private musicBox(): void {
    if (this.ac === null || !this.on || document.hidden) return;
    const scale = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    this.beat++;
    if (Math.random() < 0.18) return;
    this.note = clamp(this.note + pick([-2, -1, -1, 1, 1, 2, 0]), 0, scale.length - 1);
    this.tone(scale[this.note] ?? 523.25, 1.4, 'sine', 0.045);
    this.tone((scale[this.note] ?? 523.25) * 2, 0.5, 'sine', 0.012);
    if (this.beat % 8 === 0) this.tone(pick([130.81, 196, 174.61]), 2.2, 'triangle', 0.035);
  }
}
const sound = new Sound();

// ---------------------------------------------------------------- people behaviour

const article = (w: string): string => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const wrap = (text: string, width: number): string[] => {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line !== '' && line.length + word.length + 1 > width) {
      out.push(line);
      line = word;
    } else line = line === '' ? word : `${line} ${word}`;
  }
  if (line !== '') out.push(line);
  return out;
};

function say(c: Char, text: string, kind: 'say' | 'spell'): void {
  c.speech = {
    lines: [`${c.name} says:`, ...wrap(text, 18)],
    color: kind === 'spell' ? '#f8a838' : '#f0f000',
    until: now + (kind === 'spell' ? 1.8 : 4),
  };
  if (kind === 'say') log(`${c.name} [${c.lvl}]: ${text}`, 'say');
}

const talking = (c: Char): boolean => c.speech !== null && c.speech.until > now;
const neighbourTalking = (c: Char): boolean => chars.some((o) => o !== c && talking(o) && Math.abs(o.x - c.x) < 50);

function die(c: Char): void {
  c.state = 'dead';
  c.down = false;
  c.speech = null;
  c.hp = 0;
  c.respawnAt = now + 4;
  bodies.push({ x: c.x, y: c.y, who: c, until: now + 30 });
  packs.push({ x: c.x + 7, y: c.y + 1, owner: c });
  deaths++;
  deathsEl.textContent = String(deaths);
  log(`${c.name} (Level ${c.lvl}) was killed by a snow globe.`, 'death');
  log(`Loot of a dead human: a backpack, ${c.runes} sudden death runes.`, 'death');
  sound.death();
}

function updateChars(dt: number): void {
  const rough = shakeLevel > 75;
  if (rough) wasRough = true;
  if (wasRough && shakeLevel < 12) {
    wasRough = false;
    const alive = chars.filter((c) => c.state !== 'dead');
    for (let i = 0; i < 2 && alive.length > 0; i++) {
      const c = alive.splice(Math.floor(Math.random() * alive.length), 1)[0];
      if (c !== undefined) {
        c.react = true;
        c.nextSay = now + rr(0.4, 2.2);
      }
    }
  }

  for (const c of chars) {
    if (c.speech !== null && c.speech.until < now) c.speech = null;

    if (c.state === 'dead') {
      if (now > c.respawnAt) {
        c.state = 'walking';
        c.x = TEMPLE.x;
        c.y = TEMPLE.y;
        c.hp = 100;
        c.mana = 30;
        c.path = [
          { x: 60, y: 124 },
          { x: 80, y: 118 },
          { x: 80, y: 104 },
          { x: 80, y: 94 },
          { x: c.hx, y: 94 },
          { x: c.hx, y: c.hy },
        ];
        for (let i = 0; i < 18; i++) {
          const a = rr(0, TAU);
          sparks.push({ x: c.x, y: c.y - 6, vx: Math.cos(a) * rr(6, 16), vy: Math.sin(a) * rr(6, 16), life: 0.9, max: 0.9, color: '#8fd0ff' });
        }
        sound.respawn();
        say(c, pick(RESPAWN), 'say');
      }
      continue;
    }

    c.hp = Math.min(100, c.hp + 4 * dt);
    if (shakeLevel > 150) {
      c.hp -= (shakeLevel - 150) * 0.4 * dt * (55 / c.lvl);
      if (c.hp <= 0) {
        die(c);
        continue;
      }
    }
    if (!c.down && shakeLevel > 85 && Math.random() < ((shakeLevel - 85) / 60) * dt * 4) {
      c.down = true;
      c.downUntil = now + 2;
      c.speech = null;
      sound.thud();
    }
    if (c.down) {
      if (shakeLevel > 40) c.downUntil = Math.max(c.downUntil, now + 1.6);
      if (now > c.downUntil) c.down = false;
      continue;
    }

    if (c.state === 'walking') {
      const target = c.path[0];
      if (target === undefined) {
        c.state = 'slot';
        const mine = packs.filter((p) => p.owner === c);
        if (mine.length > 0) {
          for (const p of mine) packs.splice(packs.indexOf(p), 1);
          for (let i = bodies.length - 1; i >= 0; i--) if (bodies[i]?.who === c) bodies.splice(i, 1);
          say(c, pick(PICKUP), 'say');
        }
        continue;
      }
      const dx = target.x - c.x;
      const dy = target.y - c.y;
      const d = Math.hypot(dx, dy);
      const step = 17 * dt;
      if (d <= step) {
        c.x = target.x;
        c.y = target.y;
        c.path.shift();
      } else {
        c.x += (dx / d) * step;
        c.y += (dy / d) * step;
      }
      continue;
    }

    // In the depot slot: make runes and chat
    c.mana = Math.min(100, c.mana + 9 * dt);
    if (c.mana >= 100 && now > c.nextCast && !talking(c) && !neighbourTalking(c)) {
      c.mana = 8;
      c.nextCast = now + rr(1, 4);
      say(c, pick(SPELLS), 'spell');
      c.runes++;
      runesMade++;
      runesEl.textContent = String(runesMade);
      for (let i = 0; i < 12; i++) {
        sparks.push({ x: c.x + rr(-4, 4), y: c.y - rr(2, 12), vx: rr(-4, 4), vy: rr(-14, -5), life: rr(0.6, 1.1), max: 1.1, color: c.gem });
      }
      sound.spell();
    } else if (now > c.nextSay && !talking(c) && !neighbourTalking(c) && chars.filter(talking).length < 2) {
      say(c, c.react ? pick(REACT) : pick(TRADE), 'say');
      c.react = false;
      c.nextSay = now + rr(8, 20);
    }
  }
  for (let i = bodies.length - 1; i >= 0; i--) if ((bodies[i]?.until ?? 0) < now) bodies.splice(i, 1);
}

// ---------------------------------------------------------------- shaking and snow physics

function updateGlobe(dt: number): void {
  const pox = globe.ox;
  const poy = globe.oy;
  if (globe.dragging) {
    const lim = R * 0.45;
    let tx = globe.tx;
    let ty = globe.ty;
    const d = Math.hypot(tx, ty);
    if (d > lim) {
      tx = (tx / d) * lim;
      ty = (ty / d) * lim;
    }
    const f = Math.min(1, dt * 28);
    globe.ox += (tx - globe.ox) * f;
    globe.oy += (ty - globe.oy) * f;
    globe.vx = (globe.ox - pox) / dt;
    globe.vy = (globe.oy - poy) / dt;
  } else {
    const k = 240;
    const c = 8;
    globe.vx += (-k * globe.ox - c * globe.vx) * dt;
    globe.vy += (-k * globe.oy - c * globe.vy) * dt;
    globe.ox += globe.vx * dt;
    globe.oy += globe.vy * dt;
  }
  const mvx = (globe.ox - pox) / dt;
  const mvy = (globe.oy - poy) / dt;
  globe.ax = (mvx - globe.mvx) / dt;
  globe.ay = (mvy - globe.mvy) / dt;
  globe.mvx = mvx;
  globe.mvy = mvy;
  const raw = Math.min(400, Math.hypot(globe.ax, globe.ay) / R);
  deviceLevel *= Math.exp(-dt * 5);
  const inst = Math.max(raw, deviceLevel);
  shakeLevel += (inst - shakeLevel) * Math.min(1, dt * 4);
  turbulence = Math.max(turbulence * Math.exp(-dt * 0.45), shakeLevel * 0.6);
  sound.wind(shakeLevel);

  if (shakeLevel > 12) {
    shieldPts += Math.min(150, shakeLevel - 12) * dt * 0.012;
    const need = 3 * 1.22 ** (shielding - 10);
    if (shieldPts >= need) {
      shieldPts -= need;
      shielding++;
      shieldEl.textContent = String(shielding);
      flash(toastEl, `You advanced to shielding level ${shielding}.`, 3);
      log(`You advanced to shielding level ${shielding}.`, 'adv');
      sound.chime();
    }
    shieldBarEl.style.width = `${Math.min(100, (shieldPts / (3 * 1.22 ** (shielding - 10))) * 100).toFixed(1)}%`;
  }
}

function updateSnow(dt: number): void {
  const T = turbulence;
  // The liquid lags behind the glass: the globe's acceleration pushes the snow the other way
  const f = 0.22 * dt;
  const ix = clamp((-globe.ax / K) * f, -30, 30);
  const iz = clamp((globe.ay / K) * f, -30, 30);
  const lift = clamp((shakeLevel - 6) / 50, 0, 1) * dt * 4;
  const t = now;
  for (const p of flakes) {
    if (p.settled) {
      if (lift > 0 && Math.random() < lift) {
        p.settled = false;
        p.z = rr(0.5, 3);
        p.vz = rr(12, 22 + shakeLevel * 0.7);
        p.vx = rr(-1, 1) * (8 + shakeLevel * 0.4);
        p.vy = rr(-1, 1) * (5 + shakeLevel * 0.25);
      }
      continue;
    }
    const fx = Math.sin(p.gy * 0.09 + t * 1.3 + p.ph) * T + Math.sin(p.z * 0.05 + t * 0.7) * T * 0.5;
    const fy = Math.cos(p.gx * 0.08 - t * 1.1 + p.ph) * T * 0.5;
    const fz = Math.sin(p.gx * 0.06 + p.gy * 0.05 + t * 0.9 + p.ph) * T * 0.8 - p.fall;
    const relax = Math.min(1, dt * 1.6);
    p.vx += (fx - p.vx) * relax + ix * rr(0.6, 1.4);
    p.vy += (fy - p.vy) * relax;
    p.vz += (fz - p.vz) * relax + iz * rr(0.6, 1.4);
    p.gx += p.vx * dt;
    p.gy += p.vy * dt;
    p.z += p.vz * dt;
    if (p.gx < 5 || p.gx > 155) {
      p.gx = clamp(p.gx, 5, 155);
      p.vx = -p.vx;
    }
    if (p.gy < 44 || p.gy > 147) {
      p.gy = clamp(p.gy, 44, 147);
      p.vy = -p.vy;
    }
    if (!inGround(p.gx, p.gy)) {
      p.gx += (80 - p.gx) * 0.05;
      p.gy += (80 - p.gy) * 0.05;
    }
    const top = p.gy - skyTop(p.gx) - 2;
    if (p.z > top) {
      p.z = top;
      p.vz = -Math.abs(p.vz) * 0.5;
    }
    if (p.z <= 0) {
      if (T > 22) {
        p.z = 0;
        p.vz = Math.abs(p.vz) * 0.6 + 4;
      } else if (indoors(p.gx, p.gy) && Math.random() < 0.85) {
        // The depot is warm: snow that lands inside melts, and new snow keeps falling outside
        const [x, y] = randomOutdoors();
        p.gx = x;
        p.gy = y;
        p.z = y - skyTop(x) - 2;
        p.vx = 0;
        p.vy = 0;
        p.vz = 0;
      } else {
        p.z = 0;
        p.settled = true;
      }
    }
  }

  const fu = 1 / 80;
  for (const m of motes) {
    if (m.rest) {
      if (lift > 0 && Math.random() < lift * 0.8) {
        m.rest = false;
        m.vv = -rr(0.2, 0.6) * (0.5 + shakeLevel / 80);
        m.vu = rr(-0.3, 0.3);
      }
      continue;
    }
    const tu = Math.sin(m.v * 3 + t * 1.1 + m.ph) * T * fu;
    const tv = Math.cos(m.u * 3 - t * 0.9 + m.ph) * T * fu * 0.7 + 0.03;
    const relax = Math.min(1, dt * 1.4);
    m.vu += (tu - m.vu) * relax + clamp((-globe.ax / R) * 0.22 * dt, -0.4, 0.4);
    m.vv += (tv - m.vv) * relax + clamp((-globe.ay / R) * 0.22 * dt, -0.4, 0.4);
    m.u += m.vu * dt;
    m.v += m.vv * dt;
    const d = Math.hypot(m.u, m.v);
    if (d > 0.92) {
      m.u = (m.u / d) * 0.92;
      m.v = (m.v / d) * 0.92;
      m.vu *= -0.4;
      m.vv *= -0.4;
    }
    if (m.v > 0.74 && T < 10) {
      m.rest = true;
      m.v = rr(0.75, 0.8);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    if (s === undefined) continue;
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.97;
    s.vy *= 0.97;
    if (s.life <= 0) sparks.splice(i, 1);
  }
}

// ---------------------------------------------------------------- drawing

function drawSprite(g: Ctx, c: Char, x: number, y: number, mode: 'stand' | 'lie' | 'dead', bob: number): void {
  const pal: Record<string, string> = {
    h: c.hat,
    b: shade(c.hat, 0.7),
    r: c.robe,
    d: shade(c.robe, 0.72),
    t: '#d9b24a',
    s: '#e9b88f',
    e: '#2a1a14',
    a: '#e9b88f',
    k: '#33261b',
    w: '#ecebf2',
  };
  const X = Math.round(x);
  const Y = Math.round(y);
  const rows = spriteOf(c);
  if (mode === 'stand') {
    const ox = X - 4;
    const oy = Y - 13 - bob;
    g.fillStyle = '#6b4423';
    g.fillRect(ox + 8, oy + 2, 1, 12);
    g.fillStyle = c.gem;
    g.fillRect(ox + 8, oy, 1, 2);
    rows.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === undefined || ch === '.') continue;
        g.fillStyle = pal[ch] ?? '#f0f';
        g.fillRect(ox + col, oy + r, 1, 1);
      }
    });
    return;
  }
  // Lying on the floor: head to the left, staff dropped below
  if (mode === 'dead') {
    g.fillStyle = '#5e1414';
    g.fillRect(X - 9, Y - 2, 4, 2);
    g.fillRect(X - 3, Y, 3, 1);
  }
  g.fillStyle = mode === 'dead' ? '#5a4a3a' : '#6b4423';
  g.fillRect(X - 6, Y + 1, 12, 1);
  g.fillStyle = mode === 'dead' ? grey(c.gem) : c.gem;
  g.fillRect(X + 6, Y + 1, 2, 1);
  rows.forEach((row, r) => {
    for (let col = 0; col < row.length; col++) {
      const ch = row[col];
      if (ch === undefined || ch === '.') continue;
      const color = pal[ch] ?? '#f0f';
      g.fillStyle = mode === 'dead' ? grey(color) : color;
      g.fillRect(X - 7 + r, Y - 8 + (8 - col), 1, 1);
    }
  });
}

function drawPack(g: Ctx, x: number, y: number): void {
  const pal: Record<string, string> = { b: '#8a5a2b', d: '#5e3a1a', t: '#d9b24a' };
  BACKPACK.forEach((row, r) => {
    for (let col = 0; col < row.length; col++) {
      const ch = row[col];
      if (ch === undefined || ch === '.') continue;
      g.fillStyle = pal[ch] ?? '#f0f';
      g.fillRect(Math.round(x) - 2 + col, Math.round(y) - 5 + r, 1, 1);
    }
  });
}

function drawScene(): void {
  const g = scene;
  g.drawImage(staticCanvas, 0, 0);

  // Snow lying on the ground: count the flakes per pixel, blur, and paint a soft white blanket
  cover.fill(0);
  for (const p of flakes) {
    if (!p.settled) continue;
    const x = Math.round(p.gx);
    const y = Math.round(p.gy);
    if (x >= 0 && x < SW && y >= 0 && y < SH) cover[y * SW + x] = (cover[y * SW + x] ?? 0) + 1;
  }
  blur(cover, coverTmp);
  // Ordered dithering keeps the snow crisp, like the rest of the pixel art
  const data = covImg.data;
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const i = y * SW + x;
      const p = Math.min(1, (cover[i] ?? 0) * 1.9);
      const t = BAYER[(y & 3) * 4 + (x & 3)] ?? 0;
      const j = i * 4;
      if (p > t) {
        data[j] = 238;
        data[j + 1] = 244;
        data[j + 2] = 255;
        data[j + 3] = 255;
      } else if (p > t * 0.55) {
        data[j] = 190;
        data[j + 1] = 204;
        data[j + 2] = 228;
        data[j + 3] = 140;
      } else data[j + 3] = 0;
    }
  }
  covCtx.putImageData(covImg, 0, 0);
  g.drawImage(covCanvas, 0, 0);
  g.drawImage(propsCanvas, 0, 0);

  // Torch flames
  for (const x of [56, 104]) {
    g.fillStyle = '#ff7a2a';
    g.fillRect(x - 1, 48, 3, 2);
    g.fillStyle = Math.random() < 0.5 ? '#ffd24a' : '#ffb03a';
    g.fillRect(x, 47 - (Math.random() < 0.3 ? 1 : 0), 1, 2);
    if (Math.random() < 0.4) {
      g.fillStyle = '#fff0a0';
      g.fillRect(x + (Math.random() < 0.5 ? -1 : 1), 47, 1, 1);
    }
  }

  for (const b of bodies) drawSprite(g, b.who, b.x, b.y, 'dead', 0);
  for (const p of packs) drawPack(g, p.x, p.y);
  const alive = chars.filter((c) => c.state !== 'dead').sort((a, b) => a.y - b.y);
  for (const c of alive) {
    const bob = c.state === 'walking' && Math.floor(now * 6) % 2 === 0 ? 1 : 0;
    drawSprite(g, c, c.x, c.y, c.down ? 'lie' : 'stand', bob);
  }

  // Falling snow
  g.fillStyle = '#f4f8ff';
  for (const p of flakes) {
    if (p.settled) continue;
    g.fillRect(Math.round(p.gx), Math.round(p.gy - p.z), 1, 1);
  }
}

// Scene pixel to globe-local CSS pixel (origin at the globe's centre)
const sx = (x: number): number => -R + x * K;
const sy = (y: number): number => -R + y * K;

function glow(x: number, y: number, r: number, color: string, alpha: number): void {
  const [cr, cg, cb] = rgb(color);
  const gr = ctx.createRadialGradient(sx(x), sy(y), 0, sx(x), sy(y), r * K);
  gr.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
  gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = gr;
  ctx.fillRect(sx(x) - r * K, sy(y) - r * K, r * K * 2, r * K * 2);
}

function outlined(text: string, x: number, y: number, color: string): void {
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawLabels(): void {
  const fs = clamp(Math.round(K * 2.7), 9, 12);
  ctx.font = `700 ${fs}px Verdana, Tahoma, 'DejaVu Sans', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  const barW = Math.round(fs * 2.6);
  for (const c of chars) {
    if (c.state === 'dead') continue;
    const x = sx(c.x);
    const top = c.down ? sy(c.y - 9) : sy(c.y - 15);
    const nameColor = c.hp > 60 ? '#00c000' : c.hp > 30 ? '#c0c000' : '#d02020';
    const barY = top + 3;
    ctx.fillStyle = '#000';
    ctx.fillRect(x - barW / 2 - 1, barY - 1, barW + 2, 4);
    ctx.fillRect(x - barW / 2 - 1, barY + 3, barW + 2, 3);
    ctx.fillStyle = nameColor;
    ctx.fillRect(x - barW / 2, barY, (barW * c.hp) / 100, 2);
    ctx.fillStyle = '#3a6cff';
    ctx.fillRect(x - barW / 2, barY + 4, (barW * c.mana) / 100, 1);
    outlined(c.name, x, top - 1, nameColor);
    if (c.speech !== null && c.speech.until > now) {
      const lines = c.speech.lines;
      lines.forEach((line, i) => outlined(line, x, top - fs - 2 - (lines.length - 1 - i) * (fs + 1), c.speech?.color ?? '#ff0'));
    }
    if (c.down) {
      ctx.fillStyle = '#ffe36a';
      for (let i = 0; i < 3; i++) {
        const a = now * 4 + (i * TAU) / 3;
        const s = Math.max(1.5, K * 0.6);
        ctx.fillRect(sx(c.x - 6) + Math.cos(a) * K * 3 - s / 2, sy(c.y - 7) + Math.sin(a) * K * 1.2 - s / 2, s, s);
      }
    }
  }
}

function drawBase(): void {
  const yT = R * 0.8;
  const yB = yT + R * 0.4;
  const wood = ctx.createLinearGradient(-R * 0.9, 0, R * 0.9, 0);
  wood.addColorStop(0, '#24140a');
  wood.addColorStop(0.32, '#6e4120');
  wood.addColorStop(0.5, '#5a3418');
  wood.addColorStop(0.78, '#3b2210');
  wood.addColorStop(1, '#1e1007');
  ctx.beginPath();
  ctx.moveTo(-R * 0.7, yT);
  ctx.lineTo(-R * 0.86, yB);
  ctx.ellipse(0, yB, R * 0.86, R * 0.11, 0, Math.PI, 0, true);
  ctx.lineTo(R * 0.7, yT);
  ctx.ellipse(0, yT, R * 0.7, R * 0.09, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  // grain
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(0, yT + i * R * 0.06, R * (0.72 + i * 0.024), R * 0.095, 0, 0.05, Math.PI - 0.05);
    ctx.stroke();
  }
  ctx.restore();
  // gold trims
  ctx.strokeStyle = '#d6a43a';
  ctx.lineWidth = Math.max(1.5, R * 0.012);
  ctx.beginPath();
  ctx.ellipse(0, yT + R * 0.05, R * 0.715, R * 0.09, 0, 0.02, Math.PI - 0.02);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, yB - R * 0.03, R * 0.85, R * 0.105, 0, 0.02, Math.PI - 0.02);
  ctx.stroke();
  // collar where the glass sits
  const gold = ctx.createLinearGradient(-R * 0.62, 0, R * 0.62, 0);
  gold.addColorStop(0, '#7a5412');
  gold.addColorStop(0.35, '#f0c45a');
  gold.addColorStop(0.6, '#c08a2a');
  gold.addColorStop(1, '#6a4610');
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.ellipse(0, yT, R * 0.66, R * 0.075, 0, 0, TAU);
  ctx.fill();
  // plaque
  const pw = R * 0.6;
  const ph = R * 0.13;
  const py = yT + R * 0.17;
  const plate = ctx.createLinearGradient(0, py, 0, py + ph);
  plate.addColorStop(0, '#f3d27a');
  plate.addColorStop(1, '#b07f26');
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.roundRect(-pw / 2, py, pw, ph, ph * 0.25);
  ctx.fill();
  ctx.strokeStyle = '#5c3d0c';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = `700 ${Math.round(ph * 0.5)}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,245,210,0.6)';
  ctx.fillText('THAIS DEPOT', 0, py + ph / 2 + 1);
  ctx.fillStyle = '#4a2c06';
  ctx.fillText('THAIS DEPOT', 0, py + ph / 2);
}

function render(): void {
  drawScene();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Shadow on the table
  const shy = CY + R * 1.3;
  const sh = ctx.createRadialGradient(CX + globe.ox * 0.4, shy, 0, CX + globe.ox * 0.4, shy, R * 1.1);
  sh.addColorStop(0, 'rgba(0,0,0,0.55)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(0, shy);
  ctx.scale(1, 0.16);
  ctx.translate(0, -shy);
  ctx.fillStyle = sh;
  ctx.fillRect(CX - R * 1.6, shy - R * 1.2, R * 3.2, R * 2.4);
  ctx.restore();

  ctx.save();
  ctx.translate(CX + globe.ox, CY + globe.oy);
  ctx.rotate(globe.ox * 0.0011);

  // Inside the glass
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.clip();
  ctx.fillStyle = '#0a1230';
  ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sceneCanvas, -R, -R, 2 * R, 2 * R);
  ctx.imageSmoothingEnabled = true;

  ctx.globalCompositeOperation = 'lighter';
  const flick = (): number => 0.3 + Math.random() * 0.06;
  glow(56, 47, 24, '#ffa040', flick());
  glow(104, 47, 24, '#ffa040', flick());
  glow(118, 117, 28, '#ffd27a', 0.32);
  glow(27, 129, 14, '#ffcf80', 0.22);
  glow(128, 14, 18, '#fff6d0', 0.12);
  for (const c of chars) {
    if (c.speech !== null && c.speech.until > now && c.speech.color === '#f8a838') glow(c.x, c.y - 7, 12, c.gem, 0.35);
  }
  for (const s of sparks) {
    const a = clamp(s.life / s.max, 0, 1);
    const [r, g, b] = rgb(s.color);
    ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
    const z = Math.max(1.5, K * 0.8);
    ctx.fillRect(sx(s.x) - z / 2, sy(s.y) - z / 2, z, z);
  }
  ctx.globalCompositeOperation = 'source-over';

  for (const m of motes) {
    const x = m.u * R;
    const y = m.v * R;
    const r = m.r * R;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.85)');
    gr.addColorStop(0.5, 'rgba(240,246,255,0.45)');
    gr.addColorStop(1, 'rgba(240,246,255,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  drawLabels();

  // Liquid tint and the darker edge of the glass
  const vg = ctx.createRadialGradient(-R * 0.15, -R * 0.2, R * 0.2, 0, 0, R);
  vg.addColorStop(0, 'rgba(150,190,255,0)');
  vg.addColorStop(0.72, 'rgba(40,60,110,0.08)');
  vg.addColorStop(0.93, 'rgba(10,18,40,0.38)');
  vg.addColorStop(1, 'rgba(6,10,24,0.7)');
  ctx.fillStyle = vg;
  ctx.fillRect(-R, -R, 2 * R, 2 * R);

  // Reflections on the glass
  const hl = ctx.createRadialGradient(-R * 0.42, -R * 0.48, 0, -R * 0.42, -R * 0.48, R * 0.6);
  hl.addColorStop(0, 'rgba(255,255,255,0.22)');
  hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = R * 0.045;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.9, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = R * 0.018;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.9, Math.PI * 1.47, Math.PI * 1.56);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,140,0.16)';
  ctx.lineWidth = R * 0.03;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.93, Math.PI * 0.05, Math.PI * 0.36);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-R * 0.36, -R * 0.66, R * 0.07, R * 0.035, -0.6, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(210,228,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.stroke();

  drawBase();
  ctx.restore();
}

// ---------------------------------------------------------------- looking at things

function lookAt(x: number, y: number): string {
  for (const c of chars) {
    if (c.state === 'dead') continue;
    const hit = c.down ? Math.abs(x - c.x) <= 7 && y >= c.y - 9 && y <= c.y + 2 : Math.abs(x - c.x) <= 5 && y >= c.y - 15 && y <= c.y + 1;
    if (hit) {
      const he = c.she ? 'She' : 'He';
      let s = `You see ${c.name} (Level ${c.lvl}). ${he} is ${article(c.voc)} ${c.voc}.`;
      if (c.down) s += ` ${he} looks dizzy.`;
      else if (c.state === 'walking') s += ` ${he} is walking back to the depot.`;
      else s += ` ${he} has made ${c.runes} runes today.`;
      return s;
    }
  }
  for (const p of packs) if (Math.abs(x - p.x) <= 3 && y >= p.y - 6 && y <= p.y + 1) return `You see a backpack (Vol:20). It belongs to ${p.owner.name}.`;
  for (const b of bodies) {
    if (Math.abs(x - b.x) <= 8 && Math.abs(y - (b.y - 4)) <= 5) {
      return `You see a dead human. You recognize ${b.who.name}. ${b.who.she ? 'She' : 'He'} was killed by a snow globe.`;
    }
  }
  for (let k = 0; k < 6; k++) if (Math.abs(x - (20 + 24 * k)) <= 6 && y >= 51 && y <= 63) return 'You see a locker. A depot chest is inside.';
  for (let k = 1; k < 6; k++) if (Math.abs(x - (8 + 24 * k)) <= 2 && y >= 59 && y <= 79) return 'You see a counter. Traders lean on it for hours.';
  for (const tx of [56, 104]) if (Math.abs(x - tx) <= 3 && y >= 44 && y <= 55) return 'You see a wall torch.';
  if (Math.abs(x - 118) <= 3 && y >= 113 && y <= 137) return 'You see a street lamp.';
  for (const [tx, ty, h] of [
    [142, 140, 16],
    [100, 146, 14],
    [60, 142, 13],
  ] as const) {
    if (Math.abs(x - tx) <= 5 && y <= ty + 1 && y >= ty - h - 2) return 'You see a fir tree. It is covered in snow.';
  }
  if (x >= 2 && x <= 52 && y >= 110 && y <= 140) return 'You see the temple. Fallen adventurers wake up here.';
  if ((x - 128) ** 2 + (y - 14) ** 2 <= 49) return 'You see the moon.';
  if (y < 44) {
    if (x >= 8 && x <= 72 && y >= 3) return 'You see the castle of Thais.';
    if (x >= 78 && y >= 24) return 'You see the snowy rooftops of Thais.';
    return 'You see the night sky. It is snowing.';
  }
  if (y < 52 || x < 8 || x > 151) return 'You see a stone wall.';
  if (y >= 106 && y < 110) return x >= 72 && x < 88 ? 'You see the depot door.' : 'You see a stone wall.';
  const snowy = flakes.some((p) => p.settled && Math.abs(p.gx - x) < 1.5 && Math.abs(p.gy - y) < 1.5);
  if (y >= 110) return snowy ? 'You see snow on a cobblestone street.' : 'You see a cobblestone street.';
  const onCarpet = (y >= 82 && y < 91 && x >= 12 && x < 148) || (x >= 75 && x < 85 && y >= 88);
  const what = onCarpet ? 'a red carpet' : 'a wooden floor';
  return snowy ? `You see snow on ${what}.` : `You see ${what}.`;
}

function lookAtScreen(px: number, py: number): void {
  const a = -globe.ox * 0.0011;
  const dx = px - (CX + globe.ox);
  const dy = py - (CY + globe.oy);
  const lx = dx * Math.cos(a) - dy * Math.sin(a);
  const ly = dx * Math.sin(a) + dy * Math.cos(a);
  let text: string | null = null;
  if (ly > R * 0.74 && ly < R * 1.32 && Math.abs(lx) < R * 0.88) {
    text = 'You see a snow globe base of polished wood. It is engraved: "Thais Depot".';
  } else if (lx * lx + ly * ly < R * R) {
    text = lookAt((lx + R) / K, (ly + R) / K);
  }
  if (text !== null) {
    log(text, 'look');
    flash(lookEl, text, 3.5);
  }
}

// ---------------------------------------------------------------- input

function shakeOnce(strength = 1): void {
  sound.start();
  const a = rr(0, TAU);
  globe.vx += Math.cos(a) * R * 2.4 * strength;
  globe.vy += Math.sin(a) * R * 1.6 * strength;
}

let downAt = 0;
let downX = 0;
let downY = 0;
let moved = 0;
canvas.addEventListener('pointerdown', (e) => {
  sound.start();
  const dx = e.clientX - (CX + globe.ox);
  const dy = e.clientY - (CY + globe.oy);
  const onGlobe = dx * dx + dy * dy < (R * 1.08) ** 2 || (dy > R * 0.7 && dy < R * 1.35 && Math.abs(dx) < R * 0.9);
  if (!onGlobe) return;
  globe.dragging = true;
  globe.grabX = e.clientX - globe.ox;
  globe.grabY = e.clientY - globe.oy;
  globe.tx = globe.ox;
  globe.ty = globe.oy;
  downAt = performance.now();
  downX = e.clientX;
  downY = e.clientY;
  moved = 0;
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('dragging');
});
canvas.addEventListener('pointermove', (e) => {
  if (!globe.dragging) return;
  globe.tx = e.clientX - globe.grabX;
  globe.ty = e.clientY - globe.grabY;
  moved = Math.max(moved, Math.hypot(e.clientX - downX, e.clientY - downY));
});
const release = (e: PointerEvent): void => {
  if (!globe.dragging) return;
  globe.dragging = false;
  canvas.classList.remove('dragging');
  globe.vx = globe.mvx;
  globe.vy = globe.mvy;
  if (moved < 6 && performance.now() - downAt < 600) lookAtScreen(e.clientX, e.clientY);
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.key === 's' || e.key === 'S') {
    e.preventDefault();
    shakeOnce(e.shiftKey ? 2.6 : 1.6);
  }
});
shakeBtn.addEventListener('click', () => shakeOnce(1.8));
soundBtn.addEventListener('click', () => {
  sound.start();
  soundBtn.textContent = sound.toggle() ? 'Sound: on' : 'Sound: off';
});

// Phone shaking
let gravX = 0;
let gravY = 0;
function onMotion(e: DeviceMotionEvent): void {
  let ax: number;
  let ay: number;
  const a = e.acceleration;
  if (a !== null && a.x !== null && a.y !== null) {
    ax = a.x;
    ay = a.y;
  } else {
    const g = e.accelerationIncludingGravity;
    if (g === null || g.x === null || g.y === null) return;
    gravX += (g.x - gravX) * 0.1;
    gravY += (g.y - gravY) * 0.1;
    ax = g.x - gravX;
    ay = g.y - gravY;
  }
  const m = Math.hypot(ax, ay);
  if (m < 1.2) return;
  sound.start();
  globe.vx += ax * R * 0.06;
  globe.vy -= ay * R * 0.06;
  deviceLevel = Math.max(deviceLevel, m * 7);
}
type MotionPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };
const motionApi = (window as unknown as { DeviceMotionEvent?: MotionPermission }).DeviceMotionEvent;
if (motionApi !== undefined && typeof motionApi.requestPermission === 'function') {
  motionBtn.hidden = false;
  motionBtn.addEventListener('click', () => {
    void motionApi.requestPermission?.().then((r) => {
      if (r === 'granted') {
        window.addEventListener('devicemotion', onMotion);
        motionBtn.hidden = true;
        log('Phone shaking is on. Shake away!', 'info');
      }
    });
  });
} else if ('DeviceMotionEvent' in window) {
  window.addEventListener('devicemotion', onMotion);
}

// ---------------------------------------------------------------- layout and loop

function layout(): void {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const consoleEl = document.getElementById('console');
  const consoleH = poster || consoleEl === null ? 0 : consoleEl.offsetHeight;
  const skills = document.getElementById('skills');
  const narrow = W < 700;
  const top = narrow && skills !== null ? skills.offsetTop + skills.offsetHeight + 34 : 30;
  const avail = H - consoleH - top - 8;
  const maxR = Math.max(60, Math.min(W * (narrow ? 0.46 : 0.4), avail / 2.45));
  // Whole or half device pixels per scene pixel keep the pixel art crisp
  const steps = Math.max(1, Math.floor(((2 * maxR * dpr) / SW) * 2) / 2);
  R = (steps * SW) / (2 * dpr);
  K = (2 * R) / SW;
  CX = W / 2;
  CY = top + (avail - 2.35 * R) / 2 + R;
}
window.addEventListener('resize', layout);
layout();

log('Your last visit to Thais was many winters ago. Snow is falling over the depot.', 'info');
log('Drag the globe (or press Space, or shake your phone) to shake it. Click anything to look at it.', 'info');
runesEl.textContent = String(runesMade);

let last = performance.now();
function frame(t: number): void {
  const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
  last = t;
  now += dt;
  updateGlobe(dt);
  updateSnow(dt);
  updateChars(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
