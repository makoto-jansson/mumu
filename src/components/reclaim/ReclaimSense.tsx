"use client";

// Reclaim Step 1: 感覚を開く
// 日替わりの五感問いかけ → 任意記述 → 次へ

import { useState } from "react";
import { motion } from "framer-motion";
import StepBar, { RECLAIM_STEPS } from "@/components/focus/StepBar";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";
import { getDailySensePrompt } from "@/lib/getDailySensePrompt";
import { playClick } from "@/lib/playSound";

type Props = {
  hasCoffee: boolean;
  onDone: (response: string, promptId: string) => void;
};

export default function ReclaimSense({ hasCoffee, onDone }: Props) {
  // マウント時に1度だけ決定
  const [sense] = useState(() => getDailySensePrompt(hasCoffee));
  const [response, setResponse] = useState("");

  const handleDone = () => onDone(response.trim(), sense.selectedPrompt.id);
  const handleSkip = () => onDone("", sense.selectedPrompt.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RECLAIM_STEPS} current="sense" />

        <div className={`${a.stack} pt-6`}>
          {/* 五感ラベル + 海の走査線 */}
          <AppHead tag="OPEN YOUR SENSES" h1={sense.label} lead={sense.instruction} />
          <ScanlineArt pattern="wave" level={0.15} ratio={0.32} className={a.artFrame} />

          {/* 問い */}
          <Group no="Q" title={sense.selectedPrompt.prompt}>
            <input
              type="text"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              className={a.field}
              placeholder={sense.selectedPrompt.hint}
            />
          </Group>

          {/* ボタン */}
          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { playClick(); handleDone(); }}>
              感じました
            </PixelButton>
            <button className={a.textLink} onClick={() => { playClick(); handleSkip(); }}>
              書かずに進む
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
