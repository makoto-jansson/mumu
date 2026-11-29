"use client";

// 瞑想アプリ（/app）の共通部品 — 青×白（診断・分量計算と同じ系統）
// ボタンと窓は分量計算ツールの部品（brew/PixelPill・brew/shared の Win）をそのまま使う。

import Link from "next/link";
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import { PixelButton, PixelInner, pixelClass, type PixelSize } from "@/components/brew/PixelPill";
import { Win } from "@/components/brew/shared";
import a from "./app.module.css";

export { PixelButton, Win, a as appStyles };

// ページの頭：ドットの英字ラベル → 斜体の小見出し＋大きな欧文 → 明朝の見出し → 説明
export function AppHead({
  tag,
  label,
  title,
  h1,
  lead,
}: {
  tag?: string;
  label?: string;
  title?: string;
  h1?: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <header className={a.head}>
      {tag && (
        <p className={a.tag} aria-hidden="true">
          {tag}
        </p>
      )}
      {title && (
        <div className={a.titleRow} aria-hidden="true">
          {label && <p className={a.label}>{label}</p>}
          <p className={a.title}>{title}</p>
        </div>
      )}
      {h1 && <h1 className={a.h1}>{h1}</h1>}
      {lead && <p className={a.lead}>{lead}</p>}
    </header>
  );
}

// 見出しつきのまとまり（「01 今の気分」）
export function Group({ no, title, children }: { no?: string; title: ReactNode; children: ReactNode }) {
  return (
    <section className={a.group}>
      <h2 className={a.legend}>
        {no && <span className={a.no}>{no}</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}

// アプリ内の移動用（音楽を切らさないよう Next.js の Link で動く）ドットの丸ボタン
export function PixelNavLink({
  size = "m",
  selected,
  poke,
  children,
  className,
  ...rest
}: { size?: PixelSize; selected?: boolean; poke?: boolean; children: ReactNode; className?: string } & Omit<
  ComponentPropsWithoutRef<typeof Link>,
  "children" | "className"
>) {
  return (
    <Link className={pixelClass(size, selected, className, poke)} {...rest}>
      <PixelInner size={size} selected={selected}>
        {children}
      </PixelInner>
    </Link>
  );
}

// 戻る
export function BackLink({ href = "/app", onClick, children = "戻る" }: { href?: string; onClick?: () => void; children?: ReactNode }) {
  return (
    <Link href={href} onClick={onClick} className={a.back}>
      {children}
    </Link>
  );
}

// 進み具合のマス（0〜1）
export function Blocks({ value, count = 24, className }: { value: number; count?: number; className?: string }) {
  const filled = Math.min(count, Math.floor(Math.max(0, value) * count));
  return (
    <div
      className={`${a.blocks} ${className ?? ""}`}
      style={count !== 24 ? { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`, maxWidth: count * 22 } : undefined}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className={i < filled ? a.on : ""} />
      ))}
    </div>
  );
}

// 一時停止・再開・終了などの記号（ドット）
export function GlyphPause() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
      <rect x="0" y="0" width="3" height="12" fill="currentColor" />
      <rect x="7" y="0" width="3" height="12" fill="currentColor" />
    </svg>
  );
}
export function GlyphPlay() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
      <path d="M0 0h2v12H0zM2 1h2v10H2zM4 2h2v8H4zM6 3h2v6H6zM8 5h2v2H8z" fill="currentColor" />
    </svg>
  );
}
export function GlyphStop() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect width="10" height="10" fill="currentColor" />
    </svg>
  );
}

// ドット絵のアイコン：文字の絵（# が塗り、. が空き）を、マス目の SVG にする
// 色は文字色（currentColor）。cell＝1マスの大きさ（px）
export function PixelIcon({ art, cell = 2, label }: { art: string[]; cell?: number; label?: string }) {
  const h = art.length;
  const w = Math.max(...art.map((r) => r.length));
  let d = "";
  art.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] === "#") {
        let e = x;
        while (e < row.length && row[e] === "#") e++;
        d += `M${x} ${y}h${e - x}v1h${x - e}z`;
        x = e;
      } else x++;
    }
  });
  return (
    <svg
      width={w * cell}
      height={h * cell}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

// 走査線の小さな絵（アイコン・カードの飾り）：アニメと同じ考え方（横の線・濃さ＝線の太さ・行ごとのずれ）で描く
// tone(u, v, ar) は 0〜1 の濃さ（u,v は 0〜1。0=白、1=べた。ar＝横÷縦）。shifts は行ごとの横ずれ（px）。
// 線の太さは 1・2・3px の3段（3px で隣の行とくっついて、べた塗りになる）。fray＝左端を行ごとにぎざぎざに欠く幅（px）
export function ScanIcon({
  tone,
  width = 36,
  height = 36,
  shifts = {},
  fray = 0,
  label,
  className,
  style,
}: {
  tone: (u: number, v: number, ar: number) => number;
  width?: number;
  height?: number;
  shifts?: Record<number, number>;
  fray?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const PITCH = 3;
  const STEP = 1.5;
  const rows = Math.floor(height / PITCH);
  const cols = Math.floor(width / STEP);
  const ar = width / height;
  const rects: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const v = (r + 0.5) / rows;
    const sh = (shifts[r] ?? 0) / STEP;
    // 左端のほつれ：行ごとに決まった数だけ欠く（毎回同じ形になるよう、行番号から決める）
    const s0 = Math.sin(r * 127.1) * 43758.5453;
    const start = fray ? Math.floor((s0 - Math.floor(s0)) * (fray / STEP)) : 0;
    let runStart = 0;
    let runTh = 0;
    const flush = (to: number) => {
      if (runTh > 0 && to > runStart) {
        const th = runTh;
        rects.push(<rect key={`${r}-${runStart}`} x={runStart * STEP} y={r * PITCH + (PITCH - th) / 2} width={(to - runStart) * STEP} height={th} />);
      }
    };
    for (let c = 0; c <= cols; c++) {
      let th = 0;
      if (c < cols && c >= start) {
        const t = tone((c - sh + 0.5) / cols, v, ar);
        th = t < 0.18 ? 0 : t < 0.45 ? 1 : t < 0.75 ? 2 : 3;
      }
      if (th !== runTh) {
        flush(c);
        runStart = c;
        runTh = th;
      }
    }
  }
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={className}
      style={style}
    >
      {rects}
    </svg>
  );
}
