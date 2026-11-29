// ドットの世界地図（WORLD.MAP の中身）。
// 地図のもとは Natural Earth の陸地（ne_110m_land・パブリックドメイン）を、1マス=経緯度3度・120×37マスにしたもの
// （作り方は docs/shindan.md 9.）。合いそうな国のマスだけ大きな四角で塗って点滅させる。
// 日本でなじみのある「日本が真ん中」の地図にしている（左端は西経26度＝大西洋。アメリカ大陸は右側）。
// 国の範囲は経緯度のおおよその四角（細かな国境までは追わない。位置はおおよそ、と地図の下に書く）。

import world from "@/data/shindanWorld.json";
import type { CountryKey } from "@/lib/shindan";
import s from "./shindan.module.css";

const CELL = 9;
const { cols, rows, lonLeft, latTop, deg, grid } = world as {
  cols: number;
  rows: number;
  lonLeft: number;
  latTop: number;
  deg: number;
  grid: string[];
};
const W = cols * CELL;
const H = rows * CELL;

// [西, 東, 北, 南]（度）
const BOX: Record<CountryKey, [number, number, number, number]> = {
  ethiopia: [33, 48, 15, 3],
  kenya: [34, 42, 5, -5],
  tanzania: [29, 41, -1, -12],
  costarica: [-86, -82, 11, 8],
  guatemala: [-92, -88, 18, 13],
  colombia: [-79, -67, 12, -4],
  brazil: [-62, -35, 0, -25],
  indonesia: [95, 120, 6, -9],
  png: [141, 155, -1, -11],
};
// 経度を地図の左端からの値にそろえる（西経のアメリカ大陸は +360 して右側へ）
const norm = (lon: number) => (lon < lonLeft ? lon + 360 : lon);
const lonOf = (c: number) => lonLeft + (c + 0.5) * deg;
const latOf = (r: number) => latTop - (r + 0.5) * deg;
const colOf = (lon: number) => Math.floor((norm(lon) - lonLeft) / deg);
const rowOf = (lat: number) => Math.floor((latTop - lat) / deg);

function highlightCells(keys: CountryKey[]): Set<string> {
  const out = new Set<string>();
  for (const k of keys) {
    const [w0, e0, n, so] = BOX[k];
    const w = norm(w0),
      e = norm(e0);
    let any = false;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const lon = lonOf(c),
          lat = latOf(r);
        if (lon >= w && lon <= e && lat <= n && lat >= so && grid[r][c] === "#") {
          out.add(`${r},${c}`);
          any = true;
        }
      }
    // 小さい国で陸のマスが1つも無いときは、真ん中の1マスを塗る
    if (!any) out.add(`${rowOf((n + so) / 2)},${colOf((w0 + e0) / 2)}`);
  }
  return out;
}

export default function WorldMap({ countries, label }: { countries: CountryKey[]; label: string }) {
  const hot = highlightCells(countries);
  let land = "";
  let lit = "";
  let maxX = 0,
    minX = W,
    maxY = 0,
    sumY = 0,
    n = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (hot.has(`${r},${c}`)) {
        lit += `M${c * CELL} ${r * CELL}h${CELL - 1}v${CELL - 1}h-${CELL - 1}z`;
        maxX = Math.max(maxX, (c + 1) * CELL);
        minX = Math.min(minX, c * CELL);
        maxY = Math.max(maxY, (r + 1) * CELL);
        sumY += r * CELL + CELL / 2;
        n++;
      } else if (grid[r][c] === "#") land += `M${c * CELL + 2} ${r * CELL + 2}h5v5h-5z`;
    }
  const belt = (lat: number) => (latTop - lat) / deg * CELL;
  const labelY = n ? sumY / n : H / 2;
  // 名前は塗ったマスの右に。入りきらないときは左（アメリカ大陸なら太平洋の上）、それも無理なら下に置く
  const labelW = label.length * 18 + 30;
  const side = maxX + 12 + labelW <= W ? "right" : minX - 12 - labelW >= 0 ? "left" : "below";
  const pos =
    side === "right"
      ? { x: maxX + 12, y: labelY + 6, anchor: "start" as const, text: `← ${label}` }
      : side === "left"
        ? { x: minX - 12, y: labelY + 6, anchor: "end" as const, text: `${label} →` }
        : { x: Math.min(Math.max((minX + maxX) / 2, labelW / 2), W - labelW / 2), y: maxY + 28, anchor: "middle" as const, text: `↑ ${label}` };
  return (
    <svg className={s.map} viewBox={`0 -4 ${W + 2} ${H + 8}`} role="img" aria-label={`世界地図。合いそうな地域: ${label}`} xmlns="http://www.w3.org/2000/svg">
      <path d={land} fill="currentColor" opacity="0.9" />
      {[25, -25].map((lat) => (
        <g key={lat} className={s.belt}>
          <line x1="0" x2={W} y1={belt(lat)} y2={belt(lat)} stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
          <text x="4" y={belt(lat) - 6} fontSize="14">
            {lat > 0 ? "N25°" : "S25°"}
          </text>
        </g>
      ))}
      <path d={lit} fill="currentColor" className={s.mapHot} />
      <text x={pos.x} y={pos.y} textAnchor={pos.anchor} fontSize="18" fontWeight="700" className={s.mapLabel}>
        {pos.text}
      </text>
    </svg>
  );
}
