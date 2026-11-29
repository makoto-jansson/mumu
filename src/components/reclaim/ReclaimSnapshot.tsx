"use client";

// 感性スナップショット（青×白・2026-11）
// 6つの層ごとに、選んだカードを1マスずつ並べる。A を選んだら塗り、B なら白抜き。
// どちらかに寄っているほど、その層の「傾き」がはっきり見える。

import type { FeelResult } from "./ReclaimFeel";
import { appStyles as a } from "@/components/app/ui/parts";

const LAYERS = ["sensory", "scene", "tempo", "relation", "abstract", "values"];

const LAYER_LABEL: Record<string, string> = {
  sensory:  "感覚",
  scene:    "情景",
  tempo:    "時間感覚",
  relation: "関係性",
  abstract: "抽象",
  values:   "価値観",
};

type Props = {
  feelResults: FeelResult[];
};

export default function ReclaimSnapshot({ feelResults }: Props) {
  return (
    <figure className={`${a.card} ${a.m0} px-4 py-3 flex flex-col gap-1`} style={{ boxShadow: "none" }}>
      <p className={a.miniLabel}>SNAPSHOT.DAT</p>
      <dl className={`${a.m0} flex flex-col`}>
        {LAYERS.map((layer) => {
          const rs = feelResults.filter((r) => r.layer === layer);
          return (
            <div key={layer} className="flex items-center gap-3 py-2" style={{ borderBottom: "1px solid var(--mumu-blue)" }}>
              <dt className="w-14 shrink-0 text-[12px] font-bold">{LAYER_LABEL[layer]}</dt>
              <dd className={`${a.m0} flex flex-wrap gap-1`}>
                {rs.length === 0 ? (
                  <span className={`${a.num} text-[10px]`}>---</span>
                ) : (
                  rs.map((r) => (
                    <span
                      key={r.cardId}
                      className={`${a.code} ${r.choice === "a" ? a.codeOn : ""}`}
                      style={{ minWidth: 18, width: 18, height: 18 }}
                      aria-label={r.choice === "a" ? "A" : "B"}
                    >
                      {r.choice.toUpperCase()}
                    </span>
                  ))
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <figcaption className={`${a.small} mt-2`}>■ A を選んだ　□ B を選んだ</figcaption>
    </figure>
  );
}
