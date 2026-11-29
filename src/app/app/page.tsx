"use client";

// アプリホーム画面
// - 今日のルーティン（上部）
// - 灯台の光の走査線（青×白・2026-11）
// - 4つのモードカード（全て有効）
// - 下部にBASEへのリンク

import { motion } from "framer-motion";
import Link from "next/link";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Group, PixelIcon, ScanIcon, Win, appStyles as a } from "@/components/app/ui/parts";
import { PixelInner, pixelClass } from "@/components/brew/PixelPill";
import TodayRoutine from "@/components/app/TodayRoutine";

// ─── モードの絵（走査線）─────────────────────────────
// 2026-11-30：カードの右上の隅に置く、小さな走査線の絵。上と右の外へ少しはみ出す。
// ミニマルに：形は少なく、線は細い（1〜2px）。べた塗りは芯の1点だけ。ずれ（グリッチ）は2行だけ、ちょっと
// 濃さの目安：0.4＝1px の線、0.6＝2px の線、1＝すき間なしのべた
const LINE1 = 0.4;
const LINE2 = 0.6;

// Focus：一点に灯る、小さな火（ろうそくの炎）。しずく形のなかに小さな白い芯、下に短い芯糸
// しずく形：下は丸く、上へすっと細くとがる。cx,cy＝丸の中心、r＝丸の半径、top＝とがった先の高さ
const drop = (X: number, Y: number, r: number, top: number) => {
  if (X * X + Y * Y < r * r) return true;
  if (Y > 0 || Y < top) return false;
  const k = (Y - top) / -top; // 先端0 → 丸の中心1
  return Math.abs(X) < r * Math.pow(k, 0.9);
};
const toneFocus = (u: number, v: number, ar: number) => {
  const X = (u - 0.7) * ar;
  const Y = v - 0.52;
  // 内側の白い芯（炎の明るいところ）
  if (drop(X, Y - 0.09, 0.09, -0.2)) return 0;
  if (drop(X, Y, 0.2, -0.48)) return 1;
  // ふち（細い線で、ほんのりゆらぐ光）
  if (drop(X, Y, 0.27, -0.56)) return LINE1;
  // 芯糸
  if (Math.abs(X) < 0.025 && Y > 0.2 && Y < 0.36) return 1;
  return 0;
};
// Relax：隅に寄せた横線のかたまりを、白い流線が1本ゆるやかに横切る
const toneRelax = (u: number, v: number, ar: number) => {
  if ((1 - u) * ar * 0.7 + v > 0.95) return 0;
  const c = 0.5 + 0.3 * v + 0.05 * Math.sin(v * 7);
  const d = Math.abs(u - c);
  if (d < 0.05) return 0;
  if (d < 0.08) return LINE1;
  return v < 0.2 ? 1 : LINE2;
};
// Spark：隅の一点から、長さの違う細い光の線が5本
const toneSpark = (u: number, v: number, ar: number) => {
  const x = (0.97 - u) * ar;
  const y = v - 0.06;
  if (x < -0.02 || y < -0.02) return 0;
  if (Math.hypot(x, y) < 0.1) return 1;
  const d = Math.hypot(x, y);
  const ang = Math.atan2(y, x) / (Math.PI / 2); // 0（左）〜1（下）
  const LEN = [0.75, 1.05, 0.55, 0.9, 0.6];
  for (let i = 0; i < 5; i++) {
    const a = (i + 0.5) / 5;
    if (Math.abs(ang - a) < 0.05 && d > 0.17 && d < LEN[i]) return d < LEN[i] * 0.55 ? LINE2 : LINE1;
  }
  return 0;
};
// Reclaim：三日月と、小さな星がひとつ（夜の静けさに、感性が戻ってくる）
const toneReclaim = (u: number, v: number, ar: number) => {
  const X = (u - 0.7) * ar;
  const Y = v - 0.44;
  const d = Math.hypot(X, Y);
  const cut = Math.hypot(X + 0.15, Y + 0.1);
  if (d < 0.34 && cut > 0.3) return d > 0.29 ? LINE2 : 1;
  // 星（左下に小さな十字）
  const sx = (u - 0.2) * ar;
  const sy = v - 0.72;
  if ((Math.abs(sx) < 0.035 && Math.abs(sy) < 0.11) || (Math.abs(sy) < 0.04 && Math.abs(sx) < 0.1)) return 1;
  return 0;
};

// ずれは、それぞれ2行だけ、3px
const ART: Record<string, { tone: (u: number, v: number, ar: number) => number; shifts: Record<number, number> }> = {
  Focus: { tone: toneFocus, shifts: { 7: -3, 8: -3 } },
  Relax: { tone: toneRelax, shifts: { 11: 3, 12: 3 } },
  Spark: { tone: toneSpark, shifts: { 5: -3, 6: -3 } },
  Reclaim: { tone: toneReclaim, shifts: { 9: 3, 10: 3 } },
};
const ART_W = 90;
const ART_H = 66;

// 音が出るモードの印：スピーカーと音の線（12×8マス・1マス1.5px）
const ART_SOUND = [
  "....#.......",
  "...##..#....",
  "#####...#...",
  "#####.#..#..",
  "#####.#..#..",
  "#####...#...",
  "...##..#....",
  "....#.......",
];

const IconSound = () => <PixelIcon art={ART_SOUND} cell={1.5} />;

// ─── モードカードの定義 ───────────────────────────────
const modes = [
  {
    href: "/app/focus",
    name: "Focus",
    nameJa: "集中する",
    description: "深く集中する時間をつくる",
    available: true,
    hasSound: true,
  },
  {
    href: "/app/relax",
    name: "Relax",
    nameJa: "リラックスする",
    description: "呼吸を整え、脳のゴミを排出する時間",
    available: true,
    hasSound: true,
  },
  {
    href: "/app/spark",
    name: "Spark",
    nameJa: "アイデアを爆発させる",
    description: "思考をかき混ぜてクリエイティブを生む",
    available: true,
    hasSound: false,
  },
  {
    href: "/app/reclaim",
    name: "Reclaim",
    nameJa: "感性を取り戻す",
    description: "感性のメンテナンスをする",
    available: true,
    hasSound: false,
  },
];

export default function AppHome() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={a.page}
    >
      <div className={a.stack}>
        {/* 今日のルーティン */}
        <TodayRoutine />

        {/* 頭 + 灯台の光の走査線 */}
        <AppHead tag="MUMU APP" label="App" title="Feel again." h1="感性を、取り戻す。" lead="つくる人の、集中とひらめきのアプリ" />

        <Win title="LIGHTHOUSE.SCN">
          <ScanlineArt pattern="beam" level={0.25} ratio={0.6} label="灯台の光がまわる、走査線の絵" />
        </Win>

        {/* すべてのモード */}
        <Group no="00" title="すべてのモード">
          <ul className={`flex flex-col gap-4 ${a.shadowRoom}`}>
            {modes.map((mode, index) => (
              <li key={mode.name}>
                <Link
                  href={mode.href}
                  className={`${a.card} flex flex-col gap-1.5 px-4 py-3`}
                  style={{ position: "relative", overflow: "hidden" }}
                >
                  {/* モードの絵：カードの右上の隅に置き、上と右の外へはみ出させる */}
                  <ScanIcon
                    tone={ART[mode.name].tone}
                    shifts={ART[mode.name].shifts}
                    width={ART_W}
                    height={ART_H}
                    style={{ position: "absolute", right: -2, top: -1, pointerEvents: "none" }}
                  />
                  {/* 番号・音・名前は、右上の絵に重ならない幅に収める */}
                  <span className="flex items-center gap-3" style={{ position: "relative", maxWidth: `calc(100% - ${ART_W - 8}px)` }}>
                    <span className={`${a.num} text-[12px]`}>{String(index + 1).padStart(2, "0")}</span>
                    {mode.hasSound && (
                      <span className="inline-flex items-center gap-1" aria-label="音が出ます">
                        <IconSound />
                        <span className={`${a.num} text-[10px]`}>SOUND</span>
                      </span>
                    )}
                  </span>
                  <span className="flex flex-col gap-1" style={{ position: "relative", maxWidth: `calc(100% - ${ART_W - 8}px)` }}>
                    <span className={a.modeName}>{mode.name}</span>
                    <span className={a.h2} style={{ fontSize: 14 }}>{mode.nameJa}</span>
                  </span>
                  {/* 説明は絵の下なので、横いっぱいに使う */}
                  <span className="text-[12px] leading-relaxed" style={{ position: "relative" }}>{mode.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Group>

        {/* BASEへのリンク + HPに戻る */}
        <div className={a.actions}>
          <a href="https://mumucoffee.theshop.jp/" target="_blank" rel="noopener noreferrer" className={pixelClass("l", true)}>
            <PixelInner size="l" selected>
              mumuの珈琲豆はこちら
            </PixelInner>
          </a>
          <Link href="/" className={a.textLink}>
            HPに戻る
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
