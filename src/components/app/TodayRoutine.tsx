"use client";

// 今日のルーティン（ホーム画面上部）
// 今日の曜日に設定されたルーティンを表示

import { PixelNavLink, appStyles as a } from "@/components/app/ui/parts";
import { useRoutineStore } from "@/store/routineStore";

const MODE_LABEL: Record<string, string> = {
  focus:   "Focus",
  relax:   "Relax",
  spark:   "Spark",
  reclaim: "Reclaim",
};

const MODE_HREF: Record<string, string> = {
  focus:   "/app/focus",
  relax:   "/app/relax",
  spark:   "/app/spark",
  reclaim: "/app/reclaim",
};

export default function TodayRoutine() {
  const { entries } = useRoutineStore();
  const todayDay = new Date().getDay(); // 0=日〜6=土

  const todayEntries = entries
    .filter((e) => e.day === todayDay)
    .sort((a, b) => {
      const order = ["朝", "昼", "夜"];
      return order.indexOf(a.slot) - order.indexOf(b.slot);
    });

  // 今日のルーティンがなければ何も表示しない
  if (todayEntries.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <p className={a.miniLabel}>TODAY ROUTINE</p>
      <div className={a.chips}>
        {todayEntries.map((entry) => (
          <PixelNavLink key={entry.id} href={MODE_HREF[entry.mode]} size="s">
            <span className="inline-flex items-center gap-2">
              <span>{entry.slot}</span>
              <span className={a.num}>{MODE_LABEL[entry.mode]}</span>
            </span>
          </PixelNavLink>
        ))}
      </div>
    </section>
  );
}
