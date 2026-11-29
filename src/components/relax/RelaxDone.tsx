"use client";

// Relax完了画面
// 日替わりの一言 + 音楽・お菓子のペアリング提案（青×白・窓の中に表で並べる）

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getDailyPrompt } from "@/lib/getDailyPrompt";
import { getPairing } from "@/lib/getPairing";
import { useHistoryStore } from "@/store/historyStore";
import type { RelaxConfig } from "./RelaxSetup";
import StepBar, { RELAX_STEPS } from "@/components/focus/StepBar";
import { AppHead, PixelNavLink, Win, appStyles as a } from "@/components/app/ui/parts";

// Spotify ロゴ（ミニマル SVG）
function IconSpotify() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="shrink-0">
      <circle cx="8" cy="8" r="7.5" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M5 10.2 C6.8 9.4 9.2 9.3 11 10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M4.5 8.0 C6.8 7.0 9.8 6.9 11.5 7.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M4 5.8 C6.8 4.6 10.2 4.5 12 5.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </svg>
  );
}

type Props = { mood: RelaxConfig["mood"]; duration: number };

export default function RelaxDone({ mood, duration }: Props) {
  const pairing = getPairing(mood);
  const prompt  = getDailyPrompt();
  const { addSession, markCoffeeRecommendShown } = useHistoryStore();
  // 初回レンダリング時の値を固定（markCoffeeRecommendShownによる再レンダリングで消えないように）
  const [showCoffee] = useState(() => useHistoryStore.getState().shouldShowCoffeeRecommend());

  useEffect(() => {
    addSession({ type: "relax", duration, mood });
    if (showCoffee) markCoffeeRecommendShown();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={RELAX_STEPS} current="done" />

        <div className={`${a.stack} pt-6`}>
          {/* タイトル */}
          <AppHead tag="RELAX COMPLETE" label="Relax" title="Well done." h1="お疲れさまでした。" lead={prompt} />

          {/* ペアリング */}
          <Win title="PAIRING.TXT">
            <dl className={a.rows}>
              <div>
                <dt>時間</dt>
                <dd>
                  <span className={a.num}>{duration}</span> 分
                </dd>
              </div>
              <div>
                <dt>気分</dt>
                <dd>{mood}</dd>
              </div>
              <div>
                <dt>お菓子</dt>
                <dd>{pairing.snack}</dd>
              </div>
            </dl>
            <a href={pairing.music.spotifyUrl} target="_blank" rel="noopener noreferrer" className={`${a.card} flex items-center gap-3 px-4 py-3`}>
              <IconSpotify />
              <span className="flex flex-col">
                <span className={a.miniLabel}>MUSIC</span>
                <span className="text-sm font-bold">{pairing.music.title} — {pairing.music.artist}</span>
              </span>
            </a>
          </Win>

          {/* 珈琲豆レコメンド（前回表示から7日以上経過時のみ） */}
          {showCoffee && (
            <a href="https://mumucoffee.theshop.jp/" target="_blank" rel="noopener noreferrer" className={`${a.card} ${a.cardPale} flex flex-col gap-1 px-5 py-4`}>
              <span className={a.h2}>珈琲豆は足りていますか？</span>
              <span className="text-[13px] font-bold underline underline-offset-4">mumuの珈琲豆を見る</span>
            </a>
          )}

          {/* ホームへ */}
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
