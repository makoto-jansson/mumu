"use client";

// 再生中ミニプレイヤーバー
// - 音楽が再生中かつセッションページ以外にいるとき、BottomNavの上に表示
// - タップするとセッションページに戻る
// - □ボタンで再生停止
// 青×白：青い帯にドットのイコライザー

import { usePathname, useRouter } from "next/navigation";
import { useAudioStore } from "@/store/audioStore";
import { GlyphStop } from "@/components/app/ui/parts";
import a from "@/components/app/ui/app.module.css";

export default function NowPlayingBar() {
  const pathname    = usePathname();
  const router      = useRouter();
  const { audio, meta, stopAndClear } = useAudioStore();

  // 再生中でなければ表示しない
  if (!audio || !meta) return null;

  // セッションページ自身にいるときは表示しない
  const onSessionPage = pathname === meta.route;
  if (onSessionPage) return null;

  const handleTap = () => {
    router.push(meta.route);
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopAndClear();
  };

  return (
    <div className={a.playing}>
      <div
        onClick={handleTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && handleTap()}
        className={a.playingBar}
      >
        {/* 再生中インジケーター（3本のドットのバー） */}
        <span className={a.eq} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        {/* ラベル */}
        <span className={a.playingLabel}>{meta.label}</span>

        {/* 戻るテキスト */}
        <span className={a.playingBack}>BACK</span>

        {/* 停止ボタン */}
        <button onClick={handleStop} className={a.playingStop} aria-label="停止">
          <GlyphStop />
        </button>
      </div>
    </div>
  );
}
