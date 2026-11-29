// コーヒー豆診断のルート図の「位置」の計算（描くのは components/shindan）。
// 道はドット（小さな四角）の並びで描く。cellsAlong で折れ線の上に一定の間隔で点を置く。
//   PC: 木の全体の形（上から下へ・10通りの結果が横に並ぶ）。質問中も同じ位置に、見えているところだけ描く
//   スマホ（結果の画面）: 左から右へ枝分かれ・10通りの結果を縦に並べる（カードはHTMLで右に並べる）
//   スマホ（質問中）: 今いる分かれ道から選べる数だけ扇形に枝を出す、狭い画面用の形

import { NODES, routeTo, type NodeId, type Target } from "@/lib/shindan";

export type Pt = [number, number];

// 折れ線の上に step ごとの点を置く（角の点は必ず入れる）
export function cellsAlong(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i],
      [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.round(len / step));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) out.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  }
  return out;
}

// 点線用: 点を「全体で共通のマス目」（step の倍数の位置）にそろえて置く。
// 枝どうしが重なるところ（Q1から下りる縦の線、横に分かれる線）で、点の位置がずれて
// ぐちゃぐちゃに見えないようにするため（2026-11-29）。角の点は必ず入れ、角に近すぎるマス目の点は省く。
export function dotsAlong(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [];
  const near = (a: number, b: number) => Math.abs(a - b) < step * 0.6;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i],
      [x2, y2] = pts[i + 1];
    if (i === 0) out.push([x1, y1]);
    if (y1 === y2 || x1 === x2) {
      const horiz = y1 === y2;
      const a = horiz ? x1 : y1,
        b = horiz ? x2 : y2;
      const dir = b >= a ? 1 : -1;
      const first = dir > 0 ? Math.ceil(a / step) * step : Math.floor(a / step) * step;
      for (let v = first; dir > 0 ? v <= b : v >= b; v += dir * step) {
        if (near(v, a) || near(v, b)) continue;
        out.push(horiz ? [v, y1] : [x1, v]);
      }
    } else {
      // 斜めの線は無いはずだが、念のため等間隔で
      out.push(...cellsAlong([pts[i], pts[i + 1]], step).slice(1, -1));
    }
    out.push([x2, y2]);
  }
  return out;
}

// その分かれ道（または結果）の下にある結果の番号
function leavesUnder(t: Target): number[] {
  if (typeof t === "number") return [t];
  return NODES[t].choices.flatMap((c) => leavesUnder(c.to));
}
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const depthOf = (t: Target) => (typeof t === "number" ? 3 : NODES[t].depth);

// すべての枝（親 → 子）
export type Edge = { from: NodeId; to: Target; choice: number; short: string };
export const EDGES: Edge[] = (Object.keys(NODES) as NodeId[]).flatMap((id) =>
  NODES[id].choices.map((c, i) => ({ from: id, to: c.to, choice: i, short: c.short }))
);
// 結果の番号 → 通る枝の集合（"from>to"）
export function ownEdgeKeys(no: number): Set<string> {
  const keys = new Set<string>();
  for (const step of routeTo(no)) keys.add(`${step.node}>${NODES[step.node].choices[step.choice].to}`);
  return keys;
}
export const edgeKey = (e: { from: NodeId; to: Target }) => `${e.from}>${e.to}`;

// ---------- PC（上から下へ） ----------
export const PC = {
  W: 1090,
  COL: 109,
  NS: 32, // 分かれ道の箱
  Y: [24, 124, 224] as const,
  LEAF_TOP: 312, // 結果（カード・箱）の上端
  STEP: 7,
};
export function pcPos(t: Target): Pt {
  const x = 54.5 + PC.COL * mean(leavesUnder(t).map((n) => n - 1));
  if (typeof t === "number") return [x, PC.LEAF_TOP];
  // 分かれ道の箱は点線のマス目（STEP の倍数）に乗せる。Q1から「やさしさとバランス」へ横に
  // 走る点線が「コクと苦味」の分かれ目を通り抜けるので、そこで点の間隔が乱れないように（2026-11-29）
  return [Math.round(x / PC.STEP) * PC.STEP, PC.Y[NODES[t].depth]];
}
export function pcEdge(from: NodeId, to: Target): Pt[] {
  const [px, py] = pcPos(from);
  const [cx, cy] = pcPos(to);
  const y1 = py + PC.NS / 2;
  const y2 = typeof to === "number" ? cy : cy - PC.NS / 2;
  const my = Math.round((y1 + y2) / 2);
  return [
    [px, y1],
    [px, my],
    [cx, my],
    [cx, y2],
  ];
}

// ---------- スマホ・結果の画面（左から右へ） ----------
export const SP = {
  W: 76, // 木の部分の幅（右にカードが並ぶ）
  RH: 70, // 1行（カード62＋すき間8）
  CH: 62,
  NS: 20,
  X: [10, 33, 56] as const,
  STEP: 6,
};
export const spHeight = () => SP.RH * 9 + SP.CH;
export function spPos(t: Target): Pt {
  const y = mean(leavesUnder(t).map((n) => SP.RH * (n - 1) + SP.CH / 2));
  if (typeof t === "number") return [SP.W, y];
  // PC と同じく、分かれ道の箱は点線のマス目に乗せる（Q1から下りる線が分かれ目を通り抜けるため）
  return [SP.X[depthOf(t)], Math.round(y / SP.STEP) * SP.STEP];
}
export function spEdge(from: NodeId, to: Target): Pt[] {
  const [px, py] = spPos(from);
  const [cx, cy] = spPos(to);
  const x2 = typeof to === "number" ? cx : cx - SP.NS / 2;
  const y1 = cy > py ? py + SP.NS / 2 : py - SP.NS / 2;
  return [
    [px, y1],
    [px, cy],
    [x2, cy],
  ];
}

// ---------- スマホ・質問中（扇形） ----------
export const FAN = { W: 304, NS: 26, ROW: 92, TOP: 20, STEP: 6, MIN: 22, MAX: 282 };
export type FanNode = { x: number; y: number; target: Target };
// 選んだ答え（picks）までの道の各点と、今いる分かれ道の子の位置
export function fanLayout(picks: number[]): { path: FanNode[]; kids: FanNode[]; pastKids: FanNode[][] } {
  const spread = (x: number, n: number): number[] => {
    const gap = n === 3 ? 110 : 120;
    const xs = Array.from({ length: n }, (_, i) => x + (i - (n - 1) / 2) * gap);
    // 画面の外に出るときは全体をずらす
    const shift = Math.max(0, FAN.MIN - xs[0]) - Math.max(0, xs[n - 1] - FAN.MAX);
    return xs.map((v) => v + shift);
  };
  const path: FanNode[] = [{ x: FAN.W / 2, y: FAN.TOP + FAN.NS / 2, target: "Q1" }];
  const pastKids: FanNode[][] = [];
  let cur: Target = "Q1";
  for (const p of picks) {
    if (typeof cur === "number") break;
    const here = path[path.length - 1];
    const xs = spread(here.x, NODES[cur].choices.length);
    const y = here.y + FAN.ROW;
    const kids = NODES[cur].choices.map((c, i) => ({ x: xs[i], y, target: c.to }));
    pastKids.push(kids);
    cur = NODES[cur].choices[p].to;
    path.push(kids[p]);
  }
  let kids: FanNode[] = [];
  if (typeof cur === "string") {
    const here = path[path.length - 1];
    const xs = spread(here.x, NODES[cur].choices.length);
    kids = NODES[cur].choices.map((c, i) => ({ x: xs[i], y: here.y + FAN.ROW, target: c.to }));
  }
  return { path, kids, pastKids };
}
export function fanEdge(a: FanNode, b: FanNode): Pt[] {
  const y1 = a.y + FAN.NS / 2;
  const y2 = b.y - FAN.NS / 2;
  const my = Math.round((y1 + y2) / 2);
  return [
    [a.x, y1],
    [a.x, my],
    [b.x, my],
    [b.x, y2],
  ];
}

// 点の並び → 四角の path（1つの要素にまとめて描く）
export function squaresPath(pts: Pt[], size: number): string {
  const h = size / 2;
  return pts.map(([x, y]) => `M${(x - h).toFixed(1)} ${(y - h).toFixed(1)}h${size}v${size}h-${size}z`).join("");
}
