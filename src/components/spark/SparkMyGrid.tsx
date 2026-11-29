"use client";

// Spark My Grid — 自分のテーマでオズボーン9マスを埋めるステップ

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import StepBar, { SPARK_STEPS } from "@/components/focus/StepBar";
import { AppHead, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";
import type { KeptTheme, OsborneCategory } from "./SparkShuffle";
import { playClick } from "@/lib/playSound";

const CATEGORIES: OsborneCategory[] = [
  "adapt", "apply", "modify",
  "magnify", "minify", "substitute",
  "rearrange", "reverse", "combine",
];

const CATEGORY_LABEL: Record<OsborneCategory, string> = {
  adapt:      "転用",
  apply:      "応用",
  modify:     "変更",
  magnify:    "拡大",
  minify:     "縮小",
  substitute: "代用",
  rearrange:  "再配置",
  reverse:    "逆転",
  combine:    "結合",
};

const CATEGORY_QUESTION: Record<OsborneCategory, string> = {
  adapt:      "他に使い道は？",
  apply:      "似たものはある？",
  modify:     "変えてみたら？",
  magnify:    "大きくしたら？",
  minify:     "小さくしたら？",
  substitute: "他のもので置き換えたら？",
  rearrange:  "並べ替えたら？",
  reverse:    "逆にしたら？",
  combine:    "組み合わせたら？",
};

export type MyGridResult = {
  theme: string;
  cells: Partial<Record<OsborneCategory, string>>;
};

type Props = {
  kept: KeptTheme[];
  onDone: (result: MyGridResult) => void;
};

export default function SparkMyGrid({ kept, onDone }: Props) {
  const [theme, setTheme] = useState("");
  const [cells, setCells] = useState<Partial<Record<OsborneCategory, string>>>({});
  const [focusedCell, setFocusedCell] = useState<OsborneCategory | null>(null);
  const [showKept, setShowKept] = useState(true);
  const inputRefs = useRef<Partial<Record<OsborneCategory, HTMLInputElement>>>({});

  const handleCellChange = (cat: OsborneCategory, value: string) => {
    setCells((prev) => ({ ...prev, [cat]: value }));
  };

  const handleSkip = () => {
    onDone({ theme: "", cells: {} });
  };

  const handleDone = () => {
    onDone({ theme, cells });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={SPARK_STEPS} current="mygrid" />

        <div className={`${a.stack} pt-6`}>
          <AppHead tag="MY GRID" label="Spark" title="Your 9." h1="あなたのテーマで考えよう" />

          {/* キープしたアイデア（参照用チップ）*/}
          {kept.length > 0 && showKept && (
            <section className={a.stackS}>
              <div className="flex items-center justify-between">
                <span className={a.miniLabel}>KEPT THEMES</span>
                <button className={a.textLink} style={{ fontSize: 11 }} onClick={() => { playClick(); setShowKept(false); }}>
                  非表示
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {kept.slice(0, 8).map((item, i) => (
                  <span key={i} className={a.note} style={{ padding: "2px 8px", fontSize: 12, borderWidth: 2 }}>
                    {item.themeLabel}
                  </span>
                ))}
                {kept.length > 8 && <span className={`${a.num} self-center text-[11px]`}>+{kept.length - 8}</span>}
              </div>
            </section>
          )}

          {/* テーマ入力 */}
          <Group no="01" title="テーマ">
            <input
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="例：新しい珈琲の売り方"
              className={a.field}
            />
          </Group>

          {/* 9マスグリッド */}
          <Group no="02" title="9つの視点で埋める">
            {!theme && <p className={a.small}>テーマを書くと、マスに書きこめます。</p>}
            <div className={a.grid9} style={{ opacity: theme ? 1 : 0.4 }}>
              {CATEGORIES.map((cat) => {
                const isFocused = focusedCell === cat;
                const hasValue = !!(cells[cat]?.trim());
                return (
                  <div key={cat} className={`${a.cell} ${hasValue && !isFocused ? a.cellOn : ""}`} style={{ alignItems: "stretch", justifyContent: "flex-start", textAlign: "left", minHeight: 88 }}>
                    <span className={a.cellTap}>{CATEGORY_LABEL[cat]}</span>
                    {isFocused ? (
                      <input
                        ref={(el) => { if (el) inputRefs.current[cat] = el; }}
                        autoFocus
                        value={cells[cat] ?? ""}
                        onChange={(e) => handleCellChange(cat, e.target.value)}
                        onBlur={() => setFocusedCell(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setFocusedCell(null);
                        }}
                        disabled={!theme}
                        className={a.cellInput}
                        placeholder={CATEGORY_QUESTION[cat]}
                      />
                    ) : (
                      <button
                        onClick={() => { if (theme) { playClick(); setFocusedCell(cat); } }}
                        disabled={!theme}
                        className={`${a.bare} flex-1 text-left text-[12px] leading-snug`}
                      >
                        {hasValue ? <span className="font-bold">{cells[cat]}</span> : <span>{CATEGORY_QUESTION[cat]}</span>}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </Group>

          {/* スキップ / 完了 */}
          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { playClick(); handleDone(); }}>
              完了
            </PixelButton>
            <button className={a.textLink} onClick={() => { playClick(); handleSkip(); }}>
              スキップ
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
