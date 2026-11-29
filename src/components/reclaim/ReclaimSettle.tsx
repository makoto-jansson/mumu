"use client";

// Reclaim Step 3: 沈殿
// 感じたことが、走査線の層になって下から静かに積もる30秒体験（青×白・2026-11）

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StepBar, { RECLAIM_STEPS } from "@/components/focus/StepBar";
import type { FeelResult } from "./ReclaimFeel";
import { playClick } from "@/lib/playSound";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { AppHead, Blocks, PixelButton, appStyles as a } from "@/components/app/ui/parts";

// ─ タイミング ────────────────────────────────────────
const INTRO_S   = 4;
const ANIMATE_S = 30;
const TOTAL_S   = INTRO_S + ANIMATE_S;

function fmt(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// ─ コンポーネント ────────────────────────────────────
type Props = { feelResults: FeelResult[]; onDone: () => void };

export default function ReclaimSettle({ feelResults, onDone }: Props) {
  const [introVisible, setIntroVisible] = useState(true);
  const [countdown, setCountdown]       = useState(ANIMATE_S);
  const [exiting, setExiting]           = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIntroVisible(false), INTRO_S * 1000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (introVisible) return;
    const iv = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { clearInterval(iv); return 0; } return c - 1; });
    }, 1000);
    return () => clearInterval(iv);
  }, [introVisible]);

  useEffect(() => {
    const t = setTimeout(() => { setExiting(true); setTimeout(onDone, 1000); }, TOTAL_S * 1000);
    return () => clearTimeout(t);
  }, [onDone]);

  const handleSkip = useCallback(() => {
    setExiting(true);
    setTimeout(onDone, 800);
  }, [onDone]);

  // 積もった量（0〜1）
  const progress = introVisible ? 0 : 1 - countdown / ANIMATE_S;

  return (
    <motion.div
      className={`${a.sheet} z-[100]`}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 1 }}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RECLAIM_STEPS} current="settle" />

        <AnimatePresence mode="wait">
          {introVisible ? (
            // ── 導入テキスト ──
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="flex-1 flex items-center justify-center pb-24"
            >
              <AppHead
                tag="CLOSE YOUR EYES"
                h1={<>目を閉じてください。</>}
                lead={<>感じたことが、静かに沈んでいくのを<br />待ちましょう。</>}
              />
            </motion.div>
          ) : (
            // ── 沈殿 ──
            <motion.div
              key="settle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className={`${a.stack} pt-6`}
            >
              <p className={a.miniLabel}>SETTLING {feelResults.length} FEELINGS</p>
              <ScanlineArt pattern="sediment" level={progress} ratio={1.05} className={a.artFrame} />
              <div className="flex items-center justify-between">
                <p className={`${a.num} ${a.fs34} ${a.lh1}`}>{fmt(countdown)}</p>
                <PixelButton size="s" onClick={() => { playClick(); handleSkip(); }}>
                  スキップ
                </PixelButton>
              </div>
              <Blocks value={progress} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
