// コーヒー豆診断の共有画像（next/og）。結果ごとに2種類:
//   横長 1200×630（X・LINE などのリンクの画像）/ 縦長 1080×1920（インスタのストーリーズ用に保存する画像）
// 見た目は Figma 141:1256（横長）/ 141:1540（縦長）: 白い地に青い窓、結果の見出し・ドット絵。縦長には全ルートの木（自分は実線・ほかは点線）。
// 日本語の文字は Google Fonts から「使う文字だけ」を取り寄せて埋め込む（ビルド時に1回）。
// 取り寄せに失敗したときは、文字を出さずにドット絵とルートの図だけの画像にする（ビルドを止めない）。

import { ImageResponse } from "next/og";
import { NODES, RESULTS, getResult, pad2, routeTo, type NodeId } from "@/lib/shindan";
import { EDGES, PC, cellsAlong, dotsAlong, edgeKey, ownEdgeKeys, pcEdge, pcPos, squaresPath } from "@/lib/shindanRoute";
import { artPath } from "@/components/shindan/DotArt";
import { ART_COLS, ART_ROWS } from "@/lib/shindanArt";

const BLUE = "#0404fe";
const WHITE = "#ffffff";

type Font = { name: string; data: ArrayBuffer; weight: 400 | 700 | 900; style: "normal" };

async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/);
  if (!src) throw new Error(`font not found: ${family}`);
  const res = await fetch(src[1]);
  if (!res.ok) throw new Error(`font fetch failed: ${family}`);
  return res.arrayBuffer();
}

async function loadFonts(texts: { mincho: string; gothic: string; pixel: string }): Promise<Font[] | null> {
  try {
    const [mincho, gothic, pixel] = await Promise.all([
      googleFont("Zen Old Mincho", 900, texts.mincho),
      googleFont("Zen Kaku Gothic New", 700, texts.gothic),
      googleFont("Silkscreen", 400, texts.pixel),
    ]);
    return [
      { name: "Mincho", data: mincho, weight: 900, style: "normal" },
      { name: "Gothic", data: gothic, weight: 700, style: "normal" },
      { name: "Pixel", data: pixel, weight: 400, style: "normal" },
    ];
  } catch (e) {
    console.warn("[shindanOg] フォントを取り寄せられませんでした。文字なしの画像にします", e);
    return null;
  }
}

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

// ドット絵（SVG を画像にして貼る）
function artUri(no: number, color: string): string {
  const w = ART_COLS * 9,
    h = ART_ROWS * 9;
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${artPath(no)}" fill="${color}"/></svg>`);
}

// 全ルートの木（結果ページの ROUTE.MAP と同じ: 自分のルートは太い実線・ほかは点線。10通りの結果は小さな箱）
function routeUri(no: number): { uri: string; w: number; h: number } {
  const own = ownEdgeKeys(no);
  const ownNodes = new Set<string>(["Q1", ...[...own].map((k) => k.split(">")[1])]);
  let ghost = "",
    mine = "";
  for (const e of EDGES) {
    if (own.has(edgeKey(e))) mine += squaresPath(cellsAlong(pcEdge(e.from, e.to), PC.STEP), 6);
    else ghost += squaresPath(dotsAlong(pcEdge(e.from, e.to), PC.STEP), 3);
  }
  const NS = PC.NS;
  const targets: (NodeId | number)[] = [...(Object.keys(NODES) as NodeId[]), ...RESULTS.map((r) => r.no)];
  let boxes = "";
  for (const t of targets) {
    const [x, y] = pcPos(t);
    const by = typeof t === "number" ? y : y - NS / 2;
    const on = ownNodes.has(String(t));
    boxes += on
      ? `<rect x="${x - NS / 2}" y="${by}" width="${NS}" height="${NS}" fill="${BLUE}"/>`
      : `<rect x="${x - NS / 2 + 2}" y="${by + 2}" width="${NS - 4}" height="${NS - 4}" fill="${WHITE}" stroke="${BLUE}" stroke-width="4" stroke-dasharray="4 4"/>`;
  }
  const w = PC.W + 8,
    h = PC.LEAF_TOP + NS + 8;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${w} ${h}" width="${w}" height="${h}"><path d="${ghost}" fill="${BLUE}"/><path d="${mine}" fill="${BLUE}"/>${boxes}</svg>`;
  return { uri: svgUri(svg), w, h };
}

// 窓のタイトルバー
function Bar({ title, size }: { title: string; size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${size * 0.7}px ${size * 1.2}px`, background: BLUE, color: WHITE }}>
      <span style={{ fontFamily: "Pixel", fontSize: size, letterSpacing: size * 0.2 }}>{title}</span>
      <span style={{ display: "flex", gap: size * 0.4 }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: size * 0.7, height: size * 0.7, border: `${Math.max(2, size * 0.15)}px solid ${WHITE}` }} />
        ))}
      </span>
    </div>
  );
}

export async function createShindanImage(no: number, kind: "og" | "story"): Promise<ImageResponse> {
  const r = getResult(no);
  if (!r) throw new Error(`no result ${no}`);
  const title = `RESULT.TXT — NO.${pad2(no)}`;
  const crumbs = routeTo(no)
    .map((st) => NODES[st.node].choices[st.choice].short)
    .join(" > ");
  const fonts = await loadFonts({
    mincho: `${r.title}なかでも${r.country}がおすすめ`,
    gothic: `コーヒー豆診断｜あなたに合うのは${r.type}${crumbs}灯台の珈琲焙煎所mumu`,
    pixel: `${title}BEAN FINDER0123456789/.:mumucoffee-feel.comtoolsshindan`,
  });
  const art = artUri(no, BLUE);
  const route = routeUri(no);
  const story = kind === "story";
  const size = story ? { width: 1080, height: 1920 } : { width: 1200, height: 630 };
  const t = !!fonts; // 文字を出せるか
  // 長い見出し（「アフリカの浅〜中煎り」など）は「の」のあとで改行する
  const cut = r.title.indexOf("の") + 1;
  const titleLines = r.title.length > 8 && cut > 0 ? [r.title.slice(0, cut), r.title.slice(cut)] : [r.title];

  const texts = t ? (
    <div style={{ display: "flex", flexDirection: "column", gap: story ? 28 : 14 }}>
      <span style={{ fontFamily: "Gothic", fontSize: story ? 40 : 24 }}>あなたに合うのは</span>
      <span style={{ display: "flex", flexDirection: "column", fontFamily: "Mincho", fontSize: story ? 92 : 60, lineHeight: 1.2 }}>
        {titleLines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", fontFamily: "Mincho", fontSize: story ? 40 : 30 }}>
        なかでも
        <span style={{ fontSize: story ? 54 : 40, textDecoration: "underline", margin: "0 12px" }}>{r.country}</span>
        がおすすめ
      </span>
      <span style={{ fontFamily: "Gothic", fontSize: story ? 36 : 22 }}>{r.type}</span>
    </div>
  ) : null;

  const routeW = 800; // 縦長の画像の本文の幅に合わせる
  const body = story ? (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "64px 72px 56px", flex: 1 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art} width={560} height={445} alt="" />
      <div style={{ display: "flex", width: "100%" }}>{texts}</div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={route.uri} width={routeW} height={(route.h * routeW) / route.w} alt="" />
        {t && <span style={{ fontFamily: "Gothic", fontSize: 28 }}>{crumbs}</span>}
      </div>
    </div>
  ) : (
    <div style={{ display: "flex", alignItems: "center", gap: 40, padding: "36px 52px", flex: 1 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
        {texts}
        {t && <span style={{ fontFamily: "Gothic", fontSize: 18 }}>{crumbs}</span>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art} width={360} height={286} alt="" />
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: story ? 56 : 28, background: WHITE, color: BLUE }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, border: `${story ? 6 : 4}px solid ${BLUE}`, boxShadow: `${story ? 18 : 12}px ${story ? 18 : 12}px 0 ${BLUE}`, background: WHITE }}>
          {t ? <Bar title={title} size={story ? 30 : 18} /> : <div style={{ display: "flex", height: story ? 64 : 40, background: BLUE }} />}
          {body}
        </div>
        {t && (
          <div style={{ display: "flex", flexDirection: story ? "column" : "row", alignItems: story ? "center" : "stretch", gap: 10, justifyContent: "space-between", marginTop: story ? 48 : 18, fontSize: story ? 28 : 16 }}>
            <span style={{ fontFamily: "Gothic" }}>コーヒー豆診断｜灯台の珈琲焙煎所mumu</span>
            <span style={{ fontFamily: "Pixel" }}>mumucoffee-feel.com/tools/shindan</span>
          </div>
        )}
      </div>
    ),
    { ...size, fonts: fonts ?? undefined }
  );
}
