"use client";

// スキャンライン（走査線）のジェネラティブアート
//
// 絵を横の走査線に分けて、行ごとに横へずらして動かす「スキャンライン系」の表現。
// 描き方の本体（陰影・うねり・時間差・ほつれ）は scanlineCore.ts。ここは canvas の大きさ合わせとコマ送りだけ。
//
// - pattern: 素材にする絵（白い帯・波・火・湯気・灯台の光・しずく・沈殿）
// - level:   0〜1 の強さ（呼吸の明るさや進み具合）。大きいほど大きくうねる／たまる
// - 動きを減らす設定（OS）の人には、止まった1コマだけを描く

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { TEMPO, createScanState, drawScan, type ScanPattern } from "./scanlineCore";

export type { ScanPattern };

type Props = {
  pattern?: ScanPattern;
  // 強さ（0〜1）。MotionValue でも数でもよい
  level?: MotionValue<number> | number;
  // 高さ ÷ 幅
  ratio?: number;
  // 止める（一時停止中など）
  paused?: boolean;
  className?: string;
  label?: string;
};

export default function ScanlineArt({ pattern = "swoosh", level = 0, ratio = 0.75, paused = false, className, label }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // 毎フレーム最新の値を読むために ref に入れておく
  const levelRef = useRef(level);
  const pausedRef = useRef(paused);
  useEffect(() => {
    levelRef.current = level;
    pausedRef.current = paused;
  }, [level, paused]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let last = 0;
    // 一時停止中は時計を止める（再開したとき続きから動く）
    let clock = 8; // 最初から少し崩れた状態で始める
    let prev = performance.now();

    const lv = () => {
      const l = levelRef.current;
      return typeof l === "number" ? l : l.get();
    };

    let dpr = 1;
    // ゆらぐ時計とグリッチの予定（コマをまたいで持ち回る）
    const state = createScanState();
    const draw = (t: number) => {
      drawScan(ctx, w, h, dpr, pattern, t, Math.min(1, Math.max(0, lv())), state);
    };

    const resize = () => {
      dpr = Math.min(3, window.devicePixelRatio || 1);
      w = Math.max(1, Math.round(wrap.clientWidth));
      h = Math.max(1, Math.round(w * ratio));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(clock);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (!pausedRef.current) clock += dt * TEMPO;
      // 30コマ/秒に落とす（ラスターらしいコマ送り＆省電力）
      if (!visible || now - last < 33) return;
      last = now;
      draw(clock);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(wrap);
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [pattern, ratio]);

  return (
    <div ref={wrapRef} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}
