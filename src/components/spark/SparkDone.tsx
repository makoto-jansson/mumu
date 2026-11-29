"use client";

// Spark Done — 完了画面

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useHistoryStore } from "@/store/historyStore";
import type { KeptTheme, OsborneCategory } from "./SparkShuffle";
import StepBar, { SPARK_STEPS } from "@/components/focus/StepBar";
import { AppHead, Group, PixelButton, appStyles as a } from "@/components/app/ui/parts";
import type { MyGridResult } from "./SparkMyGrid";
import { playClick } from "@/lib/playSound";

type Props = {
  kept: KeptTheme[];
  myGrid: MyGridResult;
  sceneLabel: string;
  onRestart: () => void;
};

export default function SparkDone({ kept, myGrid, sceneLabel, onRestart }: Props) {
  const [starred, setStarred] = useState<Set<number>>(new Set());
  const [reflection, setReflection] = useState("");
  const { addSession } = useHistoryStore();

  useEffect(() => {
    addSession({ type: "focus", duration: 0, task: `Spark: ${sceneLabel}` });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleStar = (i: number) => {
    setStarred((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  // MyGrid の入力済みマス
  const myGridEntries = Object.entries(myGrid.cells).filter(([, v]) => v?.trim());

  const hasAnything = kept.length > 0 || myGridEntries.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={SPARK_STEPS} current="done" />

        <div className={`${a.stack} pt-6`}>
          <AppHead
            tag="SPARK COMPLETE"
            label="Spark"
            title="Let it sit."
            h1="お疲れさまでした。"
            lead={<>アイデアは寝かせると育ちます。<br />明日もう一度読んでみてください。</>}
          />

          {/* キープしたテーマ */}
          {kept.length > 0 && (
            <Group no="01" title="キープしたテーマ">
              <ul className={`flex flex-col gap-4 ${a.shadowRoom}`}>
                {kept.map((item, i) => (
                  <li key={i} className={`${a.card} flex items-start gap-3 px-4 py-3`}>
                    <button
                      onClick={() => { playClick(); toggleStar(i); }}
                      aria-pressed={starred.has(i)}
                      aria-label="お気に入り"
                      className={`${a.bare} ${a.fs18} ${a.lh1} shrink-0 mt-1`}
                    >
                      {starred.has(i) ? "★" : "☆"}
                    </button>
                    <div className="flex flex-col gap-2 min-w-0">
                      <p className={a.h2} style={{ fontSize: 16 }}>{item.themeLabel}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.values(item.keywords).slice(0, 5).map((kw, j) => (
                          <span key={j} className={a.code} style={{ fontFamily: "var(--f-body)", fontSize: 11, fontWeight: 700, height: 22, padding: "0 6px" }}>
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Group>
          )}

          {/* あなたの9マス */}
          {myGrid.theme && myGridEntries.length > 0 && (
            <Group no="02" title="あなたの9マス">
              <p className={a.small}>テーマ：{myGrid.theme}</p>
              <dl className={a.rows}>
                {myGridEntries.map(([cat, value]) => (
                  <div key={cat}>
                    <dt>{CATEGORY_LABEL[cat as OsborneCategory]}</dt>
                    <dd style={{ fontSize: 15 }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </Group>
          )}

          {/* 何もキープしていない場合 */}
          {!hasAnything && (
            <p className={a.note}>
              今回はキープなし。<br />
              見ているだけでも頭は動いています。
            </p>
          )}

          {/* ふりかえり（任意）*/}
          <Group title="ふりかえり（任意）">
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="気づいたことをメモ..."
              rows={3}
              className={a.field}
            />
          </Group>

          {/* 珈琲でリラックス（常時表示）*/}
          <a href="https://mumucoffee.theshop.jp/" target="_blank" rel="noopener noreferrer" className={`${a.card} ${a.cardPale} flex flex-col gap-1 px-5 py-4`}>
            <span className={a.small}>アイデアを出したあとは、少し頭を休めましょう。珈琲を一杯いれて、ゆっくりと。</span>
            <span className={a.h2} style={{ fontSize: 16 }}>mumuの珈琲豆を見る</span>
            <span className={a.miniLabel}>BASE SHOP</span>
          </a>

          <div className={a.actions}>
            <PixelButton size="l" selected onClick={() => { playClick(); onRestart(); }}>
              もう一度 Spark
            </PixelButton>
            <Link href="/app" className={a.textLink}>
              ホームに戻る
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const CATEGORY_LABEL: Record<OsborneCategory, string> = {
  adapt:      "転用",
  apply:      "応用",
  modify:     "変更",
  magnify:    "拡大",
  minify:     "縮小",
  substitute: "代用",
  rearrange:  "再配置",
  reverse:    "逆転",
  combine:    "結合",
};
