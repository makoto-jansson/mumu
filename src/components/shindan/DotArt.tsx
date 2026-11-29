// 結果ごとのドット絵（44×35マス）。太い点は7px角・細かい点は5px角を、9pxのマス目に置く（Figma 146:945 と同じ）。
// 1つの path にまとめて描くので、要素数は増えない。

import { artGrid, ART_COLS, ART_ROWS } from "@/lib/shindanArt";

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

export default function DotArt({ no, className, title }: { no: number; className?: string; title?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${ART_COLS * CELL} ${ART_ROWS * CELL}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={artPath(no)} fill="currentColor" />
    </svg>
  );
}
