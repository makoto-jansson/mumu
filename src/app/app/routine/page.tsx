"use client";

// ルーティン設定ページ (/app/routine)
// 月〜日の7列タイムライン
// タップで追加モーダル、長押しで削除

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRoutineStore, type TimeSlot, type ModeType, type RoutineEntry } from "@/store/routineStore";
import { AppHead, Group, PixelButton, Win, appStyles as a } from "@/components/app/ui/parts";

// ─── 定数 ────────────────────────────────────────────
const DAYS = [
  { label: "月", value: 1 },
  { label: "火", value: 2 },
  { label: "水", value: 3 },
  { label: "木", value: 4 },
  { label: "金", value: 5 },
  { label: "土", value: 6 },
  { label: "日", value: 0 },
];

const SLOTS: TimeSlot[] = ["朝", "昼", "夜"];

// 色の代わりに2文字の略号で見分ける（青×白の3色ルール）
const MODES: { value: ModeType; label: string; labelEn: string; code: string }[] = [
  { value: "focus",   label: "集中",     labelEn: "Focus",   code: "FO" },
  { value: "relax",   label: "リラックス", labelEn: "Relax",   code: "RE" },
  { value: "spark",   label: "アイデア",  labelEn: "Spark",   code: "SP" },
  { value: "reclaim", label: "感性",     labelEn: "Reclaim", code: "RC" },
];

const MODE_MAP = Object.fromEntries(MODES.map((m) => [m.value, m]));

// 今日の曜日（0=日〜6=土）
const todayDay = new Date().getDay();

// ─── 追加モーダル ────────────────────────────────────
type AddModalProps = {
  day: number;
  onAdd: (slot: TimeSlot, mode: ModeType) => void;
  onClose: () => void;
};

function AddModal({ day, onAdd, onClose }: AddModalProps) {
  const [slot, setSlot] = useState<TimeSlot>("朝");
  const [mode, setMode] = useState<ModeType>("focus");
  const dayLabel = DAYS.find((d) => d.value === day)?.label ?? "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={a.overlay}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 32 }}
        className={a.sheetPanel}
        role="dialog"
        aria-label={`${dayLabel}曜日にルーティンを追加`}
        onClick={(e) => e.stopPropagation()}
      >
        <Win title={`ADD.${["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][day]}`}>
          <h2 className={a.h2}>{dayLabel}曜日にルーティンを追加</h2>

          {/* 時間帯 */}
          <Group no="01" title="時間帯">
            <div className={a.chips}>
              {SLOTS.map((s) => (
                <PixelButton key={s} size="s" selected={slot === s} aria-pressed={slot === s} onClick={() => setSlot(s)}>
                  {s}
                </PixelButton>
              ))}
            </div>
          </Group>

          {/* モード */}
          <Group no="02" title="モード">
            <div className={a.chips}>
              {MODES.map((m) => (
                <PixelButton key={m.value} size="s" selected={mode === m.value} aria-pressed={mode === m.value} onClick={() => setMode(m.value)}>
                  {m.labelEn}・{m.label}
                </PixelButton>
              ))}
            </div>
          </Group>

          {/* 追加ボタン */}
          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { onAdd(slot, mode); onClose(); }}>
              追加する
            </PixelButton>
            <button className={a.textLink} onClick={onClose}>
              やめる
            </button>
          </div>
        </Win>
      </motion.div>
    </motion.div>
  );
}

// ─── エントリーチップ ─────────────────────────────────
function EntryChip({ entry, onLongPress }: { entry: RoutineEntry; onLongPress: () => void }) {
  const m = MODE_MAP[entry.mode];
  // 長押しの判定用タイマー（描画のたびに作り直さないよう ref に持つ）
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePressStart = () => {
    pressTimer.current = setTimeout(onLongPress, 600);
  };
  const handlePressEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  return (
    <div
      className="flex flex-col items-center gap-1 py-1.5 select-none cursor-pointer"
      style={{ border: "2px solid var(--mumu-blue)" }}
      title={`${entry.slot}・${m.labelEn}（長押しで削除）`}
      onMouseDown={handlePressStart}
      onMouseUp={handlePressEnd}
      onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart}
      onTouchEnd={handlePressEnd}
    >
      <span className={`text-[10px] font-bold ${a.lh1}`}>{entry.slot}</span>
      <span className={`${a.num} text-[9px] ${a.lh1}`}>{m.code}</span>
    </div>
  );
}

// ─── メインページ ─────────────────────────────────────
export default function RoutinePage() {
  const { entries, addEntry, removeEntry } = useRoutineStore();
  const [addingDay, setAddingDay] = useState<number | null>(null);

  const handleAdd = useCallback(
    (slot: TimeSlot, mode: ModeType) => {
      if (addingDay !== null) addEntry(addingDay, slot, mode);
    },
    [addingDay, addEntry]
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className={a.page}>
      <div className={a.stack}>
        <AppHead tag="ROUTINE" label="Routine" title="Weekly." h1="週間ルーティン" lead="各曜日をタップしてモードを追加。長押しで削除。" />

        {/* 7列タイムライン */}
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS.map((day) => {
            const dayEntries = entries
              .filter((e) => e.day === day.value)
              .sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
            const isToday = day.value === todayDay;

            return (
              <div key={day.value} className="flex flex-col gap-1.5">
                {/* 曜日ヘッダー（今日は塗る） */}
                <button
                  onClick={() => setAddingDay(day.value)}
                  aria-label={`${day.label}曜日に追加`}
                  className={`flex flex-col items-center gap-1 py-2 cursor-pointer ${isToday ? a.codeOn : ""}`}
                  style={{ border: "2px solid var(--mumu-blue)", background: isToday ? "var(--mumu-blue)" : "var(--mumu-white)", color: isToday ? "var(--mumu-white)" : "var(--mumu-blue)" }}
                >
                  <span className={a.h2} style={{ fontSize: 14, lineHeight: 1 }}>{day.label}</span>
                  <span className={`${a.num} text-[12px] ${a.lh1}`}>+</span>
                </button>

                {/* エントリー一覧 */}
                <div className="flex flex-col gap-1">
                  {dayEntries.map((entry) => (
                    <EntryChip
                      key={entry.id}
                      entry={entry}
                      onLongPress={() => removeEntry(entry.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* 凡例 */}
        <dl className={a.rows}>
          {MODES.map((m) => (
            <div key={m.value}>
              <dt className="flex items-center gap-3">
                <span className={a.code}>{m.code}</span>
                {m.labelEn}
              </dt>
              <dd style={{ fontSize: 14 }}>{m.label}</dd>
            </div>
          ))}
        </dl>

        {/* ヒント */}
        <p className={a.note}>曜日をタップで追加 / エントリーを長押しで削除</p>
      </div>

      {/* 追加モーダル */}
      <AnimatePresence>
        {addingDay !== null && (
          <AddModal
            day={addingDay}
            onAdd={handleAdd}
            onClose={() => setAddingDay(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
