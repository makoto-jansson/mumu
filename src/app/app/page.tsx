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
// 2026-11-30 作り直し：小さなアイコンではなく、アニメと同じ感性の絵を、カードの右側いっぱいに置く。
// 横の線、濃さ＝線の太さ、行ごとのずれ（グリッチ）。形は真ん中に置かず、カードの外へはみ出させる
const sm = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// Focus：右下の外にある中心から広がる同心円の的。中心に近いほど線が太い
const toneFocus = (u: number, v: number, ar: number) => {
  const d = Math.hypot((u - 0.85) * ar, v - 0.85);
  if (d < 0.14) return 1;
  const ring = (d * 4.2) % 1 < 0.45 ? 1 : 0;
  return ring * (1 - 0.6 * sm(0.15, 1.3, d));
};
// Relax：呼吸の絵の縮図。青いかたまりに白い流線、下へいくほど細い線へ。右上は白くえぐれる
const toneRelax = (u: number, v: number) => {
  if (u > 1.02 - 0.3 * Math.exp(-((v - 0.18) ** 2) / 0.02)) return 0;
  let t = 1 - 0.55 * sm(0.3, 1, v);
  for (const [c0, k, w] of [
    [0.12, 0.35, 0.05],
    [0.42, 0.3, 0.035],
    [0.62, 0.25, 0.06],
  ]) {
    const c = c0 + k * Math.pow(v, 0.8) - 0.07 * Math.exp(-v * 8);
    const d = Math.abs(u - c);
    const wd = w * (0.6 + v);
    if (d < wd) t = 0;
    else if (d < wd + 0.03) t = Math.min(t, 0.3);
  }
  return t;
};
// Spark：左下の一点から、右上へ扇のように光の線がほとばしる。線ごとに長さが違い、根元は太く先は細い
const toneSpark = (u: number, v: number, ar: number) => {
  const x = (u - 0.06) * ar;
  const y = 0.95 - v;
  if (x < 0 || y < -0.02) return 0;
  const d = Math.hypot(x, y);
  const ang = Math.atan2(y, x); // 0（右）〜π/2（上）
  const N = 11;
  const k = Math.floor((ang / (Math.PI / 2)) * N);
  const f = (ang / (Math.PI / 2)) * N - k;
  const h = Math.sin(k * 91.7) * 43758.5453;
  const len = 0.45 + 1.05 * (h - Math.floor(h));
  if (f > 0.42 || d > len) return 0;
  return 1 - 0.75 * sm(0.05, len, d);
};
// Reclaim：右下の角から、内側へ寄せてくる弧の層（感性が戻ってくる）。角に近いほど太い
const toneReclaim = (u: number, v: number, ar: number) => {
  const d = Math.hypot((u - 1.05) * ar, v - 1.05);
  return (d * 3.6) % 1 < 0.5 ? 1 - 0.65 * sm(0.1, 1.6, d) : 0;
};

const ART: Record<string, { tone: (u: number, v: number, ar: number) => number; shifts: Record<number, number> }> = {
  Focus: { tone: toneFocus, shifts: { 8: -9, 9: -9, 10: -9, 24: 6 } },
  Relax: { tone: toneRelax, shifts: { 17: 9, 18: 9, 19: 9, 20: -4 } },
  Spark: { tone: toneSpark, shifts: { 5: 6, 6: 6, 22: -6 } },
  Reclaim: { tone: toneReclaim, shifts: { 4: 9, 14: -6, 15: -6 } },
};
const ART_W = 136;
const ART_H = 120;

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
                  style={{ position: "relative", overflow: "hidden", minHeight: ART_H }}
                >
                  {/* モードの絵：カードの右側いっぱいに置き、右と下の外へはみ出させる */}
                  <ScanIcon
                    tone={ART[mode.name].tone}
                    shifts={ART[mode.name].shifts}
                    fray={14}
                    width={ART_W}
                    height={ART_H}
                    style={{ position: "absolute", right: -6, top: 0, pointerEvents: "none" }}
                  />
                  {/* 番号・音（絵に重ならないよう、左の6割に収める） */}
                  <span className="flex items-center gap-3" style={{ position: "relative", maxWidth: "62%" }}>
                    <span className={`${a.num} text-[12px]`}>{String(index + 1).padStart(2, "0")}</span>
                    {mode.hasSound && (
                      <span className="inline-flex items-center gap-1" aria-label="音が出ます">
                        <IconSound />
                        <span className={`${a.num} text-[10px]`}>SOUND</span>
                      </span>
                    )}
                  </span>
                  <span className="flex flex-col gap-1" style={{ position: "relative", maxWidth: "62%" }}>
                    <span className={a.modeName}>{mode.name}</span>
                    <span className={a.h2} style={{ fontSize: 14 }}>{mode.nameJa}</span>
                    <span className="text-[12px] leading-relaxed">{mode.description}</span>
                  </span>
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
