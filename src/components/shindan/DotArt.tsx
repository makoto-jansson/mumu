// 結果ごとのドット絵（44×35マス）。太い点は7px角・細かい点は5px角を、9pxのマス目に置く（Figma 146:945 と同じ）。
// 1つの path にまとめて描くので、要素数は増えない。

import { artGrid, ART_COLS, ART_ROWS } from "@/lib/shindanArt";
import s from "./shindan.module.css";

const CELL = 9;

export function artPath(no: number): string {
  const g = artGrid(no);
  let d = "";
  for (let r = 0; r < ART_ROWS; r++)
    for (let c = 0; c < ART_COLS; c++) {
      const k = g[r][c];
      if (k === 2) d += `M${c * CELL + 1} ${r * CELL + 1}h7v7h-7z`;
      else if (k === 1) d += `M${c * CELL + 2} ${r * CELL + 2}h5v5h-5z`;
    }
  return d;
}

// キラキラ（インスタの表紙と同じ）: 小さな十字 → 縦に長い4本の光 → 小さな十字 → 消える、を少しずつずらして繰り返す。
// 絵にかぶらないよう、絵のまわりの余白（枠の外）に置く。マス目の単位は絵と同じ 9。
const SPARKS: [number, number][] = [
  [-3, 4],
  [46, 6],
  [47, 30],
  [-4, 27],
  [22, -4],
];
function crossPath(cx: number, cy: number, v: number, h: number) {
  const cells: [number, number][] = [[0, 0]];
  for (let k = 1; k <= v; k++) cells.push([0, k], [0, -k]);
  for (let k = 1; k <= h; k++) cells.push([k, 0], [-k, 0]);
  return cells.map(([dx, dy]) => `M${(cx + dx) * CELL + 1} ${(cy + dy) * CELL + 1}h7v7h-7z`).join("");
}

export default function DotArt({ no, className, title, sparkle }: { no: number; className?: string; title?: string; sparkle?: boolean }) {
  const pad = sparkle ? 6 * CELL : 0; // キラキラのぶんの余白
  return (
    <svg
      className={className}
      viewBox={`${-pad} ${-pad} ${ART_COLS * CELL + pad * 2} ${ART_ROWS * CELL + pad * 2}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={artPath(no)} fill="currentColor" />
      {sparkle &&
        SPARKS.map(([x, y], i) => (
          <g key={i} fill="currentColor">
            <path className={s.sparkSmall} style={{ animationDelay: `${i * 0.37}s` }} d={crossPath(x, y, 1, 1)} />
            <path className={s.sparkBig} style={{ animationDelay: `${i * 0.37}s` }} d={crossPath(x, y, 3, 2)} />
          </g>
        ))}
    </svg>
  );
}
