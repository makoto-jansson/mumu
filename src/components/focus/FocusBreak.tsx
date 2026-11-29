"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useTimer } from "@/hooks/useTimer";
import { getDailyPrompt } from "@/lib/getDailyPrompt";
import StepBar, { FOCUS_STEPS } from "./StepBar";
import { AppHead, PixelButton, Win, appStyles as a } from "@/components/app/ui/parts";

const BREAK_SEC = 5 * 60;

type Props = {
  onNextSet: () => void;
  onFinish: () => void;
};

export default function FocusBreak({ onNextSet, onFinish }: Props) {
  const { formatted, start } = useTimer(BREAK_SEC);
  const prompt = getDailyPrompt();

  useEffect(() => { start(); }, [start]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className={`${a.sheet} z-[30]`}
    >
      <div className={a.sheetInner}>
        <StepBar steps={FOCUS_STEPS} current="break" />
        <div className={`${a.stack} pt-6`}>
          <AppHead tag="BREAK TIME" label="Break" title="Pause." h1="お疲れさまでした。" />

          <Win title="BREAK.APP">
            <p className={a.clock}>{formatted}</p>
            <p className={a.note}>{prompt}</p>
          </Win>

          <div className={a.actions}>
            <PixelButton size="l" selected onClick={onNextSet}>
              もう1セット集中する
            </PixelButton>
            <button className={a.textLink} onClick={onFinish}>
              今日はここまで
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
