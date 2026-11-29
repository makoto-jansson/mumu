"use client";

// 簡単レシピ（ボタンで選ぶ）— 器具・杯数・濃さ・焙煎度から答えを出し、手順タイマーで淹れる
// 見た目の正本は Figma「PC｜分量計算 案2（ドット）」111:769 /「スマホ｜…」125:299。計算は src/lib/brew.ts。

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  DEVICES,
  STRENGTHS,
  ROASTS,
  MAX_CUPS,
  DEFAULT_STATE,
  DARK_DEFAULT,
  makeRecipe,
  stateFromQuery,
  stateToQuery,
  type BrewState,
  type Roast,
} from "@/lib/brew";
import { PixelButton, PixelLink } from "./PixelPill";
import BrewTimer from "./Timer";
import { Flip, track, useInitialSearch, useReducedMotion } from "./shared";
import b from "./brew.module.css";

export type ToolBean = { slug: string; name: string; roastShort: string; roast: Roast; url: string };

export default function EasyTool({ beans, active }: { beans: ToolBean[]; active: boolean }) {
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
    if (!inited || !active) return;
    const q = stateToQuery(st) + (bean ? `&b=${bean}` : "");
    window.history.replaceState(null, "", `${window.location.pathname}?${q}`);
    if (!touched.current) return;
    const id = window.setTimeout(
      () => track("brew_calc", { device: st.device, cups: st.cups, strength: st.strength, roast: st.roast }),
      800
    );
    return () => window.clearTimeout(id);
  }, [st, bean, inited, active]);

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

      <BrewTimer
        id="timer"
        steps={recipe.steps}
        end={recipe.end}
        endLabel={recipe.endLabel}
        sig={`${st.device}|${st.cups}|${st.strength}|${st.roast}`}
        lead="スタートを押すと、次にやることを順番に案内します。画面を見ながら注ぐだけです。"
        onStart={() => track("brew_timer_start", { device: st.device, roast: st.roast, mode: "easy" })}
      />
    </>
  );
}
