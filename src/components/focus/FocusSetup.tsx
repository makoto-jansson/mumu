"use client";

// Focusモード開始前画面
// ロールピッカーで時間を選択、タスク・BGMを設定して開始

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import RollerPicker from "./RollerPicker";
import StepBar, { FOCUS_STEPS } from "./StepBar";
import { playClick, preloadClick, playZyunnbi } from "@/lib/playSound";
import { useAudioStore } from "@/store/audioStore";
import { AppHead, BackLink, Group, PixelButton, PixelIcon, appStyles as a } from "@/components/app/ui/parts";

export type FocusConfig = {
  duration: number; // 5〜60の任意の分数
  task: string;
  ambient: "波" | "焚き火" | "カフェ" | "音楽";
};

// ─────────────────────────────────────────────────
// BGMアイコン（ドット絵・1マス1.5px）。色は文字色なので、選ぶと白で出る
// ─────────────────────────────────────────────────
const ART_WAVE = [
  ".##....##...",
  "#..#..#..#..",
  "....##....##",
  "............",
  ".##....##...",
  "#..#..#..#..",
  "....##....##",
];
const ART_FIRE = [
  "....#...",
  "...##...",
  "...###..",
  "..####..",
  ".######.",
  ".###.##.",
  "####..##",
  "###...##",
  "##....##",
  ".##..##.",
  "..####..",
];
const ART_CAFE = [
  "#########...",
  "#.......###.",
  "#.......#..#",
  "#.......#..#",
  "#.......###.",
  ".#.....#....",
  "..#####.....",
];
const ART_MUSIC = [
  "....#....",
  "....#....",
  "..#.#....",
  "..#.#.#..",
  "..#.#.#..",
  "#.#.#.#.#",
  "#.#.#.#.#",
  "#.#.#.#.#",
  "#.#.#.#.#",
];
const IconWave = () => <PixelIcon art={ART_WAVE} cell={1.5} />;
const IconFire = () => <PixelIcon art={ART_FIRE} cell={1.5} />;
const IconCafe = () => <PixelIcon art={ART_CAFE} cell={1.5} />;
const IconMusic = () => <PixelIcon art={ART_MUSIC} cell={1.5} />;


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
