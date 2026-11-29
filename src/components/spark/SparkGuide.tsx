"use client";

// Spark ガイド画面 — オズボーン説明 + 操作説明

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StepBar, { SPARK_STEPS } from "@/components/focus/StepBar";
import { playClick } from "@/lib/playSound";
import { AppHead, BackLink, PixelButton, appStyles as a } from "@/components/app/ui/parts";

const OSBORNE_CELLS = [
  { label: "転用",   question: "他に使い道は？" },
  { label: "応用",   question: "似たものはある？" },
  { label: "変更",   question: "変えてみたら？" },
  { label: "拡大",   question: "大きくしたら？" },
  { label: "縮小",   question: "小さくしたら？" },
  { label: "代用",   question: "他のもので置き換えたら？" },
  { label: "再配置", question: "並べ替えたら？" },
  { label: "逆転",   question: "逆にしたら？" },
  { label: "結合",   question: "組み合わせたら？" },
];

const HOW_TO = [
  {
    key: "TAP",
    title: "マスをタップ — 裏返す",
    desc: "表はカテゴリ名のみ。タップするとキーワードが現れる。気になるマスだけ開いてみよう。",
  },
  {
    key: "→",
    title: "右スワイプ — テーマをキープ",
    desc: "気になったテーマごとキープ。あとで「あなたの9マス」で使える。",
  },
  {
    key: "←",
    title: "左スワイプ — パス",
    desc: "ピンとこなければ流してOK。次のテーマへ。",
  },
];

type Props = {
  onStart: () => void;
};

export default function SparkGuide({ onStart }: Props) {
  const [page, setPage] = useState<"concept" | "howto">("concept");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={a.sheet}
    >
      <div className={a.sheetInner}>
        <StepBar steps={SPARK_STEPS} current="setup" />
        <BackLink />

        <div className={a.stack}>
          <AppHead tag="SPARK MODE" label="Spark" title="Ideas." h1="9つの視点で強制発想" />

          {/* タブ */}
          <div className={a.tabs} role="tablist">
            {(["concept", "howto"] as const).map((tab) => (
              <PixelButton
                key={tab}
                size="s"
                role="tab"
                aria-selected={page === tab}
                selected={page === tab}
                onClick={() => { playClick(); setPage(tab); }}
              >
                {tab === "concept" ? "オズボーンとは" : "操作ガイド"}
              </PixelButton>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {page === "concept" && (
              <motion.div
                key="concept"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={a.stackS}
              >
                <p className={a.lead}>
                  オズボーンのチェックリストは、あらゆるテーマに9つの切り口を当てることでアイデアを強制的に広げる思考法です。
                </p>
                <p className={a.lead}>
                  「逆にしたら？」「組み合わせたら？」——
                  普段使わない角度から問いを立てると、思考の枠が外れます。
                </p>

                {/* 9マスプレビュー */}
                <p className={`${a.miniLabel} mt-3`}>9 VIEWS</p>
                <div className={a.grid9}>
                  {OSBORNE_CELLS.map((cell) => (
                    <div key={cell.label} className={a.cell}>
                      <span className={a.cellCat}>{cell.label}</span>
                      <span className={a.cellSub}>{cell.question}</span>
                    </div>
                  ))}
                </div>

                <p className={`${a.note} mt-3`}>
                  深く考えなくていい。<br />
                  「なんかおもしろい」と感じたら、それがサインです。
                </p>

                <button className={a.textLink} onClick={() => { playClick(); setPage("howto"); }}>
                  操作ガイドを見る
                </button>
              </motion.div>
            )}

            {page === "howto" && (
              <motion.div
                key="howto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={a.stackS}
              >
                <h2 className={a.h2}>カードの使い方</h2>
                <p className={a.lead}>
                  1枚のカードにテーマと9マスが表示されます。最初は表面（カテゴリ名）だけが見えていて、タップすると裏返ってキーワードが現れます。
                </p>

                <ol className={a.rows}>
                  {HOW_TO.map((item) => (
                    <li key={item.title} className="flex items-start gap-4 py-3" style={{ borderBottom: "1px solid var(--mumu-blue)" }}>
                      <span className={`${a.code} ${a.codeOn} shrink-0 mt-1`} style={{ minWidth: 40, height: 24 }}>{item.key}</span>
                      <span className="flex flex-col gap-1">
                        <span className={a.h2} style={{ fontSize: 15 }}>{item.title}</span>
                        <span className={a.small}>{item.desc}</span>
                      </span>
                    </li>
                  ))}
                </ol>

                <p className={`${a.note} mt-3`}>
                  全部開かなくていい。気になるマスだけ覗いて、ピンときたらキープ。<br />
                  テンポよく流していくのがコツです。
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 開始ボタン */}
          <div className={a.actions}>
            <PixelButton size="l" selected poke onClick={() => { playClick(); onStart(); }}>
              カードをはじめる
            </PixelButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
