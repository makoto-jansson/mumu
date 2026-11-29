"use client";

// Reclaim Step 2: 対比カード
// 左=A、右=B。タップで即選択。スワイプも可（引いた側が淡い青に色づく）。

import { useState, useCallback } from "react";
import { motion, useMotionValue, useTransform, animate, AnimatePresence } from "framer-motion";
import StepBar, { RECLAIM_STEPS } from "@/components/focus/StepBar";
import { Blocks, appStyles as a } from "@/components/app/ui/parts";
import { selectSessionCards, type ReclaimCard } from "@/lib/selectSessionCards";
import { playClick } from "@/lib/playSound";

export type FeelResult = {
  cardId: string;
  layer: string;
  axis: string;
  choice: "a" | "b";
};

const LAYER_LABEL: Record<string, string> = {
  sensory:  "感覚",
  scene:    "情景",
  tempo:    "時間感覚",
  relation: "関係性",
  abstract: "抽象",
  values:   "価値観",
};

const SWIPE_THRESHOLD = 80;

type CardProps = {
  card: ReclaimCard;
  index: number;
  total: number;
  onChoose: (choice: "a" | "b") => void;
};

function SwipeCard({ card, index, total, onChoose }: CardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-6, 6]);
  // ドラッグした側が淡い青に色づく
  const aBg = useTransform(x, [-SWIPE_THRESHOLD, -20], ["#eef0ff", "#ffffff"]);
  const bBg = useTransform(x, [20, SWIPE_THRESHOLD], ["#ffffff", "#eef0ff"]);

  const handleDragEnd = useCallback(
    (_: unknown, info: { offset: { x: number } }) => {
      if (info.offset.x < -SWIPE_THRESHOLD) {
        animate(x, -500, { duration: 0.2 }).then(() => onChoose("a"));
      } else if (info.offset.x > SWIPE_THRESHOLD) {
        animate(x, 500, { duration: 0.2 }).then(() => onChoose("b"));
      } else {
        animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
      }
    },
    [x, onChoose]
  );

  return (
    <div className={a.stackS}>
      {/* 進捗 + レイヤー */}
      <div className="flex items-center justify-between">
        <span className={`${a.num} text-[12px]`}>
          CARD {index + 1}/{total}
        </span>
        <span className={a.code} style={{ fontFamily: "var(--f-body)", fontSize: 11, fontWeight: 700, height: 22, padding: "0 8px" }}>
          {LAYER_LABEL[card.layer]}
        </span>
      </div>
      <Blocks value={index / total} count={total} />

      {/* ガイド文 */}
      <h2 className={`${a.h2} ${a.center} mt-4`}>どちらが今の気分？</h2>
      <p className={`${a.small} ${a.center}`}>タップして選ぶ（左右にスワイプでも）</p>

      {/* 左右分割カード */}
      <motion.div
        style={{ x, rotate }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.5}
        onDragEnd={handleDragEnd}
        className={`grid grid-cols-2 gap-4 ${a.shadowRoom} mt-2 cursor-grab active:cursor-grabbing select-none touch-none`}
      >
        {(["a", "b"] as const).map((k) => (
          <motion.button
            key={k}
            onClick={() => { playClick(); onChoose(k); }}
            style={{ backgroundColor: k === "a" ? aBg : bBg, minHeight: 200 }}
            className={`${a.card} flex flex-col justify-between items-center gap-4 px-3 py-4 text-center`}
            whileTap={{ x: 6, y: 4, boxShadow: "0 0 0 #0404fe" }}
          >
            <span className={a.modeName}>{k.toUpperCase()}</span>
            <span className={a.h2} style={{ fontSize: 16 }}>{k === "a" ? card.a : card.b}</span>
            <span className={`${a.num} text-[11px]`}>{k === "a" ? "< LEFT" : "RIGHT >"}</span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

type Props = {
  onDone: (results: FeelResult[]) => void;
};

export default function ReclaimFeel({ onDone }: Props) {
  const [cards] = useState<ReclaimCard[]>(selectSessionCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<FeelResult[]>([]);

  const handleChoose = useCallback(
    (choice: "a" | "b") => {
      const card = cards[currentIndex];
      const newResults: FeelResult[] = [
        ...results,
        { cardId: card.id, layer: card.layer, axis: card.axis, choice },
      ];
      setResults(newResults);

      if (currentIndex + 1 >= cards.length) {
        onDone(newResults);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    },
    [cards, currentIndex, results, onDone]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RECLAIM_STEPS} current="feel" />

        <div className="pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
            >
              <SwipeCard
                card={cards[currentIndex]}
                index={currentIndex}
                total={cards.length}
                onChoose={handleChoose}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
