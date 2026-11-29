"use client";

// Relaxモード開始前画面
// 気分・時間を選んでスタート

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import StepBar, { RELAX_STEPS } from "@/components/focus/StepBar";
import RollerPicker from "@/components/focus/RollerPicker";
import { playClick, preloadClick, playZyunnbi } from "@/lib/playSound";
import { useAudioStore } from "@/store/audioStore";
import { AppHead, BackLink, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";

export type RelaxConfig = {
  mood:     "疲れた" | "もやもや" | "ぼんやりしたい";
  duration: number;
};

const MOODS: RelaxConfig["mood"][] = ["疲れた", "もやもや", "ぼんやりしたい"];
// 3・5分 + 10分以降は5分刻みで60分まで
const RELAX_OPTIONS = [3, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];

type Props = {
  onStart: (config: RelaxConfig) => void;
  onSkip:  (config: RelaxConfig) => void;
};

export default function RelaxSetup({ onStart, onSkip }: Props) {
  const [mood,     setMood]     = useState<RelaxConfig["mood"]>("ぼんやりしたい");
  const [duration, setDuration] = useState(5);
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

  const cancelZyunnbi = () => cancelZyunnbiRef.current?.();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={a.page}
    >
      <StepBar steps={RELAX_STEPS} current="setup" />

      <BackLink onClick={cancelZyunnbi} />

      <div className={a.stack}>
        <AppHead
          tag="RELAX MODE"
          label="Relax"
          title="Breathe."
          h1={<>珈琲を淹れて、<br />ゆっくり始めましょう。</>}
          lead="呼吸に合わせて、静かに整えていきます。"
        />

        {/* 気分選択 */}
        <Group no="01" title="今の気分">
          <div className={a.chips}>
            {MOODS.map((m) => (
              <PixelButton
                key={m}
                selected={mood === m}
                aria-pressed={mood === m}
                onClick={() => { playClick(); setMood(m); }}
              >
                {m}
              </PixelButton>
            ))}
          </div>
        </Group>

        {/* 時間選択（ロール式） */}
        <Group no="02" title="何分リラックスする？">
          <RollerPicker value={duration} onChange={setDuration} options={RELAX_OPTIONS} label="" />
        </Group>

        {/* ボタン */}
        <div className={a.actions}>
          <PixelButton
            size="l"
            selected
            onClick={() => { cancelZyunnbi(); playClick(); onStart({ mood, duration }); }}
          >
            準備できました
          </PixelButton>
          <button
            className={a.textLink}
            onClick={() => { cancelZyunnbi(); playClick(); onSkip({ mood, duration }); }}
          >
            珈琲なしで始める
          </button>
        </div>
      </div>
    </motion.div>
  );
}
