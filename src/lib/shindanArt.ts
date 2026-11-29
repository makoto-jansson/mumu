// コーヒー豆診断の「結果ごとのドット絵」（10通り）。
// Figma「結果のドット絵（10通り）」146:945 と同じ作り方: 図形（円・楕円・多角形・線）を組み合わせて、
// 44×35マスに落とす。マスの値は 2=太い点（四角）／1=細かい点／0=なし。世界地図と同じ粗さ（2026-11-29 決定）。
// 絵は図形の式なので、ここで計算して SVG の四角で描く（画像ファイルは持たない）。

export const ART_COLS = 44;
export const ART_ROWS = 35;
type Fn = (x: number, y: number) => number;

const max =
  (...fs: Fn[]): Fn =>
  (x, y) =>
    Math.max(...fs.map((f) => f(x, y)));

const ring =
  (cx: number, cy: number, R: number, w: number, inner = 0): Fn =>
  (x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    return d <= R ? (d > R - w ? 2 : inner) : 0;
  };

const ellipse =
  (cx: number, cy: number, rx: number, ry: number, rot: number, w: number, inner = 1): Fn =>
  (x, y) => {
    const c = Math.cos(rot),
      s = Math.sin(rot);
    const lx = (x - cx) * c + (y - cy) * s,
      ly = -(x - cx) * s + (y - cy) * c;
    if ((lx / rx) ** 2 + (ly / ry) ** 2 > 1) return 0;
    const e2 = (lx / Math.max(rx - w, 0.1)) ** 2 + (ly / Math.max(ry - w, 0.1)) ** 2;
    return e2 > 1 ? 2 : inner;
  };

const poly =
  (pts: [number, number][], w: number, inner = 1): Fn =>
  (x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i],
        [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return 0;
    let md = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x1, y1] = pts[j],
        [x2, y2] = pts[i];
      const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
      md = Math.min(md, Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)));
    }
    return md < w ? 2 : inner;
  };

const line =
  (x1: number, y1: number, x2: number, y2: number, w: number): Fn =>
  (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
    return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < w ? 2 : 0;
  };

const star = (cx: number, cy: number, R: number, r: number, n: number, rot = -Math.PI / 2): [number, number][] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / n;
    const rr = i % 2 ? r : R;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
const hex = (cx: number, cy: number, R: number): [number, number][] =>
  Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i * Math.PI) / 3) * R, cy + Math.sin((i * Math.PI) / 3) * R]);

// 01 の輪切りレモン（房の筋は角度で抜く）と花
const lemon =
  (cx: number, cy: number, R: number, segs = 9): Fn =>
  (x, y) => {
    const dx = x - cx,
      dy = y - cy,
      d = Math.hypot(dx, dy);
    if (d > R) return 0;
    if (d > R - 1.6) return 2;
    if (d > R - 2.4) return 0;
    if (d < 1.4) return 0;
    const a = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
    const seg = (Math.PI * 2) / segs;
    const off = a % seg;
    const gap = 0.55 / Math.max(d, 1);
    if (off < gap || off > seg - gap) return 0;
    return 1;
  };
const flower =
  (cx: number, cy: number, R: number, rot = -Math.PI / 2): Fn =>
  (x, y) => {
    const dx = x - cx,
      dy = y - cy;
    if (Math.hypot(dx, dy) < R * 0.28) return 1;
    for (let i = 0; i < 5; i++) {
      const a = rot + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * R * 0.55,
        py = cy + Math.sin(a) * R * 0.55;
      const ux = Math.cos(a),
        uy = Math.sin(a);
      const lx = (x - px) * ux + (y - py) * uy,
        ly = -(x - px) * uy + (y - py) * ux;
      if ((lx * lx) / (R * 0.5) ** 2 + (ly * ly) / (R * 0.3) ** 2 <= 1) return 2;
    }
    return 0;
  };
const leaf = (cx: number, cy: number, L: number, W2: number, rot: number): Fn => {
  const e = ellipse(cx, cy, L, W2, rot, 1.6, 1);
  const vein = line(cx - Math.cos(rot) * L, cy - Math.sin(rot) * L, cx + Math.cos(rot) * L, cy + Math.sin(rot) * L, 0.7);
  return (x, y) => {
    const v = e(x, y);
    if (!v) return 0;
    return vein(x, y) ? 0 : v;
  };
};
const berry =
  (cx: number, cy: number, R: number): Fn =>
  (x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > R) return 0;
    if (Math.hypot(x - (cx - R * 0.35), y - (cy - R * 0.35)) < R * 0.3) return 0;
    return d > R - 2 ? 2 : 1;
  };
const cube = (cx: number, cy: number, s: number): Fn => {
  const top: [number, number][] = [
    [cx, cy - s],
    [cx + s, cy - s / 2],
    [cx, cy],
    [cx - s, cy - s / 2],
  ];
  const l: [number, number][] = [
    [cx - s, cy - s / 2],
    [cx, cy],
    [cx, cy + s],
    [cx - s, cy + s / 2],
  ];
  const r: [number, number][] = [
    [cx, cy],
    [cx + s, cy - s / 2],
    [cx + s, cy + s / 2],
    [cx, cy + s],
  ];
  const ft = poly(top, 1.4, 0),
    fl = poly(l, 1.4, 1),
    fr = poly(r, 1.4, 2);
  return (x, y) => Math.max(ft(x, y), fl(x, y), fr(x, y));
};
const choco =
  (x0: number, y0: number, w: number, h: number, n: number, m: number): Fn =>
  (x, y) => {
    if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
    if (Math.hypot(x - (x0 + w), y - y0) < w * 0.28) return 0;
    const cw = w / n,
      ch = h / m;
    const gx = (x - x0) % cw,
      gy = (y - y0) % ch;
    if (gx < 1.3 || gy < 1.3) return 2;
    return gx > 2.8 && gx < cw - 1.5 && gy > 2.8 && gy < ch - 1.5 ? 1 : 2;
  };
const drop = (cx: number, cy: number, R: number): Fn => {
  const c = ellipse(cx, cy, R, R, 0, 2, 1);
  const tip = poly(
    [
      [cx - R * 0.72, cy - R * 0.68],
      [cx + R * 0.72, cy - R * 0.68],
      [cx, cy - R * 2.1],
    ],
    2,
    1
  );
  return (x, y) => Math.max(c(x, y), y < cy - R * 0.4 ? tip(x, y) : 0);
};
const cookie = (cx: number, cy: number, R: number): Fn => {
  const r = ring(cx, cy, R, 2.2, 1);
  const holes = [
    [-0.35, -0.3],
    [0.3, -0.35],
    [0, 0.05],
    [-0.3, 0.38],
    [0.36, 0.32],
  ].map(([a, b]) => [cx + a * R, cy + b * R]);
  return (x, y) => {
    const v = r(x, y);
    if (!v) return 0;
    for (const [hx, hy] of holes) if (Math.hypot(x - hx, y - hy) < 1.9) return 2;
    return v;
  };
};
const nut = (cx: number, cy: number, L: number, W2: number, rot: number): Fn => {
  const e = ellipse(cx, cy, L, W2, rot, 1.8, 1);
  return (x, y) => {
    const v = e(x, y);
    if (!v) return 0;
    const c = Math.cos(rot),
      s = Math.sin(rot);
    const lx = (x - cx) * c + (y - cy) * s,
      ly = -(x - cx) * s + (y - cy) * c;
    if (v === 1 && Math.abs(ly - Math.sin(lx * 0.9) * 0.8) < 0.65) return 2;
    return v;
  };
};
const honey = (): Fn => {
  const cells: Fn[] = [];
  for (const [q, r] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 0],
    [-1, 1],
    [0, 2],
  ]) {
    cells.push(poly(hex(16 + q * 10.4 + r * 5.2, 14 + r * 9, 5.6), 1.4, 1));
  }
  return max(...cells, drop(44, 33, 6));
};

// 02〜10 は 56×44 の座標で描いて、s=56/44 で 44×35 マスへ縮める
const S = 56 / 44;
const MOTIFS: [Fn, number][] = [
  [max(lemon(16, 19, 15), flower(37, 8, 8)), 1],
  [honey(), S],
  [max(berry(18, 26, 8), berry(30, 22, 8), berry(24, 36, 8), berry(38, 34, 8), leaf(40, 11, 10, 4, -0.5)), S],
  [max(berry(20, 30, 9), berry(36, 32, 9), line(20, 21, 30, 8, 0.9), line(36, 23, 30, 8, 0.9), leaf(40, 8, 9, 3.8, -0.35)), S],
  [max(leaf(22, 22, 17, 7, -0.9), leaf(38, 26, 13, 5.5, -0.25), line(10, 40, 42, 38, 0.9)), S],
  [max(choco(6, 8, 30, 30, 3, 3), poly(star(44, 32, 10, 4.2, 8), 1.4, 1)), S],
  [max(drop(18, 28, 11), nut(40, 22, 10, 6, -0.6)), S],
  [max(cube(19, 22, 11), cube(39, 30, 9)), S],
  [max(nut(16, 16, 10, 6, -0.4), nut(38, 34, 10, 6, 0.5), choco(30, 4, 20, 18, 2, 2)), S],
  [max(cookie(20, 24, 16), cube(44, 32, 8)), S],
];

export type DotGrid = number[][]; // [行][列] = 0 | 1 | 2

function render([fn, s]: [Fn, number]): DotGrid {
  const rows: DotGrid = [];
  for (let r = 0; r < ART_ROWS; r++) {
    const row: number[] = [];
    for (let c = 0; c < ART_COLS; c++) row.push(fn((c + 0.5) * s, (r + 0.5) * s));
    rows.push(row);
  }
  return rows;
}

const cache = new Map<number, DotGrid>();
// 結果の番号（1〜10）のドット絵
export function artGrid(no: number): DotGrid {
  let g = cache.get(no);
  if (!g) {
    g = render(MOTIFS[no - 1]);
    cache.set(no, g);
  }
  return g;
}
