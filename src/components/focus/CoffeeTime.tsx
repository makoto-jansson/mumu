"use client";

// 珈琲タイム画面（3分）
// しずくの走査線の絵を見ながら珈琲を淹れる時間

import { useEffect } from "react";
import React from "react";
import { motion } from "framer-motion";
import { useTimer } from "@/hooks/useTimer";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Blocks, PixelButton, Win, appStyles as a } from "@/components/app/ui/parts";
import StepBar, { FOCUS_STEPS, type StepDef } from "./StepBar";

const COFFEE_SEC = 3 * 60; // 3分

type Props = {
  onComplete: () => void;
  onSkip: () => void;
  steps?: StepDef[];
  stepKey?: string; // StepBar の current key（デフォルト "coffee"）
  subtitle?: React.ReactNode; // 説明文（省略時はFocus用デフォルト）
};

export default function CoffeeTime({ onComplete, onSkip, steps = FOCUS_STEPS, stepKey = "coffee", subtitle }: Props) {
  const { isFinished, start, timeLeft, formatted } = useTimer(COFFEE_SEC);

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (isFinished) onComplete();
  }, [isFinished, onComplete]);

  // drip音の再生（ループ）
  useEffect(() => {
    const audio = new Audio("/sounds/181715__keweldog__drip-coffee.wav");
    audio.loop   = true;
    audio.volume = 0.4;
    const promise = audio.play().catch(() => {});
    return () => { promise.then(() => audio.pause()).catch(() => {}); };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className={`${a.sheet} z-50`}
    >
      <div className={a.sheetInner}>
        <StepBar steps={steps} current={stepKey} />

        <div className={`${a.stack} pt-6`}>
          <AppHead tag="COFFEE TIME" label="Coffee" title="Drip." h1="まずは珈琲を淹れましょう" lead={subtitle ?? <>一滴一滴、ていねいに。<br />それが集中の準備になります。</>} />

          {/* しずくが落ちて、下にたまっていく（3分でいっぱいになる） */}
          <Win title="DRIP.APP">
            <ScanlineArt pattern="drip" level={1 - timeLeft / COFFEE_SEC} ratio={0.62} />
            <div className="flex items-center justify-between gap-4">
              <p className={`${a.num} ${a.fs40} ${a.lh1}`}>{formatted}</p>
              <p className={a.small}>のこり時間</p>
            </div>
            <Blocks value={1 - timeLeft / COFFEE_SEC} />
          </Win>

          {/* スキップ */}
          <div className={a.actions}>
            <PixelButton size="l" onClick={onSkip}>
              スキップ
            </PixelButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
