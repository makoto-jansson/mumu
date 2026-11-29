"use client";

// ダッシュボード (My cup) ページ (/app/dashboard)
// 今週のサマリー・週間カレンダー・ストリーク・EC導線

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useHistoryStore, type SessionEntry } from "@/store/historyStore";
import { useRoutineStore } from "@/store/routineStore";
import { AppHead, Blocks, Group, PixelNavLink, appStyles as a } from "@/components/app/ui/parts";

// ─── 定数 ────────────────────────────────────────────
// 色の代わりに2文字の略号で見分ける（青×白の3色ルール。ルーティン画面と同じ）
const MODE_CODE: Record<string, string> = {
  focus:   "FO",
  relax:   "RE",
  spark:   "SP",
  reclaim: "RC",
};

const MODE_LABEL: Record<string, string> = {
  focus:   "Focus",
  relax:   "Relax",
  spark:   "Spark",
  reclaim: "Reclaim",
};

// ISO日付文字列（YYYY-MM-DD）
function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

// 今週の月〜日の日付配列を生成
function getWeekDays() {
  const today = new Date();
  const dow = today.getDay(); // 0=日
  // 月曜起算：月=0, 火=1, ... 日=6
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + mondayOffset + i);
    return d;
  });
}

// ストリーク計算（連続使用日数）
function calcStreak(sessions: SessionEntry[]) {
  const usedDays = new Set(sessions.map((s) => toDateStr(new Date(s.date))));
  let streak = 0;
  const d = new Date();
  // 今日もカウント対象
  while (usedDays.has(toDateStr(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ─── 週間カレンダー ───────────────────────────────────
type WeekCalendarProps = {
  weekDays: Date[];
  sessions: SessionEntry[];
};

function WeekCalendar({ weekDays, sessions }: WeekCalendarProps) {
  const today = toDateStr(new Date());
  const DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

  // 日付ごとのセッション一覧
  const sessionsByDate = useMemo(() => {
    const map: Record<string, SessionEntry[]> = {};
    for (const s of sessions) {
      const d = toDateStr(new Date(s.date));
      if (!map[d]) map[d] = [];
      map[d].push(s);
    }
    return map;
  }, [sessions]);

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {weekDays.map((day, i) => {
        const dateStr = toDateStr(day);
        const daySessions = sessionsByDate[dateStr] ?? [];
        const isToday = dateStr === today;

        return (
          <div key={dateStr} className="flex flex-col items-center gap-1.5">
            {/* 曜日＋日付（今日は塗る） */}
            <span
              className="w-full flex flex-col items-center gap-0.5 py-1"
              style={{ border: "2px solid var(--mumu-blue)", background: isToday ? "var(--mumu-blue)" : "var(--mumu-white)", color: isToday ? "var(--mumu-white)" : "var(--mumu-blue)" }}
            >
              <span className={`text-[11px] font-bold ${a.lh1}`}>{DAY_LABELS[i]}</span>
              <span className={`${a.num} text-[10px] ${a.lh1}`}>{day.getDate()}</span>
            </span>

            {/* セッションの札（最大4） */}
            <span className="flex flex-col items-center gap-1 min-h-[52px]">
              {daySessions.length === 0 ? (
                <span className={`${a.num} text-[10px]`}>-</span>
              ) : (
                daySessions.slice(0, 4).map((s, j) => (
                  <span key={j} className={`${a.code} ${a.codeOn}`} style={{ minWidth: 0, width: "100%" }}>
                    {MODE_CODE[s.type] ?? "--"}
                  </span>
                ))
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── 今週のルーティン達成状況 ─────────────────────────
type RoutineStatusProps = {
  weekDays: Date[];
  sessions: SessionEntry[];
};

function RoutineStatus({ weekDays, sessions }: RoutineStatusProps) {
  const { entries } = useRoutineStore();
  const today = toDateStr(new Date());

  const sessionsByDate = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const s of sessions) {
      const d = toDateStr(new Date(s.date));
      if (!map[d]) map[d] = new Set();
      map[d].add(s.type);
    }
    return map;
  }, [sessions]);

  const weekRoutines = weekDays.flatMap((day) => {
    const dayOfWeek = day.getDay();
    return entries
      .filter((e) => e.day === dayOfWeek)
      .map((e) => ({
        ...e,
        date: toDateStr(day),
        dayLabel: ["日", "月", "火", "水", "木", "金", "土"][dayOfWeek],
        done: (sessionsByDate[toDateStr(day)] ?? new Set()).has(e.mode),
        isPast: toDateStr(day) <= today,
      }));
  });

  if (weekRoutines.length === 0) return null;

  const done = weekRoutines.filter((r) => r.done && r.isPast).length;
  const total = weekRoutines.filter((r) => r.isPast).length;

  return (
    <Group no="02" title={<>今週の達成{total > 0 && <span className={`${a.num} ml-auto text-[14px]`}>{done}/{total}</span>}</>}>
      <ul className={a.rows} style={{ listStyle: "none", padding: 0 }}>
        {weekRoutines.slice(0, 8).map((r) => (
          <li key={r.id + r.date} className="flex items-center gap-3 py-2.5" style={{ borderBottom: "1px solid var(--mumu-blue)" }}>
            <span className={`${a.code} ${r.done ? a.codeOn : ""}`}>{MODE_CODE[r.mode]}</span>
            <span className="text-[13px]">
              {r.dayLabel}曜 {r.slot}
            </span>
            <span className="text-[13px] font-bold">{MODE_LABEL[r.mode]}</span>
            <span className={`${a.num} ml-auto text-[11px]`}>{r.done ? "DONE" : r.isPast ? "---" : "SOON"}</span>
          </li>
        ))}
      </ul>
    </Group>
  );
}

// ─── メインページ ─────────────────────────────────────
export default function DashboardPage() {
  const { sessions } = useHistoryStore();

  const weekDays = useMemo(() => getWeekDays(), []);
  const todayStr = toDateStr(new Date());
  const weekStart = toDateStr(weekDays[0]);

  // 今週のセッション
  const thisWeekSessions = useMemo(
    () => sessions.filter((s) => toDateStr(new Date(s.date)) >= weekStart),
    [sessions, weekStart]
  );

  // 今日のセッション
  const todaySessions = useMemo(
    () => sessions.filter((s) => toDateStr(new Date(s.date)) === todayStr),
    [sessions, todayStr]
  );

  // 合計セッション数
  const totalSessions = sessions.length;

  // ストリーク
  const streak = useMemo(() => calcStreak(sessions), [sessions]);

  // モード別の今週セッション数
  const modeCount = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of thisWeekSessions) {
      map[s.type] = (map[s.type] ?? 0) + 1;
    }
    return map;
  }, [thisWeekSessions]);

  const maxCount = Math.max(1, ...Object.values(modeCount));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className={a.page}>
      <div className={a.stack}>
        <AppHead tag="MY CUP" label="Log" title="This week." h1="今週の記録" />

        {/* サマリー */}
        <div className={a.stats}>
          {[
            { label: "今日", value: todaySessions.length, unit: "回" },
            { label: "今週", value: thisWeekSessions.length, unit: "回" },
            { label: "連続", value: streak, unit: "日" },
          ].map(({ label, value, unit }) => (
            <div key={label} className={`${a.card} ${a.stat}`}>
              <span className={a.statLabel}>{label}</span>
              <span className="flex items-baseline gap-1">
                <span className={a.statNum}>{value}</span>
                <span className={a.statUnit}>{unit}</span>
              </span>
            </div>
          ))}
        </div>

        {/* 週間カレンダー */}
        <Group no="01" title="週間カレンダー">
          <WeekCalendar weekDays={weekDays} sessions={sessions} />
          <p className={a.small}>
            {Object.entries(MODE_LABEL).map(([mode, label]) => `${MODE_CODE[mode]}＝${label}`).join("　")}
          </p>
        </Group>

        {/* 今週のルーティン達成状況 */}
        <RoutineStatus weekDays={weekDays} sessions={sessions} />

        {/* モード別集計（マスで数える） */}
        {thisWeekSessions.length > 0 && (
          <Group no="03" title="今週のモード">
            <dl className={a.rows}>
              {Object.entries(modeCount)
                .sort((x, y) => y[1] - x[1])
                .map(([mode, count]) => (
                  <div key={mode} style={{ alignItems: "center" }}>
                    <dt className="w-14 shrink-0">{MODE_LABEL[mode]}</dt>
                    <dd className="flex-1 flex items-center gap-3" style={{ textAlign: "left" }}>
                      <Blocks value={count / maxCount} count={12} className="flex-1" />
                      <span className={`${a.num} text-[14px] w-6 text-right`}>{count}</span>
                    </dd>
                  </div>
                ))}
            </dl>
          </Group>
        )}

        {/* ルーティン設定へ */}
        <div className={a.actions}>
          <PixelNavLink href="/app/routine" size="l" selected>
            ルーティンを設定する
          </PixelNavLink>
        </div>

        {/* 累計 */}
        {totalSessions > 0 && (
          <p className={`${a.small} ${a.center}`}>
            これまでのセッション合計 <span className={a.num}>{totalSessions}</span> 回
          </p>
        )}

        {/* EC導線（常設） */}
        <a href="https://mumucoffee.theshop.jp/" target="_blank" rel="noopener noreferrer" className={`${a.card} ${a.cardPale} flex flex-col gap-1 px-5 py-4`}>
          <span className={a.h2} style={{ fontSize: 16 }}>珈琲豆を探す</span>
          <span className={a.small}>灯台の珈琲焙煎所 mumu</span>
        </a>
      </div>
    </motion.div>
  );
}
