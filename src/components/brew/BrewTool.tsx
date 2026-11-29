"use client";

// 分量計算ツールの本体（入力・答えのカード・手順タイマー）
// 見た目の正本は Figma「PC｜分量計算 案2（ドット）」111:769 /「スマホ｜分量計算 案2（ドット）」125:299。
// 仕様は docs/brew-tool.md。計算は src/lib/brew.ts。

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  DEVICES,
  STRENGTHS,
  ROASTS,
  MAX_CUPS,
  DEFAULT_STATE,
  DARK_DEFAULT,
  makeRecipe,
  mmss,
  stepIndexAt,
  stateFromQuery,
  stateToQuery,
  type BrewState,
  type Roast,
} from "@/lib/brew";
import { PixelButton, PixelLink } from "./PixelPill";
import b from "./brew.module.css";

export type ToolBean = { slug: string; name: string; roastShort: string; roast: Roast; url: string };

const BLOCKS = 24; // 進み具合のマスの数

// GA4（GTM経由）へ送る。本番ドメインでだけ GTM が読まれるので、ほかでは何もしない
function track(event: string, params: Record<string, string | number> = {}) {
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
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false
  );
}

// URL の ?d=…（表示したあとに一度だけ読む。サーバーでは null）
const noSubscribe = () => () => {};
function useInitialSearch() {
  return useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => null
  );
}

// 数字がパラパラと切り替わる（数コマだけ別の数字を見せてから止まる）
function Flip({ value, reduced }: { value: string; reduced: boolean }) {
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

export default function BrewTool({ beans }: { beans: ToolBean[] }) {
  const [st, setSt] = useState<BrewState>(DEFAULT_STATE);
  const [bean, setBean] = useState<string | null>(null);
  const [inited, setInited] = useState(false);
  const touched = useRef(false);
  const reduced = useReducedMotion();

  // URL の条件で開く（ブックマーク用）。静的なページのまま、表示したあとに一度だけ読む
  const search = useInitialSearch();
  if (search !== null && !inited) {
    const q = new URLSearchParams(search);
    setInited(true);
    setSt(stateFromQuery(q));
    const bq = q.get("b");
    if (bq && beans.some((x) => x.slug === bq)) setBean(bq);
  }

  // 条件を URL に残し、ユーザーが触ったときだけ計測を送る（連打は最後の1回だけ）
  useEffect(() => {
    if (!inited) return;
    const q = stateToQuery(st) + (bean ? `&b=${bean}` : "");
    window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
    if (!touched.current) return;
    const id = window.setTimeout(
      () => track("brew_calc", { device: st.device, cups: st.cups, strength: st.strength, roast: st.roast }),
      800
    );
    return () => window.clearTimeout(id);
  }, [st, bean, inited]);

  const update = (patch: Partial<BrewState>) => {
    touched.current = true;
    setSt((s) => ({ ...s, ...patch }));
  };
  // 焙煎度が変わるとき、濃さも合わせる: 深煎りにしたら1:12（mumuのマンデリンの淹れ方）、
  // 深煎りをやめたら深煎り向きの濃さは標準に戻す。そのあとは自分で変えられる
  const withRoast = (s: BrewState, roast: Roast): BrewState => {
    if (roast === s.roast) return s;
    const darkStrength = STRENGTHS.find((x) => x.id === s.strength)?.dark;
    if (roast === "dark" && !darkStrength) return { ...s, roast, strength: DARK_DEFAULT };
    if (roast !== "dark" && darkStrength) return { ...s, roast, strength: "standard" };
    return { ...s, roast };
  };
  const pickRoast = (roast: Roast) => {
    touched.current = true;
    setSt((s) => withRoast(s, roast));
    const cur = beans.find((x) => x.slug === bean);
    if (cur && cur.roast !== roast) setBean(null);
  };
  const pickBean = (x: ToolBean) => {
    touched.current = true;
    if (bean === x.slug) {
      setBean(null);
      return;
    }
    setBean(x.slug);
    setSt((s) => withRoast(s, x.roast));
  };

  const recipe = useMemo(() => makeRecipe(st), [st]);
  const isAero = st.device === "aero";
  const cups = isAero ? 1 : st.cups;
  const device = DEVICES.find((d) => d.id === st.device)!;
  const curBean = beans.find((x) => x.slug === bean);

  // ---------- 手順タイマー ----------
  // sig＝どの条件のタイマーか。条件が変わったら、タイマーは最初に戻る
  const sig = `${st.device}|${st.cups}|${st.strength}|${st.roast}`;
  type Timer = { sig: string; startedAt: number | null; acc: number };
  const [timer, setTimer] = useState<Timer>({ sig, startedAt: null, acc: 0 });
  const [now, setNow] = useState(0);
  if (timer.sig !== sig) setTimer({ sig, startedAt: null, acc: 0 });
  const t: Timer = timer.sig === sig ? timer : { sig, startedAt: null, acc: 0 };
  const endMs = recipe.end * 1000;
  const running = t.startedAt !== null;
  const elapsed = Math.min(endMs, t.acc + (t.startedAt !== null ? Math.max(0, now - t.startedAt) : 0));

  useEffect(() => {
    if (t.startedAt === null) return;
    const startedAt = t.startedAt;
    const acc = t.acc;
    const id = window.setInterval(() => {
      const n = performance.now();
      setNow(n);
      if (acc + n - startedAt >= endMs) setTimer((p) => ({ ...p, startedAt: null, acc: endMs }));
    }, 100);
    return () => window.clearInterval(id);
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
  const idx = stepIndexAt(recipe.steps, sec);
  const done = elapsed >= endMs;
  const filled = Math.min(BLOCKS, Math.floor((elapsed / endMs) * BLOCKS));
  const cur = recipe.steps[idx];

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
    if (elapsed === 0) track("brew_timer_start", { device: st.device, roast: st.roast });
    const n = performance.now();
    setNow(n);
    setTimer((p) => ({ ...p, startedAt: n }));
  };
  const reset = () => setTimer({ sig, startedAt: null, acc: 0 });

  return (
    <>
      {/* ---------- 計算 ---------- */}
      <section className={b.calc} aria-label="分量を計算する">
        <div className={b.calcGrid}>
          <div className={b.inputs}>
            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>01</span>器具
              </legend>
              <div className={b.chips} role="radiogroup" aria-label="器具">
                {DEVICES.map((d) => (
                  <PixelButton key={d.id} role="radio" aria-checked={st.device === d.id} selected={st.device === d.id} onClick={() => update({ device: d.id })}>
                    {d.label}
                  </PixelButton>
                ))}
              </div>
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>02</span>杯数
              </legend>
              <div className={b.stepper}>
                <PixelButton size="circle" aria-label="1杯へらす" disabled={isAero || cups <= 1} onClick={() => update({ cups: Math.max(1, st.cups - 1) })}>
                  <span className={b.pm}>-</span>
                </PixelButton>
                <p className={b.cups} aria-live="polite">
                  <span className={b.cupsNum}>{cups}</span>杯
                </p>
                <PixelButton size="circle" aria-label="1杯ふやす" disabled={isAero || cups >= MAX_CUPS} onClick={() => update({ cups: Math.min(MAX_CUPS, st.cups + 1) })}>
                  <span className={b.pm}>+</span>
                </PixelButton>
              </div>
              <p className={b.note}>{isAero ? "エアロプレスは1回で1杯です" : "1杯＝粉15g・湯240ml（mumuのいつもの量）"}</p>
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>03</span>濃さ
              </legend>
              <div className={b.chips} role="radiogroup" aria-label="濃さ">
                {STRENGTHS.filter((s) => !isAero || s.aeroGram !== null).map((s) => {
                  const on = st.strength === s.id || (isAero && s.id === "strong" && st.strength.startsWith("dark"));
                  return (
                    <PixelButton key={s.id} role="radio" aria-checked={on} selected={on} onClick={() => update({ strength: s.id })}>
                      <span className={b.two}>
                        {s.label}
                        <span className={b.sub}>{isAero ? `${s.aeroGram}g` : `1:${s.ratio}`}</span>
                      </span>
                    </PixelButton>
                  );
                })}
              </div>
              {!isAero && <p className={b.note}>1:11・1:12は深煎り向き。mumuのマンデリンは1:12で淹れることが多いです。</p>}
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>04</span>焙煎度
              </legend>
              <p className={b.note}>
                {st.device === "drip" ? "焙煎度で、湯温とタイマーの手順が変わります。" : "この器具では、焙煎度で手順は変わりません。"}
              </p>
              <div className={b.chips} role="radiogroup" aria-label="焙煎度">
                {ROASTS.map((r) => (
                  <PixelButton key={r.id} role="radio" aria-checked={st.roast === r.id} selected={st.roast === r.id} onClick={() => pickRoast(r.id)}>
                    {r.label}
                  </PixelButton>
                ))}
              </div>
              {beans.length > 0 && (
                <>
                  <p className={b.note}>mumuの豆から選ぶ（焙煎度が自動で入ります）</p>
                  <div className={b.chips}>
                    {beans.map((x) => (
                      <PixelButton key={x.slug} aria-pressed={bean === x.slug} selected={bean === x.slug} onClick={() => pickBean(x)}>
                        {x.name}（{x.roastShort}）
                      </PixelButton>
                    ))}
                  </div>
                </>
              )}
            </fieldset>
          </div>

          {/* 答えのカード */}
          <div className={`${b.window} ${reduced ? "" : b.reveal}`} key={reduced ? "r" : "a"}>
            <p className={b.bar} aria-hidden="true">
              <span>RECIPE.TXT</span>
              <span className={b.barDots}>
                <i />
                <i />
                <i />
              </span>
            </p>
            <div className={b.winBody} aria-live="polite">
              <p className={b.summary}>{recipe.summary}</p>
              <dl className={b.big}>
                <div>
                  <dt>粉</dt>
                  <dd>
                    <span className={b.num}>
                      <Flip value={String(recipe.gram)} reduced={reduced} />
                    </span>
                    <span className={b.unit}>G</span>
                  </dd>
                </div>
                <div>
                  <dt>湯</dt>
                  <dd>
                    <span className={b.num}>
                      <Flip value={recipe.water.value} reduced={reduced} />
                    </span>
                    <span className={recipe.water.unit === "ml" ? b.unit : b.unitJa}>{recipe.water.unit === "ml" ? "ML" : recipe.water.unit}</span>
                  </dd>
                </div>
              </dl>
              <dl className={b.details}>
                {recipe.details.map((d) => (
                  <div key={d.key}>
                    <dt>{d.key}</dt>
                    <dd>
                      <span className={b.detailValue}>{d.value}</span>
                      {d.note && <span className={b.detailNote}>{d.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={b.spoon}>スプーンで量るなら：付属スプーンのすり切り1杯は、およそ8〜12g。お使いのスプーンを一度だけ量っておくと安心です。</p>
              <div className={b.actions}>
                <PixelLink size="l" selected href="#timer">
                  手順タイマーで淹れる <span aria-hidden="true">↓</span>
                </PixelLink>
                <Link href={device.column} className={b.textLink}>
                  {device.label}の淹れ方をくわしく <span aria-hidden="true">→</span>
                </Link>
                {curBean && (
                  <a href={curBean.url} target="_blank" rel="noopener" className={b.textLink} onClick={() => track("brew_bean_click", { bean: curBean.slug })}>
                    {curBean.name}をショップで見る <span aria-hidden="true">↗</span>
                    <span className={b.srOnly}>（新しいタブで開きます）</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 手順タイマー ---------- */}
      <section className={b.timer} id="timer" aria-labelledby="timer-title">
        <div className={b.timerGrid}>
          <div className={b.timerHead}>
            <p className={b.label} aria-hidden="true">
              Timer
            </p>
            <h2 id="timer-title" className={b.h2}>
              手順タイマー
            </h2>
            <p className={b.lead}>スタートを押すと、次にやることを順番に案内します。画面を見ながら注ぐだけです。</p>
          </div>

          <div className={b.window}>
            <p className={b.bar} aria-hidden="true">
              <span>TIMER.APP</span>
              <span className={b.barDots}>
                <i />
                <i />
                <i />
              </span>
            </p>
            <div className={b.winBody}>
              <div className={b.now}>
                <p className={`${b.clock} ${running && !reduced ? b.blink : ""}`} aria-label={`経過 ${Math.floor(sec)}秒`}>
                  {mmss(sec).split(":")[0]}
                  <span className={b.colon}>:</span>
                  {mmss(sec).split(":")[1]}
                </p>
                <div className={b.nowText} aria-live="polite">
                  <p className={b.stepNo}>{done ? "DONE" : `STEP ${idx + 1}/${recipe.steps.length}`}</p>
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
                {recipe.steps.map((s, i) => (
                  <li key={`${st.device}-${st.roast}-${i}`} className={`${i === idx && !done ? b.stepActive : ""} ${i === idx && running && !reduced ? b.stepFlash : ""}`}>
                    <span className={b.stepIdx}>{i + 1}</span>
                    <span className={b.stepBody}>
                      <span className={b.stepName}>{s.title}</span>
                      <span className={b.stepDesc}>{s.text}</span>
                    </span>
                    <span className={b.stepAt}>{`${Math.floor(s.at / 60)}:${String(s.at % 60).padStart(2, "0")}`}</span>
                  </li>
                ))}
              </ol>
              <p className={b.endLabel}>{recipe.endLabel}</p>
              <div className={b.controls}>
                <PixelButton size="s" selected onClick={toggle} disabled={done}>
                  {running ? "一時停止" : elapsed > 0 && !done ? "つづける" : "スタート"}
                </PixelButton>
                <PixelButton size="s" onClick={reset} disabled={elapsed === 0}>
                  最初から
                </PixelButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
