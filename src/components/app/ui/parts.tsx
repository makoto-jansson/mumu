"use client";

// 瞑想アプリ（/app）の共通部品 — 青×白（診断・分量計算と同じ系統）
// ボタンと窓は分量計算ツールの部品（brew/PixelPill・brew/shared の Win）をそのまま使う。

import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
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
