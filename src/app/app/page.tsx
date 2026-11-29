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
// 2026-11-30：アニメと同じ感性の走査線の絵を、カードの右上の隅に置く。上と右の外へはみ出し、
// 隅ほど濃い線、文字の側（左下）へいくほど細い線になって溶けていく。行ごとのずれ（グリッチ）つき
const sm = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
// 右上の隅からの距離で、だんだん薄くする（0〜1）
const corner = (u: number, v: number, ar: number) => 1 - sm(0.35, 1.05, Math.hypot((1 - u) * ar * 0.75, v));

// Focus：隅の近くに中心がある同心円の的。中心は塗りつぶし
const toneFocus = (u: number, v: number, ar: number) => {
  const d = Math.hypot((u - 0.74) * ar, v - 0.36);
  if (d < 0.12) return 1;
  return ((d * 5) % 1 < 0.45 ? 1 : 0) * corner(u, v, ar);
};
// Relax：呼吸の絵の縮図。青いかたまりに白い流線が斜めに流れる
const toneRelax = (u: number, v: number, ar: number) => {
  let t = 1;
  for (const [c0, k, w] of [
    [0.2, 0.3, 0.05],
    [0.5, 0.25, 0.035],
    [0.75, 0.2, 0.06],
  ]) {
    const c = c0 + k * Math.pow(v, 0.8) - 0.07 * Math.exp(-v * 8);
    const d = Math.abs(u - c);
    const wd = w * (0.6 + v);
    if (d < wd) t = 0;
    else if (d < wd + 0.03) t = Math.min(t, 0.3);
  }
  return t * corner(u, v, ar);
};
// Spark：右上の隅の一点から、左下へ扇のように光の線がほとばしる。線ごとに長さが違う
const toneSpark = (u: number, v: number, ar: number) => {
  const x = (0.98 - u) * ar;
  const y = v - 0.02;
  if (x < 0 || y < 0) return 0;
  const d = Math.hypot(x, y);
  const ang = Math.atan2(y, x); // 0（左）〜π/2（下）
  const N = 10;
  const k = Math.floor((ang / (Math.PI / 2)) * N);
  const f = (ang / (Math.PI / 2)) * N - k;
  const h = Math.sin(k * 91.7) * 43758.5453;
  const len = 0.35 + 0.9 * (h - Math.floor(h));
  if (f > 0.45 || d > len) return 0;
  return 1 - 0.8 * sm(0.05, len, d);
};
// Reclaim：右上の角の外から、内側へ寄せてくる弧の層
const toneReclaim = (u: number, v: number, ar: number) => {
  const d = Math.hypot((u - 1.04) * ar, v + 0.04);
  return ((d * 4.4) % 1 < 0.5 ? 1 : 0) * corner(u, v, ar);
};

const ART: Record<string, { tone: (u: number, v: number, ar: number) => number; shifts: Record<number, number> }> = {
  Focus: { tone: toneFocus, shifts: { 6: -6, 7: -6, 18: 4 } },
  Relax: { tone: toneRelax, shifts: { 12: 6, 13: 6, 14: -3 } },
  Spark: { tone: toneSpark, shifts: { 4: -5, 5: -5, 17: 3 } },
  Reclaim: { tone: toneReclaim, shifts: { 3: 6, 10: -4, 11: -4 } },
};
const ART_W = 108;
const ART_H = 78;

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
                    fray={10}
                    width={ART_W}
                    height={ART_H}
                    style={{ position: "absolute", right: -4, top: -2, pointerEvents: "none" }}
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
