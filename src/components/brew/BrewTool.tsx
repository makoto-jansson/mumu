"use client";

// 分量計算ツールの入れ物 — 上のタブで「簡単レシピ」と「カスタマイズ」を切り替える
// 2つとも描いたままにして、見えていない方は隠す（切り替えても入力中の内容が消えないように）。
// URL: 簡単レシピ ?d=drip&c=1… / カスタマイズ ?mode=custom（共有リンクは &r=…）。仕様は docs/brew-tool.md。

import { useState } from "react";
import EasyTool, { type ToolBean } from "./EasyTool";
import CustomTool from "./CustomTool";
import { PixelButton } from "./PixelPill";
import { track, useInitialSearch } from "./shared";
import b from "./brew.module.css";

export type { ToolBean };
type Mode = "easy" | "custom";

export default function BrewTool({ beans }: { beans: ToolBean[] }) {
  const [mode, setMode] = useState<Mode>("easy");
  const [inited, setInited] = useState(false);
  const search = useInitialSearch();
  if (search !== null && !inited) {
    setInited(true);
    const q = new URLSearchParams(search);
    if (q.get("mode") === "custom" || q.has("r")) setMode("custom");
  }
  const pick = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    track("brew_mode", { mode: m });
  };

  return (
    <>
      <div className={b.tabs} role="tablist" aria-label="使い方">
        <PixelButton size="l" role="tab" id="tab-easy" aria-controls="panel-easy" aria-selected={mode === "easy"} selected={mode === "easy"} onClick={() => pick("easy")}>
          簡単レシピ
        </PixelButton>
        <PixelButton size="l" role="tab" id="tab-custom" aria-controls="panel-custom" aria-selected={mode === "custom"} selected={mode === "custom"} onClick={() => pick("custom")}>
          カスタマイズ
        </PixelButton>
      </div>
      <div id="panel-easy" role="tabpanel" aria-labelledby="tab-easy" hidden={mode !== "easy"}>
        <EasyTool beans={beans} active={mode === "easy"} />
      </div>
      <div id="panel-custom" role="tabpanel" aria-labelledby="tab-custom" hidden={mode !== "custom"}>
        <CustomTool active={mode === "custom"} />
      </div>
    </>
  );
}
