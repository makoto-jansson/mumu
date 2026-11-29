"use client";

// Reclaim 完了画面
// 感性スナップショット（ドットのマス） + あなたの言葉（senseResponseのみ）
// + ひとこと入力（任意）
// 珈琲補充提案は絶対に出さない

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useHistoryStore } from "@/store/historyStore";
import ReclaimSnapshot from "./ReclaimSnapshot";
import type { FeelResult } from "./ReclaimFeel";
import nameData from "@/data/reclaimNamePrompts.json";
import { playClick } from "@/lib/playSound";
import StepBar, { RECLAIM_STEPS } from "@/components/focus/StepBar";
import { AppHead, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";

type Props = {
  senseResponse: string;
  feelResults: FeelResult[];
  onRestart: () => void;
};

export default function ReclaimDone({
  senseResponse,
  feelResults,
  onRestart,
}: Props) {
  const { addSession } = useHistoryStore();
  const [doneResponse, setDoneResponse] = useState("");

  useEffect(() => {
    addSession({ type: "reclaim", duration: 0 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // close.messages からランダム1つ
  const closeMessage = useMemo(() => {
    const messages = nameData.close.messages as string[];
    return messages[Math.floor(Math.random() * messages.length)];
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RECLAIM_STEPS} current="done" />

        <div className={`${a.stack} pt-6`}>
          <AppHead tag="RECLAIM COMPLETE" label="Reclaim" title="Settled." h1="今日のスナップショット" lead={closeMessage} />

          {/* 感性スナップショット */}
          <ReclaimSnapshot feelResults={feelResults} />

          {/* あなたの言葉（senseResponseのみ） */}
          {senseResponse && (
            <Group no="01" title="あなたの言葉">
              <p className={a.note}>「{senseResponse}」</p>
            </Group>
          )}

          {/* ひとこと入力（任意） */}
          <Group no={senseResponse ? "02" : "01"} title="今日の感性に、ひとこと">
            <input
              type="text"
              value={doneResponse}
              onChange={(e) => setDoneResponse(e.target.value)}
              className={a.field}
              placeholder="任意"
            />
          </Group>

          {/* ボタン */}
          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { playClick(); onRestart(); }}>
              もう一度 Reclaim
            </PixelButton>
            <Link href="/app" className={a.textLink}>
              ホームに戻る
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
