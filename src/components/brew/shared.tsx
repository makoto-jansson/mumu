"use client";

// 分量計算ツールの共通の道具（簡単レシピとカスタマイズの両方で使う）

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import b from "./brew.module.css";

// GA4（GTM経由）へ送る。本番ドメインでだけ GTM が読まれるので、ほかでは何もしない
export function track(event: string, params: Record<string, string | number> = {}) {
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
  w.dataLayer?.push({ event, ...params });
}

// 「動きを減らす」設定（OSの設定）を読む
const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false
  );
}

// URL の ?…（表示したあとに一度だけ読む。サーバーでは null）
const noSubscribe = () => () => {};
export function useInitialSearch() {
  return useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => null
  );
}

// 数字がパラパラと切り替わる（数コマだけ別の数字を見せてから止まる）
export function Flip({ value, reduced }: { value: string; reduced: boolean }) {
  const [frame, setFrame] = useState<string | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced || !/^\d+$/.test(value)) return;
    let n = 0;
    const id = window.setInterval(() => {
      n++;
      setFrame(n >= 4 ? null : value.replace(/\d/g, () => String(Math.floor(Math.random() * 10))));
      if (n >= 4) window.clearInterval(id);
    }, 55);
    return () => window.clearInterval(id);
  }, [value, reduced]);
  return <>{frame ?? value}</>;
}

// 古いパソコンの窓のような枠（タイトルバーつき）
export function Win({ title, children, className, live }: { title: string; children: ReactNode; className?: string; live?: boolean }) {
  return (
    <div className={`${b.window} ${className ?? ""}`}>
      <p className={b.bar} aria-hidden="true">
        <span>{title}</span>
        <span className={b.barDots}>
          <i />
          <i />
          <i />
        </span>
      </p>
      <div className={b.winBody} aria-live={live ? "polite" : undefined}>
        {children}
      </div>
    </div>
  );
}
