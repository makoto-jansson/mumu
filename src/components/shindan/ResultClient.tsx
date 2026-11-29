"use client";

// 結果の画面で、押して動く部分: RECIPE.TXT（器具を切り替えて、分量計算ツールをその条件で開く）と SHARE。
// 器具は質問にせず、ここで選ぶ（質問は結果に着くところで終わらせる。2026-11-29 実装時の判断・docs/shindan.md 5.）

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { DEVICES, STRENGTHS, makeRecipe, stateToQuery, type Device, type Roast, type Strength } from "@/lib/brew";
import { PixelButton, PixelLink } from "@/components/brew/PixelPill";
import { track } from "@/components/brew/shared";
import s from "./shindan.module.css";

const ROAST_LABEL: Record<Roast, string> = { light: "浅煎り", medium: "中煎り", dark: "深煎り" };

export function RecipeBox({ no, roast, strength }: { no: number; roast: Roast; strength: Strength }) {
  const [device, setDevice] = useState<Device>("drip");
  const st = STRENGTHS.find((x) => x.id === strength) ?? STRENGTHS[3];
  const recipe = makeRecipe({ device, cups: 1, strength, roast });
  const temp = recipe.details.find((d) => d.key === "湯温")?.value ?? "";
  const ratio = device === "aero" ? `粉${recipe.gram}g・湯は目盛り4` : `1:${st.ratio}（${st.label}）`;
  const href = `/tools/brew?${stateToQuery({ device, cups: 1, strength, roast })}`;
  return (
    <>
      <h3 className={s.h3}>このタイプの淹れ方</h3>
      <div className={s.devices} role="group" aria-label="器具">
        {DEVICES.map((d) => (
          <PixelButton key={d.id} size="s" selected={device === d.id} aria-pressed={device === d.id} onClick={() => setDevice(d.id)}>
            {d.label}
          </PixelButton>
        ))}
      </div>
      <dl className={s.recipe}>
        <div>
          <dt>焙煎度</dt>
          <dd>{ROAST_LABEL[roast]}</dd>
        </div>
        <div>
          <dt>{device === "aero" ? "分量" : "比率"}</dt>
          <dd>{ratio}</dd>
        </div>
        <div>
          <dt>湯温</dt>
          <dd>{temp}</dd>
        </div>
        <div>
          <dt>器具</dt>
          <dd>{DEVICES.find((d) => d.id === device)?.label}</dd>
        </div>
      </dl>
      <PixelLink size="l" poke href={href} className={s.wide} onClick={() => track("shindan_to_brew", { result: no, device })}>
        このレシピで分量を計算する
      </PixelLink>
    </>
  );
}

// Web Share が使えるか（表示したあとに一度だけ読む）
const noSubscribe = () => () => {};
function useCanShare() {
  return useSyncExternalStore(
    noSubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false
  );
}

export function ShareBox({ no, path, text }: { no: number; path: string; text: string }) {
  const canShare = useCanShare();
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const url = () => `${window.location.origin}${path}`;

  const shareNative = async () => {
    track("shindan_share", { result: no, method: "native" });
    try {
      await navigator.share({ title: "コーヒー豆診断", text, url: url() });
    } catch {
      // 閉じただけのときは何もしない
    }
  };
  const shareX = () => {
    track("shindan_share", { result: no, method: "x" });
    const q = new URLSearchParams({ text, url: url() });
    window.open(`https://x.com/intent/post?${q.toString()}`, "_blank", "noopener");
  };
  const copy = async () => {
    track("shindan_share", { result: no, method: "copy" });
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("このリンクをコピーしてください", url());
    }
  };
  // ストーリーズ用の縦長画像。スマホは端末の共有メニュー（写真に保存・インスタへ）、PCはダウンロード
  const saveStory = async () => {
    track("shindan_share", { result: no, method: "story" });
    setSaving(true);
    try {
      const res = await fetch(`${path}/story`);
      const blob = await res.blob();
      const name = `mumu-shindan-${String(no).padStart(2, "0")}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={s.share}>
      <p className={s.shareEn} aria-hidden="true">
        SHARE
      </p>
      <div className={s.shareButtons}>
        {canShare && (
          <PixelButton size="m" onClick={shareNative}>
            共有する
          </PixelButton>
        )}
        <PixelButton size="m" onClick={shareX}>
          Xで共有
        </PixelButton>
        <PixelButton size="m" onClick={copy} aria-live="polite">
          {copied ? "コピーしました" : "リンクをコピー"}
        </PixelButton>
        <PixelButton size="m" onClick={saveStory} disabled={saving}>
          {saving ? "画像を作っています…" : "ストーリーズ用の画像を保存"}
        </PixelButton>
      </div>
      <Link href="/tools/shindan" className={s.again}>
        ← もう一度診断する
      </Link>
    </div>
  );
}
