"use client";

// Spark Shuffle — 9マスカード × 裏返しタップ × テーマ単位スワイプ

import { useState, useMemo, useRef, useCallback } from "react";
import { motion, useMotionValue, useTransform, animate, AnimatePresence } from "framer-motion";
import StepBar, { SPARK_STEPS } from "@/components/focus/StepBar";
import { AppHead, PixelButton, appStyles as a } from "@/components/app/ui/parts";
import sparkData from "@/data/sparkCardsV2.json";
import { playClick } from "@/lib/playSound";

// ---- 型定義 ----
export type OsborneCategory =
  | "adapt" | "apply" | "modify"
  | "magnify" | "minify" | "substitute"
  | "rearrange" | "reverse" | "combine";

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

const CATEGORIES: OsborneCategory[] = [
  "adapt", "apply", "modify",
  "magnify", "minify", "substitute",
  "rearrange", "reverse", "combine",
];

// テーマ単位で保存
export type KeptTheme = {
  themeId: string;
  themeLabel: string;
  keywords: Record<OsborneCategory, string>;
};

type ThemeCards = Record<OsborneCategory, string[]>;

type Theme = {
  id: string;
  label: string;
  cards: ThemeCards;
};

const SESSION_CARDS = 6;

function getThemesForScene(sceneId: string): Theme[] {
  const data = sparkData as {
    scenes: Array<{ id: string; label: string; themes: Theme[] }>;
  };
  let themes: Theme[];
  if (sceneId === "random") {
    themes = data.scenes.flatMap((s) => s.themes);
  } else {
    const scene = data.scenes.find((s) => s.id === sceneId);
    themes = scene ? scene.themes : data.scenes[0].themes;
  }
  const shuffled = [...themes];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, SESSION_CARDS);
}

function pickKeywords(theme: Theme): Record<OsborneCategory, string> {
  const picked: Partial<Record<OsborneCategory, string>> = {};
  for (const cat of CATEGORIES) {
    const candidates = theme.cards[cat] ?? [];
    picked[cat] = candidates[Math.floor(Math.random() * candidates.length)] ?? "";
  }
  return picked as Record<OsborneCategory, string>;
}

// ---- 1マスのフリップセル ----
// 表＝白地にカテゴリ名、裏＝青地に白いキーワード
function FlipCell({
  cat,
  keyword,
  isFlipped,
  onFlip,
}: {
  cat: OsborneCategory;
  keyword: string;
  isFlipped: boolean;
  onFlip: () => void;
}) {
  return (
    <button
      type="button"
      className={`${a.bare} relative min-h-[82px] cursor-pointer`}
      style={{ perspective: 600, background: "var(--mumu-blue)" }}
      aria-pressed={isFlipped}
      aria-label={isFlipped ? `${CATEGORY_LABEL[cat]}：${keyword}` : `${CATEGORY_LABEL[cat]}（タップで裏返す）`}
      onClick={() => { playClick(); onFlip(); }}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.38, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d", position: "relative", width: "100%", height: "100%" }}
        className="min-h-[82px]"
      >
        {/* 表面：カテゴリ名のみ */}
        <div className={`${a.cell} absolute inset-0`} style={{ backfaceVisibility: "hidden" }}>
          <span className={a.cellCat}>{CATEGORY_LABEL[cat]}</span>
          <span className={a.cellTap}>TAP</span>
        </div>

        {/* 裏面：キーワード */}
        <div className={`${a.cell} ${a.cellOn} absolute inset-0`} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <span className={a.cellTap}>{CATEGORY_LABEL[cat]}</span>
          <span className="text-[12px] font-bold leading-snug">{keyword}</span>
        </div>
      </motion.div>
    </button>
  );
}

// ---- Props ----
type Props = {
  sceneId: string;
  onDone: (kept: KeptTheme[]) => void;
};

export default function SparkShuffle({ sceneId, onDone }: Props) {
  const themes = useMemo(() => getThemesForScene(sceneId), [sceneId]);
  const allKeywords = useMemo(() => themes.map((t) => pickKeywords(t)), [themes]);

  const [idx, setIdx] = useState(0);
  const [kept, setKept] = useState<KeptTheme[]>([]);
  // 現在カードのどのマスが表向きか
  const [flipped, setFlipped] = useState<Set<OsborneCategory>>(new Set());
  const animating = useRef(false);
  const [showHint, setShowHint] = useState(true);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const keepOp = useTransform(x, [30, 120], [0, 1]);
  const skipOp = useTransform(x, [-120, -30], [1, 0]);

  const current = themes[idx];
  const next = themes[idx + 1];
  const keywords = current ? allKeywords[idx] : null;
  const done = idx >= themes.length;

  const flipCell = (cat: OsborneCategory) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const advance = useCallback(
    (keep: boolean) => {
      if (keep && current && keywords) {
        setKept((k) => [
          ...k,
          { themeId: current.id, themeLabel: current.label, keywords },
        ]);
      }
      setFlipped(new Set());
      setIdx(idx + 1);
      x.set(0);
      animating.current = false;
      if (showHint) setShowHint(false);
    },
    [idx, current, keywords, x, showHint]
  );

  const swipe = useCallback(
    (dir: "keep" | "skip") => {
      if (animating.current) return;
      animating.current = true;
      const target = dir === "keep" ? window.innerWidth * 1.5 : -window.innerWidth * 1.5;
      animate(x, target, { duration: 0.28, ease: "easeOut" }).then(() => {
        advance(dir === "keep");
      });
    },
    [x, advance]
  );

  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    if (animating.current) return;
    const threshold = window.innerWidth * 0.28;
    if (info.offset.x > threshold) swipe("keep");
    else if (info.offset.x < -threshold) swipe("skip");
    else animate(x, 0, { type: "spring", stiffness: 400, damping: 28 });
  };

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className={a.sheet}
      >
        <div className={a.sheetInner}>
          <StepBar steps={SPARK_STEPS} current="shuffle" />
          <div className={`${a.stack} pt-10`}>
            <AppHead tag="SHUFFLE END" h1={kept.length > 0 ? `${kept.length}テーマをキープしました` : "カードが終わりました"} />
            <div className={a.actions}>
              <PixelButton size="l" selected onClick={() => { playClick(); onDone(kept); }}>
                次のステップへ
              </PixelButton>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={`${a.sheet} flex flex-col overflow-hidden`}
    >
      <div className={a.shuffleWrap}>
        <StepBar steps={SPARK_STEPS} current="shuffle" />

        {/* 何枚目か + キープ数 */}
        <div className="flex items-center justify-between h-6 mt-1">
          <span className={a.num + " text-[12px]"}>
            CARD {idx + 1}/{themes.length}
          </span>
          {kept.length > 0 && <span className={`${a.code} ${a.codeOn}`}>{kept.length} KEPT</span>}
        </div>

        {/* カードエリア */}
        <div className="flex-1 flex items-center justify-center relative">

          {/* 次のカード（奥に、ずらして重ねる）*/}
          {next && (
            <div className={`${a.card} absolute w-full max-w-[320px]`} style={{ transform: "translate(8px, 8px)" }} aria-hidden="true">
              <div className="p-4">
                <div className="flex flex-col items-center gap-1 mb-3">
                  <span className={a.miniLabel}>THEME</span>
                  <span className={a.h2}>{next.label}</span>
                </div>
                <div className={a.grid9}>
                  {CATEGORIES.map((cat) => (
                    <div key={cat} className={a.cell}>
                      <span className={a.cellCat}>{CATEGORY_LABEL[cat]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 現在のカード */}
          <AnimatePresence mode="wait">
            {current && keywords && (
              <motion.div
                key={current.id}
                drag="x"
                style={{ x, rotate }}
                onDragEnd={handleDragEnd}
                dragMomentum={false}
                dragElastic={0.05}
                className={`${a.card} absolute w-full max-w-[320px] select-none cursor-grab active:cursor-grabbing`}
              >
                {/* KEEP スタンプ */}
                <motion.div style={{ opacity: keepOp, right: 14, rotate: -12 }} className={a.stamp}>
                  KEEP
                </motion.div>

                {/* PASS スタンプ */}
                <motion.div style={{ opacity: skipOp, left: 14, rotate: 12 }} className={a.stamp}>
                  PASS
                </motion.div>

                <div className="p-4">
                  {/* テーマ名 */}
                  <div className="flex flex-col items-center gap-1 mb-3">
                    <span className={a.miniLabel}>THEME</span>
                    <span className={a.h2}>{current.label}</span>
                  </div>

                  {/* 9マスグリッド */}
                  <div className={a.grid9}>
                    {CATEGORIES.map((cat) => (
                      <FlipCell
                        key={cat}
                        cat={cat}
                        keyword={keywords[cat]}
                        isFlipped={flipped.has(cat)}
                        onFlip={() => flipCell(cat)}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 操作ボタン */}
        <div className="pb-24 pt-4 flex flex-col gap-3">
          <div className={a.chips} style={{ flexWrap: "nowrap", justifyContent: "center" }}>
            <PixelButton onClick={() => { playClick(); swipe("skip"); }}>
              {"< パス"}
            </PixelButton>
            <PixelButton selected onClick={() => { playClick(); swipe("keep"); }}>
              {"キープ >"}
            </PixelButton>
          </div>

          {/* 初回ヒント */}
          <AnimatePresence>
            {showHint && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${a.small} ${a.center}`}>
                マスをタップして裏返す / スワイプでキープ or パス
              </motion.p>
            )}
          </AnimatePresence>

          {/* 途中で完了 */}
          {kept.length >= 2 && (
            <button className={a.textLink} onClick={() => { playClick(); onDone(kept); }}>
              {kept.length}テーマキープ — 次のステップへ
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
