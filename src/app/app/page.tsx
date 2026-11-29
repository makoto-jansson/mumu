"use client";

// アプリホーム画面
// - 今日のルーティン（上部）
// - 灯台の光の走査線（青×白・2026-11）
// - 4つのモードカード（全て有効）
// - 下部にBASEへのリンク

import { motion } from "framer-motion";
import Link from "next/link";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Group, PixelIcon, Win, appStyles as a } from "@/components/app/ui/parts";
import { PixelInner, pixelClass } from "@/components/brew/PixelPill";
import TodayRoutine from "@/components/app/TodayRoutine";

// ─── モードアイコン（ドット絵・12×12マス）──────────────────
// 2026-11-30 青×白化にあわせて、線のアイコンをドット絵に描き直した。1マス2px

// Focus：同心円の的（集中・深さ）
const ART_FOCUS = [
  "....####....",
  "..##....##..",
  ".#..####..#.",
  ".#.#....#.#.",
  "#.#..##..#.#",
  "#.#.####.#.#",
  "#.#.####.#.#",
  "#.#..##..#.#",
  ".#.#....#.#.",
  ".#..####..#.",
  "..##....##..",
  "....####....",
];
// Relax：ゆるい2本の波（流れ・ほどける）
const ART_RELAX = [
  "............",
  "............",
  ".##......##.",
  "#..#....#..#",
  "....#..#....",
  ".....##.....",
  "............",
  ".##......##.",
  "#..#....#..#",
  "....#..#....",
  ".....##.....",
  "............",
];
// Spark：四方に光るきらめき＋右下の小さなきらめき（ひらめき）
const ART_SPARK = [
  ".....#......",
  ".....#......",
  "....###.....",
  "....###.....",
  "..#######...",
  "###########.",
  "..#######...",
  "....###.....",
  "....###.....",
  ".....#...#..",
  ".....#..###.",
  ".........#..",
];
// Reclaim：内側へ巻きこむ四角い渦（感性の回帰）
const ART_RECLAIM = [
  "############",
  "...........#",
  ".#########.#",
  ".#.......#.#",
  ".#.#####.#.#",
  ".#.#...#.#.#",
  ".#.#.#.#.#.#",
  ".#.#.###.#.#",
  ".#.#.....#.#",
  ".#.#######.#",
  ".#.........#",
  ".###########",
];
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

const IconFocus = () => <PixelIcon art={ART_FOCUS} />;
const IconRelax = () => <PixelIcon art={ART_RELAX} />;
const IconSpark = () => <PixelIcon art={ART_SPARK} />;
const IconReclaim = () => <PixelIcon art={ART_RECLAIM} />;
const IconSound = () => <PixelIcon art={ART_SOUND} cell={1.5} />;

// ─── モードカードの定義 ───────────────────────────────
const modes = [
  {
    href: "/app/focus",
    icon: <IconFocus />,
    name: "Focus",
    nameJa: "集中する",
    description: "深く集中する時間をつくる",
    available: true,
    hasSound: true,
  },
  {
    href: "/app/relax",
    icon: <IconRelax />,
    name: "Relax",
    nameJa: "リラックスする",
    description: "呼吸を整え、脳のゴミを排出する時間",
    available: true,
    hasSound: true,
  },
  {
    href: "/app/spark",
    icon: <IconSpark />,
    name: "Spark",
    nameJa: "アイデアを爆発させる",
    description: "思考をかき混ぜてクリエイティブを生む",
    available: true,
    hasSound: false,
  },
  {
    href: "/app/reclaim",
    icon: <IconReclaim />,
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
                <Link href={mode.href} className={`${a.card} flex flex-col gap-1.5 px-4 py-3`}>
                  {/* 番号・音・アイコン */}
                  <span className="flex items-center gap-3">
                    <span className={`${a.num} text-[12px]`}>{String(index + 1).padStart(2, "0")}</span>
                    {mode.hasSound && (
                      <span className="inline-flex items-center gap-1" aria-label="音が出ます">
                        <IconSound />
                        <span className={`${a.num} text-[10px]`}>SOUND</span>
                      </span>
                    )}
                    <span className="ml-auto">{mode.icon}</span>
                  </span>
                  <span className="flex items-baseline gap-2 flex-wrap">
                    <span className={a.modeName}>{mode.name}</span>
                    <span className={a.h2} style={{ fontSize: 14 }}>{mode.nameJa}</span>
                  </span>
                  <span className="text-[12px] leading-relaxed">{mode.description}</span>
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
