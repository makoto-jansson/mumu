"use client";

// ステップステータスバー（Focus / Relax 共用）

import a from "@/components/app/ui/app.module.css";

export type StepDef = { key: string; label: string };

// Focus ステップ定義
export const FOCUS_STEPS: StepDef[] = [
  { key: "setup",   label: "準備" },
  { key: "coffee",  label: "珈琲" },
  { key: "session", label: "集中" },
  { key: "break",   label: "休憩" },
  { key: "summary", label: "完了" },
];

// Spark ステップ定義
export const SPARK_STEPS: StepDef[] = [
  { key: "setup",   label: "準備" },
  { key: "shuffle", label: "発想" },
  { key: "mygrid",  label: "展開" },
  { key: "done",    label: "完了" },
];

// Reclaim ステップ定義
export const RECLAIM_STEPS: StepDef[] = [
  { key: "intro",  label: "導入" },
  { key: "sense",  label: "感覚" },
  { key: "feel",   label: "対比" },
  { key: "settle", label: "沈殿" },
  { key: "done",   label: "完了" },
];

// Walk ステップ定義
export const WALK_STEPS: StepDef[] = [
  { key: "setup", label: "準備" },
  { key: "walk",  label: "散歩" },
  { key: "done",  label: "完了" },
];

// Relax ステップ定義
export const RELAX_STEPS: StepDef[] = [
  { key: "setup",   label: "準備" },
  { key: "coffee",  label: "珈琲" },
  { key: "session", label: "呼吸" },
  { key: "done",    label: "完了" },
];

type Props = {
  steps:   StepDef[];
  current: string;
};

// 青×白：終わったマスは塗り、いまのマスは点滅、この先は白抜き。間は点線（終わった区間は実線）
export default function StepBar({ steps, current }: Props) {
  const currentIndex = steps.findIndex((s) => s.key === current);

  return (
    <ol className={a.steps} aria-label="進み具合">
      {steps.map((step, i) => {
        const isActive    = i === currentIndex;
        const isCompleted = i < currentIndex;
        const isLast      = i === steps.length - 1;

        return (
          <li key={step.key} className="flex items-start" aria-current={isActive ? "step" : undefined}>
            <span className={`${a.step} ${isActive ? a.stepNow : ""} ${isCompleted ? a.stepDone : ""}`}>
              <span className={a.stepBox} aria-hidden="true" />
              <span className={a.stepName}>{step.label}</span>
            </span>
            {!isLast && <span className={`${a.stepLine} ${isCompleted ? a.stepLineDone : ""}`} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
