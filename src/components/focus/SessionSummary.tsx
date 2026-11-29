"use client";

// セッション終了画面
// - 合計セット数・時間
// - ふりかえりメモ（任意）
// - 2セット以上で珈琲補充の提案

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import StepBar, { FOCUS_STEPS } from "./StepBar";
import { AppHead, Group, PixelNavLink, Win, appStyles as a } from "@/components/app/ui/parts";
import { useHistoryStore } from "@/store/historyStore";

type Props = {
  sets: number;
  totalMinutes: number;
  task: string;
};

function getEndMessage(minutes: number): string {
  if (minutes <= 15) return "よく集中できていましたよ。小さな波も、積み重なれば遠くまで届きます。";
  if (minutes <= 45) return "波が穏やかでした。いい航海でしたね。";
  return "長い航海でした。霧が晴れて、遠くまで見渡せます。";
}

export default function SessionSummary({ sets, totalMinutes, task }: Props) {
  const [reflection, setReflection] = useState("");
  const endMessage = getEndMessage(totalMinutes);
  const { addSession, markCoffeeRecommendShown } = useHistoryStore();
  // 初回レンダリング時の値を固定（markCoffeeRecommendShownによる再レンダリングで消えないように）
  const [showCoffee] = useState(() => useHistoryStore.getState().shouldShowCoffeeRecommend());

  useEffect(() => {
    addSession({ type: "focus", duration: totalMinutes, task, sets });
    if (showCoffee) markCoffeeRecommendShown();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={`${a.sheet} z-[30]`}
    >
      <div className={a.sheetInner}>
        <StepBar steps={FOCUS_STEPS} current="summary" />
        <div className={`${a.stack} pt-6`}>
          {/* タイトル */}
          <AppHead tag="FOCUS COMPLETE" label="Focus" title="Good job." h1="今日の集中" lead={endMessage} />

          {/* サマリー */}
          <Win title="LOG.TXT">
            <dl className={a.rows}>
              <div>
                <dt>セッション</dt>
                <dd>
                  <span className={`${a.num} ${a.fs26}`}>{sets}</span> セット
                </dd>
              </div>
              <div>
                <dt>合計時間</dt>
                <dd>
                  <span className={`${a.num} ${a.fs26}`}>{totalMinutes}</span> 分
                </dd>
              </div>
              {task && (
                <div>
                  <dt>やったこと</dt>
                  <dd className="max-w-[60%]">{task}</dd>
                </div>
              )}
            </dl>
          </Win>

          {/* ふりかえりメモ */}
          <Group no="01" title="ふりかえり（任意）">
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="今日の集中で気づいたことを..."
              rows={3}
              className={a.field}
            />
          </Group>

          {/* 珈琲補充の提案（前回表示から7日以上経過時のみ） */}
          {showCoffee && (
            <a href="https://mumucoffee.theshop.jp/" target="_blank" rel="noopener noreferrer" className={`${a.card} ${a.cardPale} flex flex-col gap-1 px-5 py-4`}>
              <span className={a.h2}>珈琲豆は足りていますか？</span>
              <span className="text-[13px] font-bold underline underline-offset-4">mumuの珈琲豆を見る</span>
            </a>
          )}

          {/* ホームに戻る */}
          <div className={a.actions}>
            <PixelNavLink href="/app" size="l" selected>
              ホームに戻る
            </PixelNavLink>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
