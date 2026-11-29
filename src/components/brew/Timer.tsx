"use client";

// 手順タイマー（TIMER.APP）— 簡単レシピとカスタマイズで共通
// sig＝どのレシピのタイマーか。sig が変わったら、タイマーは最初に戻る。

import { useEffect, useRef, useState } from "react";
import { mmss, stepIndexAt, type Step } from "@/lib/brew";
import { PixelButton } from "./PixelPill";
import { Win, useReducedMotion } from "./shared";
import b from "./brew.module.css";

const BLOCKS = 24; // 進み具合のマスの数

type T = { sig: string; startedAt: number | null; acc: number };

export default function BrewTimer({
  id,
  steps,
  end,
  endLabel,
  sig,
  lead,
  onStart,
}: {
  id: string;
  steps: Step[];
  end: number;
  endLabel: string;
  sig: string;
  lead: string;
  onStart?: () => void;
}) {
  const reduced = useReducedMotion();
  const [timer, setTimer] = useState<T>({ sig, startedAt: null, acc: 0 });
  const [now, setNow] = useState(0);
  if (timer.sig !== sig) setTimer({ sig, startedAt: null, acc: 0 });
  const t: T = timer.sig === sig ? timer : { sig, startedAt: null, acc: 0 };
  const endMs = Math.max(1, end) * 1000;
  const running = t.startedAt !== null;
  const elapsed = Math.min(endMs, t.acc + (t.startedAt !== null ? Math.max(0, now - t.startedAt) : 0));

  useEffect(() => {
    if (t.startedAt === null) return;
    const startedAt = t.startedAt;
    const acc = t.acc;
    const iv = window.setInterval(() => {
      const n = performance.now();
      setNow(n);
      if (acc + n - startedAt >= endMs) setTimer((p) => ({ ...p, startedAt: null, acc: endMs }));
    }, 100);
    return () => window.clearInterval(iv);
  }, [t.startedAt, t.acc, endMs]);

  // 動いている間は画面が暗くならないようにする（対応している端末だけ）
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    let lock: { release: () => Promise<void> } | null = null;
    (navigator as unknown as { wakeLock: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock
      .request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, [running]);

  const sec = elapsed / 1000;
  const idx = stepIndexAt(steps, sec);
  const done = elapsed >= endMs;
  const filled = Math.min(BLOCKS, Math.floor((elapsed / endMs) * BLOCKS));
  const cur = steps[idx];

  // 次の手順に移ったら、少しだけ震えて知らせる（対応している端末だけ）
  const lastIdx = useRef(0);
  useEffect(() => {
    if (running && idx !== lastIdx.current) navigator.vibrate?.(80);
    lastIdx.current = idx;
  }, [idx, running]);

  const toggle = () => {
    if (done) return;
    if (running) {
      const n = performance.now();
      setTimer((p) => ({ ...p, startedAt: null, acc: p.acc + n - (p.startedAt ?? n) }));
      return;
    }
    if (elapsed === 0) onStart?.();
    const n = performance.now();
    setNow(n);
    setTimer((p) => ({ ...p, startedAt: n }));
  };
  const reset = () => setTimer({ sig, startedAt: null, acc: 0 });
  const [mm, ss] = mmss(sec).split(":");

  return (
    <section className={b.timer} id={id} aria-labelledby={`${id}-title`}>
      <div className={b.timerGrid}>
        <div className={b.timerHead}>
          <p className={b.label} aria-hidden="true">
            Timer
          </p>
          <h2 id={`${id}-title`} className={b.h2}>
            手順タイマー
          </h2>
          <p className={b.lead}>{lead}</p>
        </div>

        <Win title="TIMER.APP">
          <div className={b.now}>
            <p className={`${b.clock} ${running && !reduced ? b.blink : ""}`} aria-label={`経過 ${Math.floor(sec)}秒`}>
              {mm}
              <span className={b.colon}>:</span>
              {ss}
            </p>
            <div className={b.nowText} aria-live="polite">
              <p className={b.stepNo}>{done ? "DONE" : `STEP ${idx + 1}/${steps.length}`}</p>
              <p className={b.stepTitle}>{done ? "できあがり" : cur.title}</p>
              <p className={b.stepText}>{done ? "おつかれさまでした。いい一杯を。" : cur.text}</p>
            </div>
          </div>
          <div className={b.blocks} aria-hidden="true">
            {Array.from({ length: BLOCKS }, (_, i) => (
              <i key={i} className={i < filled ? b.blockOn : ""} />
            ))}
          </div>
          <ol className={b.steps}>
            {steps.map((s, i) => (
              <li key={`${sig}-${i}`} className={`${i === idx && !done ? b.stepActive : ""} ${i === idx && running && !reduced ? b.stepFlash : ""}`}>
                <span className={b.stepIdx}>{i + 1}</span>
                <span className={b.stepBody}>
                  <span className={b.stepName}>{s.title}</span>
                  <span className={b.stepDesc}>{s.text}</span>
                </span>
                <span className={b.stepAt}>{`${Math.floor(s.at / 60)}:${String(s.at % 60).padStart(2, "0")}`}</span>
              </li>
            ))}
          </ol>
          <p className={b.endLabel}>{endLabel}</p>
          <div className={b.controls}>
            <PixelButton size="s" selected onClick={toggle} disabled={done}>
              {running ? "一時停止" : elapsed > 0 && !done ? "つづける" : "スタート"}
            </PixelButton>
            <PixelButton size="s" onClick={reset} disabled={elapsed === 0}>
              最初から
            </PixelButton>
          </div>
        </Win>
      </div>
    </section>
  );
}
