"use client";

// Focusモード開始前画面
// ロールピッカーで時間を選択、タスク・BGMを設定して開始

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import RollerPicker from "./RollerPicker";
import StepBar, { FOCUS_STEPS } from "./StepBar";
import { playClick, preloadClick, playZyunnbi } from "@/lib/playSound";
import { useAudioStore } from "@/store/audioStore";
import { AppHead, BackLink, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";

export type FocusConfig = {
  duration: number; // 5〜60の任意の分数
  task: string;
  ambient: "波" | "焚き火" | "カフェ" | "音楽";
};

// ─────────────────────────────────────────────────
// BGMアイコン（Endel / TE OP-1 風ミニマルSVG）
// ─────────────────────────────────────────────────
function IconWave() {
  return (
    <svg width="22" height="13" viewBox="0 0 22 13" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M1 4 C3.5 1.5 5.5 1.5 8 4 C10.5 6.5 12.5 6.5 15 4 C17.5 1.5 19.5 1.5 21 4" />
      <path d="M1 9 C3.5 6.5 5.5 6.5 8 9 C10.5 11.5 12.5 11.5 15 9 C17.5 6.5 19.5 6.5 21 9" />
    </svg>
  );
}

function IconFire() {
  return (
    <svg width="12" height="16" viewBox="0 0 12 16" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 1 C3.5 4 2 7 2 10 C2 12.5 3.8 14.5 6 14.5 C8.2 14.5 10 12.5 10 10 C10 7 8.5 4 6 1 Z" />
    </svg>
  );
}

function IconCafe() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3 L15 3 L13 12 L4 12 Z" />
      <path d="M15 5 C19 5 19 10 15 10" />
    </svg>
  );
}

function IconMusic() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="1.5"  y1="11" x2="1.5"  y2="8" />
      <line x1="4.5"  y1="13" x2="4.5"  y2="4" />
      <line x1="7.5"  y1="12" x2="7.5"  y2="2" />
      <line x1="10.5" y1="13" x2="10.5" y2="5" />
      <line x1="13.5" y1="11" x2="13.5" y2="8" />
    </svg>
  );
}


const AMBIENTS: { value: FocusConfig["ambient"]; Icon: () => React.ReactElement }[] = [
  { value: "波",    Icon: IconWave  },
  { value: "焚き火", Icon: IconFire  },
  { value: "カフェ", Icon: IconCafe  },
  { value: "音楽",  Icon: IconMusic },
];


// ─────────────────────────────────────────────────
// FocusSetup
// ─────────────────────────────────────────────────
type Props = {
  onStart: (config: FocusConfig) => void;
  onSkip: (config: FocusConfig) => void;
};

export default function FocusSetup({ onStart, onSkip }: Props) {
  const [duration, setDuration] = useState(25);
  const [task, setTask] = useState("");
  const [ambient, setAmbient] = useState<FocusConfig["ambient"]>("波");
  // zyunnbi キャンセル関数（画面遷移時に即停止するために使用）
  const cancelZyunnbiRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    preloadClick();
    // BGM再生中（セッションから戻ってきた場合）は準備音楽をスキップ
    const { audio: storeAudio } = useAudioStore.getState();
    if (storeAudio && !storeAudio.paused) return;

    const cancel = playZyunnbi();
    cancelZyunnbiRef.current = cancel;
    return () => {
      cancel();
      cancelZyunnbiRef.current = null;
    };
  }, []);

  const config: FocusConfig = { duration, task, ambient };

  const cancelZyunnbi = () => cancelZyunnbiRef.current?.();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={a.page}
    >
      <StepBar steps={FOCUS_STEPS} current="setup" />

      <BackLink onClick={cancelZyunnbi} />

      <div className={a.stack}>
        <AppHead
          tag="FOCUS MODE"
          label="Focus"
          title="Deep work."
          h1={<>珈琲を淹れてから<br />始めましょう。</>}
          lead="カフェインが集中力の立ち上がりを助けてくれます。"
        />

        {/* ロールピッカー（時間選択） */}
        <Group no="01" title="何分集中する？">
          <RollerPicker value={duration} onChange={setDuration} label="" />
        </Group>

        {/* タスクメモ */}
        <Group no="02" title="やること（任意）">
          <input
            type="text"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="企画書の下書き..."
            className={a.field}
          />
        </Group>

        {/* BGM選択 */}
        <Group no="03" title="BGM">
          <div className={a.chips}>
            {AMBIENTS.map(({ value, Icon }) => (
              <PixelButton
                key={value}
                selected={ambient === value}
                aria-pressed={ambient === value}
                onClick={() => { playClick(); setAmbient(value); }}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon />
                  {value}
                </span>
              </PixelButton>
            ))}
          </div>
        </Group>

        {/* ボタン */}
        <div className={a.actions}>
          <PixelButton size="l" selected onClick={() => { cancelZyunnbi(); playClick(); onStart(config); }}>
            準備できました
          </PixelButton>
          <button className={a.textLink} onClick={() => { cancelZyunnbi(); playClick(); onSkip(config); }}>
            珈琲なしで始める
          </button>
        </div>
      </div>
    </motion.div>
  );
}
