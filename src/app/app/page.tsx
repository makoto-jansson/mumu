"use client";

// アプリホーム画面
// - 今日のルーティン（上部）
// - 灯台の光の走査線（青×白・2026-11）
// - 4つのモードカード（全て有効）
// - 下部にBASEへのリンク

import { motion } from "framer-motion";
import Link from "next/link";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Group, Win, appStyles as a } from "@/components/app/ui/parts";
import { PixelInner, pixelClass } from "@/components/brew/PixelPill";
import TodayRoutine from "@/components/app/TodayRoutine";

// ─── モードアイコン ───────────────────────────────────
// Focus brew: 同心楕円の干渉パターン（集中・深度）
function IconFocus() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="4.5" ry="3" transform="rotate(20 12 12)" />
      <ellipse cx="12" cy="12" rx="8.5" ry="5.5" transform="rotate(-15 12 12)" />
    </svg>
  );
}

// Slow drip: 有機的な波線（流れ・弛緩）
function IconRelax() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M2 9 C5 5.5 7 12.5 10 9 C13 5.5 15 12.5 18 9 C19.5 7.2 21 8 22 9" />
      <path d="M2 15 C5 11.5 7 18.5 10 15 C13 11.5 15 18.5 18 15 C19.5 13.2 21 14 22 15"
        opacity="0.45" />
    </svg>
  );
}

// Spark: 樹状・ニューラルな枝分かれ（ひらめき・発火）
function IconSpark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <line x1="12" y1="10.8" x2="12" y2="4" />
      <line x1="12" y1="4" x2="9" y2="1.5" />
      <line x1="12" y1="4" x2="15" y2="1.5" />
      <line x1="11.4" y1="11.3" x2="5.5" y2="16" />
      <line x1="5.5" y1="16" x2="3" y2="15" />
      <line x1="5.5" y1="16" x2="4.5" y2="19" />
      <line x1="12.6" y1="11.3" x2="18.5" y2="16" />
      <line x1="18.5" y1="16" x2="21" y2="15" />
      <line x1="18.5" y1="16" x2="19.5" y2="19" />
    </svg>
  );
}

// Reclaim: フィボナッチ螺旋（内側へ・感性の回帰）
function IconReclaim() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M12 12
        C12 10 14 8 16 10
        C18 12 16 16 12 16
        C8 16 5 12 7 8
        C9 4 15 3 19 7
        C22 10 21 17 17 20"
      />
    </svg>
  );
}

// ─── モードカードの定義 ───────────────────────────────
// 音が出るモードに表示するアイコン
function IconSound() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 4.5v3l2.5 1.5V3L1 4.5Z" />
      <path d="M6 2.5C7.5 3.5 8.5 4.7 8.5 6S7.5 8.5 6 9.5" />
      <path d="M7.5 1C9.5 2.3 11 4 11 6s-1.5 3.7-3.5 5" opacity="0.5" />
    </svg>
  );
}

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
