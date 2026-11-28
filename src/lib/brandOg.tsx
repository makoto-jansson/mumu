// ブランドOGP画像の生成（next/og・1200×630）。
// 2026-11-29 v3（青×白）に作り直し: 青い地に、ヘッダーのロゴと同じ「白いアーチの窓に灯台の線画」＋白い手書きロゴ。
// ★灯台の線画は色を変えない（窓の画像 public/og/og-arch.png は元の黒い線画を白い窓に入れただけ）。
// 文言はすべて手書き画像素材（白に塗った版）を使うためフォント読込は不要。
// ローカル画像は公式docs準拠で node:fs/promises により base64 data URI 化して埋め込む
// （呼び出し側ルートで runtime="nodejs" を明示。edgeバンドルでの fs 解決不能を回避）。

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// public配下の画像をdata URIに変換（プロジェクトルート基準、ネットワーク非依存）
async function dataUri(relPath: string, mime = "image/png"): Promise<string> {
  const base64 = await readFile(join(process.cwd(), relPath), "base64");
  return `data:${mime};base64,${base64}`;
}

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = "灯台の珈琲焙煎所 mumu";
export const OG_CONTENT_TYPE = "image/png";

export async function createBrandOg(): Promise<ImageResponse> {
  const [arch, tagline, script] = await Promise.all([
    dataUri("public/og/og-arch.png"), // 白いアーチの窓＋灯台の線画（330×412）
    dataUri("public/og/tagline-kasure-white.png"), // 灯台の珈琲焙煎所（401×47・白）
    dataUri("public/og/mumu-script-white.png"), // mumu 筆記体（611×100・白。共有画像は縮小されるので細い版でなく元の太さ）
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          background: "#0404fe",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={arch} width={330} height={412} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tagline} width={420} height={49} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={script} width={500} height={82} alt="" />
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
