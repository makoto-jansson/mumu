"use client";

// カスタマイズ（自分のレシピ）— 入力して、このブラウザに保存し、共有リンクで送れる。手順タイマーは簡単レシピと共通
// 見た目の正本は Figma「PC｜分量計算 カスタマイズ（案2）」127:813 /「スマホ｜…」128:1123。仕様は docs/brew-tool.md「10」。

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  CUSTOM_DEVICES,
  KINDS,
  MAX_STEPS,
  blankRecipe,
  decodeShare,
  deleteRecipe,
  encodeShare,
  formatTime,
  getSaved,
  getSavedServer,
  parseNum,
  ratioOf,
  saveRecipe,
  subscribeSaved,
  toTimer,
  type CustomRecipe,
  type CustomStep,
  type Kind,
} from "@/lib/customRecipe";
import { PixelButton, PixelLink } from "./PixelPill";
import BrewTimer from "./Timer";
import { Flip, Win, track, useInitialSearch, useReducedMotion } from "./shared";
import b from "./brew.module.css";

export default function CustomTool({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const saved = useSyncExternalStore(subscribeSaved, getSaved, getSavedServer);
  const [recipe, setRecipe] = useState<CustomRecipe>(blankRecipe);
  const [shared, setShared] = useState(false); // 共有リンクから開いたレシピか
  const [urlR, setUrlR] = useState<string | null>(null); // URL に残しておく共有の中身（触ったら消す）
  const [msg, setMsg] = useState("");
  const [shareUrl, setShareUrl] = useState(""); // コピーできなかったときに見せる
  const [inited, setInited] = useState(false);

  // 共有リンク（?mode=custom&r=…）から開いたら、そのレシピを読み込む。表示したあとに一度だけ
  const search = useInitialSearch();
  if (search !== null && !inited) {
    setInited(true);
    const r = new URLSearchParams(search).get("r");
    const got = r ? decodeShare(r) : null;
    if (got && r) {
      setRecipe(got);
      setShared(true);
      setUrlR(r);
    }
  }

  // このタブを開いている間は URL を ?mode=custom にしておく
  useEffect(() => {
    if (!inited || !active) return;
    window.history.replaceState(null, "", `${window.location.pathname}?mode=custom${urlR ? `&r=${urlR}` : ""}`);
  }, [inited, active, urlR]);

  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? "" : cur)), 3500);
  };
  const edit = (patch: Partial<CustomRecipe>) => {
    setUrlR(null);
    setRecipe((r) => ({ ...r, ...patch }));
  };
  const editStep = (i: number, patch: Partial<CustomStep>) => {
    setUrlR(null);
    setRecipe((r) => ({ ...r, steps: r.steps.map((s, k) => (k === i ? { ...s, ...patch } : s)) }));
  };
  const addStep = () =>
    setRecipe((r) => (r.steps.length >= MAX_STEPS ? r : { ...r, steps: [...r.steps, { at: "", kind: "注ぐ", ml: "", memo: "" }] }));
  const removeStep = (i: number) => setRecipe((r) => ({ ...r, steps: r.steps.filter((_, k) => k !== i) }));

  const onSave = () => {
    const rec = saveRecipe({ ...recipe, name: recipe.name.trim() || "わたしのレシピ" });
    if (!rec) {
      flash("このブラウザでは保存できません。共有リンクで残してください。");
      return;
    }
    setRecipe(rec);
    setShared(false);
    setUrlR(null);
    flash("保存しました（このブラウザだけ）");
    track("brew_recipe_save", { device: rec.device });
  };
  const onShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}?mode=custom&r=${encodeShare(recipe)}`;
    track("brew_recipe_share", { device: recipe.device });
    try {
      await navigator.clipboard.writeText(url);
      setShareUrl("");
      flash("共有リンクをコピーしました");
    } catch {
      setShareUrl(url);
    }
  };
  const onLoad = (r: CustomRecipe) => {
    setRecipe(r);
    setShared(false);
    setUrlR(null);
    track("brew_recipe_load", { device: r.device });
  };
  const onDelete = (r: CustomRecipe) => {
    if (!window.confirm(`「${r.name}」を消しますか？（元に戻せません）`)) return;
    deleteRecipe(r.id);
    if (recipe.id === r.id) setRecipe((cur) => ({ ...cur, id: "" }));
  };

  const tm = useMemo(() => toTimer(recipe), [recipe]);
  const sig = useMemo(() => tm.steps.map((s) => `${s.at}${s.title}${s.text}`).join("|") + tm.end, [tm]);
  const deviceLabel = CUSTOM_DEVICES.find((d) => d.id === recipe.device)?.label ?? "";
  const temp = parseNum(recipe.temp);

  return (
    <>
      <section className={b.calc} aria-label="自分のレシピを作る">
        <div className={b.calcGrid}>
          <div className={b.inputs}>
            {shared && <p className={b.sharedNote}>共有されたレシピです。「SAVE」で、このブラウザの一覧に入れられます。</p>}

            <div className={b.group}>
              <label className={b.legend} htmlFor="cr-name">
                <span className={b.no}>01</span>レシピ名
              </label>
              <input id="cr-name" className={b.field} value={recipe.name} maxLength={40} placeholder="わたしのレシピ" onChange={(e) => edit({ name: e.target.value })} />
            </div>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>02</span>器具
              </legend>
              <div className={b.chips} role="radiogroup" aria-label="器具">
                {CUSTOM_DEVICES.map((d) => (
                  <PixelButton key={d.id} role="radio" aria-checked={recipe.device === d.id} selected={recipe.device === d.id} onClick={() => edit({ device: d.id })}>
                    {d.label}
                  </PixelButton>
                ))}
              </div>
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>03</span>粉と湯
              </legend>
              <div className={b.fieldRow}>
                <label className={b.fieldLabel} htmlFor="cr-gram">
                  粉
                </label>
                <span className={b.unitField}>
                  <input id="cr-gram" className={`${b.field} ${b.fieldNum}`} inputMode="decimal" value={recipe.gram} maxLength={6} onChange={(e) => edit({ gram: e.target.value })} />
                  <span className={b.fieldUnit}>G</span>
                </span>
                <label className={b.fieldLabel} htmlFor="cr-water">
                  湯
                </label>
                <span className={b.unitField}>
                  <input id="cr-water" className={`${b.field} ${b.fieldNum} ${b.fieldWide}`} inputMode="decimal" value={recipe.water} maxLength={6} onChange={(e) => edit({ water: e.target.value })} />
                  <span className={b.fieldUnit}>ML</span>
                </span>
                <span className={b.ratio}>= {ratioOf(recipe)}</span>
              </div>
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>04</span>湯温と挽き目
              </legend>
              <div className={b.fieldRow}>
                <span className={b.unitField}>
                  <input aria-label="湯温" className={`${b.field} ${b.fieldNum}`} inputMode="decimal" value={recipe.temp} maxLength={6} onChange={(e) => edit({ temp: e.target.value })} />
                  <span className={b.fieldUnit}>℃</span>
                </span>
                <input aria-label="挽き目" className={`${b.field} ${b.fieldGrow}`} value={recipe.grind} maxLength={40} placeholder="例：中細・C40で22クリック" onChange={(e) => edit({ grind: e.target.value })} />
              </div>
            </fieldset>

            <fieldset className={b.group}>
              <legend className={b.legend}>
                <span className={b.no}>05</span>手順
              </legend>
              <p className={b.note}>時刻の順に並べ替えて、タイマーで案内します。合計の湯は空でも大丈夫です。時刻は「1:30」のように入れてください。</p>
              <div className={b.stepTable}>
                <div className={b.stepHead} aria-hidden="true">
                  <span>時刻</span>
                  <span>やること</span>
                  <span>合計の湯</span>
                  <span>メモ</span>
                  <span />
                </div>
                {recipe.steps.map((s, i) => (
                  <div className={b.stepRow} key={i}>
                    <input aria-label={`手順${i + 1}の時刻`} className={`${b.field} ${b.fieldNum} ${b.cAt}`} value={s.at} maxLength={8} placeholder="0:00" onChange={(e) => editStep(i, { at: e.target.value })} />
                    <span className={`${b.selectWrap} ${b.cKind}`}>
                      <select aria-label={`手順${i + 1}のやること`} className={b.field} value={s.kind} onChange={(e) => editStep(i, { kind: e.target.value as Kind })}>
                        {KINDS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </span>
                    <span className={`${b.unitField} ${b.cMl}`}>
                      <input aria-label={`手順${i + 1}の合計の湯`} className={`${b.field} ${b.fieldNum}`} inputMode="decimal" value={s.ml} maxLength={6} placeholder="-" onChange={(e) => editStep(i, { ml: e.target.value })} />
                      <span className={b.fieldUnit}>ML</span>
                    </span>
                    <input aria-label={`手順${i + 1}のメモ`} className={`${b.field} ${b.cMemo}`} value={s.memo} maxLength={40} placeholder="メモ" onChange={(e) => editStep(i, { memo: e.target.value })} />
                    <button type="button" className={`${b.rowDel} ${b.cDel}`} aria-label={`手順${i + 1}を消す`} onClick={() => removeStep(i)}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div>
                <PixelButton size="s" onClick={addStep} disabled={recipe.steps.length >= MAX_STEPS}>
                  + 手順をふやす
                </PixelButton>
              </div>
            </fieldset>

            <div className={b.group}>
              <label className={b.legend} htmlFor="cr-end">
                <span className={b.no}>06</span>できあがり（落としきる）
              </label>
              <input id="cr-end" className={`${b.field} ${b.fieldNum} ${b.fieldShort}`} value={recipe.end} maxLength={8} placeholder="2:30" onChange={(e) => edit({ end: e.target.value })} />
            </div>
          </div>

          <div className={b.rightCol}>
            <Win title="MYRECIPE.TXT" live>
              <p className={b.summary}>
                {recipe.name.trim() || "わたしのレシピ"}・{deviceLabel}
              </p>
              <dl className={b.big}>
                <div>
                  <dt>粉</dt>
                  <dd>
                    <span className={b.num}>
                      <Flip value={recipe.gram.trim() || "-"} reduced={reduced} />
                    </span>
                    <span className={b.unit}>G</span>
                  </dd>
                </div>
                <div>
                  <dt>湯</dt>
                  <dd>
                    <span className={b.num}>
                      <Flip value={recipe.water.trim() || "-"} reduced={reduced} />
                    </span>
                    <span className={b.unit}>ML</span>
                  </dd>
                </div>
              </dl>
              <dl className={b.details}>
                {[
                  ["比率", ratioOf(recipe)],
                  ["湯温", temp !== null ? `${temp}℃` : "-"],
                  ["挽き目", recipe.grind.trim() || "-"],
                  ["できあがり", formatTime(tm.end)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>
                      <span className={b.detailValue}>{v}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className={b.actions}>
                <PixelButton size="l" selected onClick={onSave}>
                  SAVE（保存）
                </PixelButton>
                <PixelButton size="m" onClick={onShare}>
                  共有リンクをコピー
                </PixelButton>
              </div>
              {msg && (
                <p className={b.msg} role="status">
                  {msg}
                </p>
              )}
              {shareUrl && (
                <label className={b.shareBox}>
                  <span>このリンクをコピーして送ってください</span>
                  <input className={b.field} readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
                </label>
              )}
              <PixelLink size="m" href="#timer-custom" className={b.timerLink}>
                手順タイマーで淹れる <span aria-hidden="true">↓</span>
              </PixelLink>
              <p className={b.spoon}>保存はこのブラウザだけです。別の端末へ移すときや人に送るときは、共有リンクを使ってください。ブラウザのデータを消すと、保存したレシピも消えます。</p>
            </Win>

            <Win title="SAVED.DAT">
              {saved.length === 0 ? (
                <p className={b.note}>まだ保存したレシピはありません。作ったレシピを「SAVE」すると、ここに並びます。</p>
              ) : (
                <ul className={b.savedList}>
                  {saved.map((r) => {
                    const on = r.id === recipe.id;
                    return (
                      <li key={r.id}>
                        <span className={b.savedName}>
                          {on && <span aria-hidden="true">&gt; </span>}
                          {r.name}
                          <span className={b.savedMeta}>
                            {r.gram}G / {r.water}ML ・ {ratioOf(r)}
                          </span>
                        </span>
                        <PixelButton size="s" selected={on} onClick={() => onLoad(r)} aria-label={`「${r.name}」を読み込む`}>
                          {on ? "表示中" : "読み込む"}
                        </PixelButton>
                        <button type="button" className={b.textBtn} onClick={() => onDelete(r)} aria-label={`「${r.name}」を消す`}>
                          消す
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div>
                <PixelButton size="s" onClick={() => onLoad(blankRecipe())}>
                  + 新しく作る
                </PixelButton>
              </div>
            </Win>
          </div>
        </div>
      </section>

      <BrewTimer
        id="timer-custom"
        steps={tm.steps}
        end={tm.end}
        endLabel={`${formatTime(tm.end)}でできあがり`}
        sig={sig}
        lead="カスタマイズしたレシピの手順で案内します。簡単レシピと同じタイマーです。"
        onStart={() => track("brew_timer_start", { device: recipe.device, mode: "custom" })}
      />
    </>
  );
}
