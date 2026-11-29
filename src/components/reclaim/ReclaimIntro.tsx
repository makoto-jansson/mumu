"use client";

// Reclaim 導入画面
// 灯台の光の走査線（ゆっくり）+ 珈琲あり/なし選択
// 購入提案は絶対にしない

import { motion } from "framer-motion";
import StepBar, { RECLAIM_STEPS } from "@/components/focus/StepBar";
import { playClick } from "@/lib/playSound";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, BackLink, PixelButton, appStyles as a } from "@/components/app/ui/parts";

type Props = {
  onCoffee: () => void;   // 珈琲を淹れて始める → CoffeeTime → sense
  onSkip: () => void;     // そのまま始める → 直接 sense
};

export default function ReclaimIntro({ onCoffee, onSkip }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RECLAIM_STEPS} current="intro" />
        <BackLink />

        <div className={a.stack}>
          <AppHead
            tag="RECLAIM MODE"
            label="Reclaim"
            title="Sense."
            h1="感性を、取り戻す時間。"
            lead={<>正解はありません。<br />感じたことを、そのまま受け取ってください。</>}
          />

          {/* 灯台の光（ゆっくり） */}
          <ScanlineArt pattern="beam" level={0.1} ratio={0.5} className={a.artFrame} />

          {/* ボタン */}
          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { playClick(); onCoffee(); }}>
              珈琲を淹れて始める
            </PixelButton>
            <button className={a.textLink} onClick={() => { playClick(); onSkip(); }}>
              そのまま始める
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
