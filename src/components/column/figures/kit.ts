// 記事の図（描き直し版）の部品 — HTML の文字列を返す
//
// 2026-11-28 段階2。原稿の SVG 図は横長の画面に小さな文字を並べた作りで、スマホでは文字が
// 6〜7px 相当になり読めなかった。描き直す図は HTML で組み、文字はページの文字と同じ大きさで
// 折り返す。本文は HTML 文字列として差し込むので（豆のカードと同じ方式）、部品も文字列で返す。
//
// 図の型（サイトのトンマナ）:
// - 題は明朝900、数字は Playfair 900、ラベルはゴシック。線は2px、色は青・白・淡い青
// - コーヒーそのもの（粉・抽出液）は焙煎の茶色の濃淡で描く（2026-11-28 ユーザー指示）
// - 窓はトップの絵と同じアーチ形
//
// 箇条書きの要素（ul/li）は本文の箇条書きの指定（点・字下げ）がかかるので使わず、div で組む。
// 文字は図の定義（registry.ts）に書いた自前のものだけを使うが、念のためすべてエスケープする。

import f from "./figure.module.css";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// コーヒーの濃さの茶色（濃い → 薄い）。原稿の図のグラデーション #3a2214 → #d9be93 を5段に分けた
export const COFFEE = ["#3a2214", "#5e3c22", "#8a5a2b", "#b38b5e", "#d9be93"] as const;

const title = (t?: string) => (t ? `<p class="${f.title}">${esc(t)}</p>` : "");
// 文の中の改行（\n）は <br> にする
const note = (t?: string) => (t ? `<p class="${f.note}">${esc(t).replace(/\n/g, "<br>")}</p>` : "");
// 注意書き（やけど・危険など。赤で出す）
const warn = (t?: string) => (t ? `<p class="${f.noteWarn}">${esc(t)}</p>` : "");
// 丸い番号（絵の上の番号と、説明の番号をそろえる）
const badge = (n?: string) => (n ? `<span class="${f.badge}">${esc(n)}</span>` : "");

// ---------- 目盛り（1列に並ぶ段階。基準の範囲を枠で示す） ----------
export function scale(o: {
  title?: string;
  // dot: 色の帯の代わりに、その大きさ（px）の丸を置く（挽き目の粒の大きさなど）
  steps: { label: string; color: string; sub?: string; dot?: number }[];
  base?: { from: number; to: number; label: string }; // 0始まりの段の番号（両端を含む）
  ends?: [string, string];
  note?: string;
}): string {
  const n = o.steps.length;
  const cells = o.steps
    .map((s) => {
      const mark = s.dot
        ? `<span class="${f.scaleDotBox}"><span class="${f.scaleDot}" style="background:${s.color};width:${s.dot}px;height:${s.dot}px"></span></span>`
        : `<span class="${f.scaleSwatch}" style="background:${s.color}"></span>`;
      // 和文のラベルは数字用の書体（Playfair）ではなく明朝で出す
      const jp = /[^\x00-\x7f]/.test(s.label) ? ' data-jp=""' : "";
      return `<div class="${f.scaleStep}">${mark}<span class="${f.scaleLabel}"${jp}>${esc(s.label)}</span>${s.sub ? `<span class="${f.scaleSub}">${esc(s.sub).replace(/\n/g, "<br>")}</span>` : ""}</div>`;
    })
    .join("");
  const base = o.base
    ? `<span class="${f.scaleBase}" style="grid-column:${o.base.from + 1} / ${o.base.to + 2}"><span class="${f.pill}">${esc(o.base.label)}</span></span>`
    : "";
  return `<div class="${f.fig}">${title(o.title)}
<div class="${f.scale}" style="--n:${n}"${o.base ? ' data-base=""' : ""}>${base}<div class="${f.scaleSteps}">${cells}</div></div>
${o.ends ? `<p class="${f.scaleEnds}"><span>← ${esc(o.ends[0])}</span><span>${esc(o.ends[1])} →</span></p>` : ""}${note(o.note)}</div>`;
}

// ---------- 量の比べ（1マスを単位にして、何マスぶんかで量を見せる） ----------
export function units(o: {
  title?: string;
  rows: { label: string; value: string; sub?: string; count: number; color: string }[];
  note?: string;
}): string {
  const max = Math.max(...o.rows.map((r) => r.count));
  const rows = o.rows
    .map((r) => {
      const cells = Array.from({ length: r.count }, () => `<span style="background:${r.color}"></span>`).join("");
      return `<div class="${f.unitRow}"><span class="${f.unitLabel}">${esc(r.label)}</span><span class="${f.unitValue}">${esc(r.value)}${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span><span class="${f.unitTrack}" style="--max:${max}" aria-hidden="true">${cells}</span></div>`;
    })
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.units}">${rows}</div>${note(o.note)}</div>`;
}

// ---------- カップの比べ（アーチの窓に、コーヒーの濃さを茶色の濃淡で入れて並べる） ----------
export function cups(o: {
  title?: string;
  items: { name: string; value: string; sub?: string; color: string; mark?: string }[];
  note?: string;
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.cup}">${it.mark ? `<span class="${f.pill}">${esc(it.mark)}</span>` : `<span class="${f.pillSpace}"></span>`}<span class="${f.cupWindow}" aria-hidden="true"><span style="background:${it.color}"></span></span><span class="${f.cupName}">${esc(it.name)}</span><span class="${f.cupValue}">${esc(it.value)}</span>${it.sub ? `<span class="${f.cupSub}">${esc(it.sub)}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.cups}" style="--n:${o.items.length}">${items}</div>${note(o.note)}</div>`;
}

// 複数行の文（配列の1要素＝1行）
const lines = (ls: string[] | undefined, cls: string) =>
  ls && ls.length ? `<span class="${cls}">${ls.map(esc).join("<br>")}</span>` : "";
const pillOrSpace = (mark?: string) => (mark ? `<span class="${f.pill}">${esc(mark)}</span>` : "");

// ---------- リソ版画風の質感（2026-11-29 ユーザーが手描き風4案から選んだD） ----------
// 定規で引いたような均一な線とべた塗りは「機械で出した絵」に見えるので、
// 線を少し太く・淡い塗りを少し濃くし、粒の残るインクの質感（SVGフィルター）をかける。
// 文字・defs（矢印の先など）は質感の外に置く（文字が欠けて読めなくなるため）。
const RISO_FILL: Record<string, string> = { "#eef0ff": "#c9ccff" };
let risoSeq = 0;
// 粒の抜け方: 不透明度 = offset − slope × ノイズ（ノイズは平均0.5前後）。新しく描いた太い絵は既定値（平均0.55＝しっかりかすれる）、
// 元の図から切り出した細い線の絵は slope 2・offset 1.9（平均0.9＝線の青を保ち、ところどころ抜ける）
export const risoFilter = (id: string, slope = 1.8, offset = 1.45) =>
  `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -${slope} ${offset}" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`;
function riso(svg: string): string {
  const open = svg.match(/^<svg\b[^>]*>/i)?.[0];
  if (!open) return svg;
  let body = svg.slice(open.length).replace(/<\/svg>\s*$/i, "");
  // 文字と defs は取り出して、質感の外に置く
  const keepOut: string[] = [];
  body = body.replace(/<defs\b[\s\S]*?<\/defs>|<text\b[\s\S]*?<\/text>/gi, (m) => {
    keepOut.push(m);
    return "";
  });
  body = body
    .replace(/stroke-width="([\d.]+)"/gi, (_m, w: string) => `stroke-width="${Math.max(1.8, Number(w) * 1.5).toFixed(1)}"`)
    // 淡い塗りを少し濃く。ただし四角（rect）は背景や枠のことが多いので元の淡さのまま
    .replace(/<(path|ellipse|circle|polygon)\b[^>]*>/gi, (tag) =>
      tag.replace(/fill="(#[0-9a-fA-F]{6})"/i, (m, c: string) => {
        const to = RISO_FILL[c.toLowerCase()];
        return to ? `fill="${to}"` : m;
      })
    );
  const id = `riso-d${++risoSeq}`;
  const defs = keepOut.filter((m) => /^<defs/i.test(m)).join("");
  const texts = keepOut.filter((m) => /^<text/i.test(m)).join("");
  return `${open}<defs>${risoFilter(id, 2, 1.9)}</defs>${defs}<g filter="url(#${id})">${body}</g>${texts}</svg>`;
}

// ---------- 原稿の絵だけを切り出す（器具の絵など、HTML では描けない部分） ----------
// 原稿の SVG の表示範囲（viewBox）を絵の部分に絞り、文字は消す。番号（①など）だけ残すときは keep で返す。
// 消した文字の内容は、図の HTML 側に大きな文字で書き直す。
// pins: 絵の上に HTML で重ねる番号・文字。位置は元の SVG の座標で指定する。絵が縮んでも番号と文字は
// ページの文字の大きさのままなので、スマホでも読める（SVG の中の文字は絵と一緒に縮んでしまう）。
type SvgText = { x: number; y: number; text: string };
export type Pin = { x: number; y: number; no?: string; text?: string; align?: "start" | "end" | "middle"; color?: string };
export function drawing(
  orig: string,
  o: {
    viewBox: string;
    keep?: (t: SvgText) => { text: string; size?: number } | null; // 残す文字（大きさも変えられる）
    dropRect?: (attrs: string) => boolean; // 消す四角（文字だけの箱など）
    maxWidth?: number; // 最大幅（px）
    pins?: Pin[];
    plain?: boolean; // true のときはリソ版画風の質感をかけない（元の線のまま）
  }
): string {
  const svg = orig.match(/<svg\b[\s\S]*?<\/svg>/i)?.[0];
  if (!svg) return "";
  let out = svg.replace(/viewBox="[^"]*"/i, `viewBox="${o.viewBox}"`);
  if (!o.plain) out = riso(out);
  out = out.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi, (_all, attrs: string, inner: string) => {
    const num = (k: string) => Number(attrs.match(new RegExp(`\\b${k}="([\\d.-]+)"`))?.[1] ?? 0);
    const kept = o.keep?.({ x: num("x"), y: num("y"), text: inner.replace(/<[^>]+>/g, "").trim() });
    if (!kept) return "";
    const a = kept.size ? attrs.replace(/\sfont-size="[^"]*"/i, "") + ` font-size="${kept.size}"` : attrs;
    return `<text${a}>${esc(kept.text)}</text>`;
  });
  if (o.dropRect) out = out.replace(/<rect\b([^>]*)\/?>/gi, (all, attrs: string) => (o.dropRect!(attrs) ? "" : all));
  out = out.replace(/<svg\b/i, '<svg aria-hidden="true"');
  const mw = o.maxWidth ? ` style="max-width:${o.maxWidth}px"` : "";
  const [vx, vy, vw, vh] = o.viewBox.split(/\s+/).map(Number);
  const pins = (o.pins ?? [])
    .map((p) => {
      const pos = `left:${(((p.x - vx) / vw) * 100).toFixed(2)}%;top:${(((p.y - vy) / vh) * 100).toFixed(2)}%`;
      if (p.no) return `<span class="${f.pin}" style="${pos}${p.color ? `;background:${p.color}` : ""}">${esc(p.no)}</span>`;
      const color = p.color ? `;color:${p.color}` : "";
      return `<span class="${f.pinText}" data-a="${p.align ?? "middle"}" style="${pos}${color}">${esc(p.text ?? "")}</span>`;
    })
    .join("");
  return `<div class="${f.drawing}"${mw}>${out}${pins}</div>`;
}

// ---------- 比べる（2〜4列。スマホは2列か1列） ----------
export type CompareItem = {
  visual?: string; // 絵（HTML）。drawing() で切り出した絵などは列の上にまとめて置くこと
  mark?: string; // 名前の上の札
  no?: string; // 名前の前の丸い番号
  name: string;
  lead?: string; // 名前のすぐ下の太字のひとこと
  lines?: string[]; // 説明（1要素＝1行）
  strong?: string[]; // 太字の要点
  more?: string[]; // 太字の要点のあとに続ける説明
  foot?: string; // 下の小さな添え書き
};
export function compare(o: {
  title?: string;
  intro?: string; // 題のすぐ下に置く一文
  lineLegend?: { label: string; color: string; dashed?: boolean }[]; // 線の凡例（グラフの線の種類）
  top?: string; // 列の上にまたがって置く絵（drawing の出力）
  items: CompareItem[];
  ends?: [string, string]; // 列の下に、左右の端の意味を添える（左の列 ← → 右の列）
  note?: string;
  noteStrong?: boolean;
  warn?: string;
  mobileCols?: 1 | 2;
  list?: boolean; // PC でも1列にして「絵｜文」を縦に並べる（5つ並ぶときなど）
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.col}">${it.visual ?? ""}<div class="${f.colBody}">${pillOrSpace(it.mark)}<span class="${f.colName}">${badge(it.no)}${esc(it.name)}</span>${it.lead ? `<span class="${f.colStrong}">${esc(it.lead)}</span>` : ""}${lines(it.lines, f.colLines)}${lines(it.strong, f.colStrong)}${lines(it.more, f.colLines)}${it.foot ? `<span class="${f.colFoot}">${esc(it.foot)}</span>` : ""}</div></div>`
    )
    .join("");
  const noteHtml = o.note ? `<p class="${o.noteStrong ? f.noteStrong : f.note}">${esc(o.note)}</p>` : "";
  const ends = o.ends
    ? `<p class="${f.scaleEnds}"><span>← ${esc(o.ends[0])}</span><span>${esc(o.ends[1])} →</span></p>`
    : "";
  const lineLegend = o.lineLegend
    ? `<p class="${f.legend}">${o.lineLegend
        .map(
          (l) =>
            `<span class="${f.legendItem}"><span class="${f.legendLine}" style="border-top:3px ${l.dashed ? "dashed" : "solid"} ${l.color}"></span>${esc(l.label)}</span>`
        )
        .join("")}</p>`
    : "";
  return `<div class="${f.fig}">${title(o.title)}${o.intro ? `<p class="${f.intro}">${esc(o.intro)}</p>` : ""}${lineLegend}${o.top ?? ""}<div class="${f.cols}" style="--n:${o.items.length}" data-m="${o.list ? 1 : (o.mobileCols ?? (o.items.length === 3 ? 1 : 2))}"${o.list ? ' data-list=""' : ""}>${items}</div>${ends}${noteHtml}${warn(o.warn)}</div>`;
}

// ---------- 手順（番号つきで左から右へ。スマホは上から下へ） ----------
export function steps(o: {
  title?: string;
  items: { name: string; sub?: string }[];
  note?: string;
  warn?: string;
  goal?: string; // 手順の先にあるもの（札で出す）
  noteStrong?: string;
  pcCols?: number; // PC で1行に並べる数（多いときは折り返す）
}): string {
  const items = o.items
    .map(
      (it, i) =>
        `<div class="${f.step}"><span class="${f.stepNo}">${String(i + 1).padStart(2, "0")}</span><span class="${f.stepName}">${esc(it.name)}</span>${it.sub ? `<span class="${f.stepSub}">${esc(it.sub).replace(/\n/g, "<br>")}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.steps}" style="--n:${Math.min(o.items.length, o.pcCols ?? 99)}"${o.pcCols ? ` data-wrap="${o.pcCols}"` : ""}>${items}</div>${o.goal ? `<div class="${f.convergeArrow}" aria-hidden="true">↓</div><p class="${f.convergeResult}"><span class="${f.pill}">${esc(o.goal)}</span></p>` : ""}${o.noteStrong ? `<p class="${f.noteStrong}">${esc(o.noteStrong)}</p>` : ""}${note(o.note)}${warn(o.warn)}</div>`;
}

// ---------- 要素が集まって結果になる（4つの要素 → 結果） ----------
export function converge(o: {
  title?: string;
  items: { name: string; sub?: string }[];
  result: string;
  resultSub?: string;
  pcCols?: number; // PC で1行に並べる数（要素の名前が長いときに折り返す）
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.factor}"><span class="${f.factorName}">${esc(it.name)}</span>${it.sub ? `<span class="${f.factorSub}">${esc(it.sub)}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.factors}" style="--n:${Math.min(o.items.length, o.pcCols ?? 99)}">${items}</div><div class="${f.convergeArrow}" aria-hidden="true">↓</div><p class="${f.convergeResult}"><span class="${f.pill}">${esc(o.result)}</span></p>${o.resultSub ? `<p class="${f.convergeSub}">${esc(o.resultSub)}</p>` : ""}</div>`;
}

// ---------- 1本の軸の上の位置（PC は横、スマホは縦の軸） ----------
export function spectrum(o: {
  title?: string;
  ends: [string, string];
  stops: string; // 軸の帯のグラデーションの色（CSS。スマホは上→下、PC は左→右に塗る）
  points: { at: number; name: string; sub?: string; color?: string }[]; // at: 0〜100（%）
  note?: string;
}): string {
  const pts = o.points
    .map(
      (p, i) =>
        `<div class="${f.specPt}" style="--at:${p.at}%" data-side="${i % 2 ? "b" : "a"}" data-edge="${p.at < 18 ? "s" : p.at > 82 ? "e" : ""}"><span class="${f.specDot}" style="background:${p.color ?? "var(--mumu-blue)"}"></span><span class="${f.specText}"><span class="${f.specName}">${esc(p.name)}</span>${p.sub ? `<span class="${f.specSub}">${esc(p.sub)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.spec}" data-n="${o.points.length}"><span class="${f.specEnd}" data-end="s">${esc(o.ends[0])}</span><div class="${f.specAxis}"><span class="${f.specBand}" style="--stops:${o.stops}"></span>${pts}</div><span class="${f.specEnd}" data-end="e">${esc(o.ends[1])}</span></div>${note(o.note)}</div>`;
}

// ---------- 2本の軸の地図（縦横の十字の上に位置を置く） ----------
export function matrix(o: {
  title?: string;
  x: [string, string]; // 左, 右
  y: [string, string]; // 上, 下
  points: { x: number; y: number; name: string; sub?: string; color?: string }[]; // 0〜100（%）
  note?: string;
}): string {
  const pts = o.points
    .map(
      (p) =>
        `<div class="${f.mxPt}" style="--x:${p.x}%;--y:${p.y}%" data-flip="${p.x > 50 ? "1" : ""}" data-up="${p.y > 70 ? "1" : ""}"><span class="${f.specDot}" style="background:${p.color ?? "var(--mumu-blue)"}"></span><span class="${f.specText}"><span class="${f.specName}">${esc(p.name)}</span>${p.sub ? `<span class="${f.specSub}">${esc(p.sub)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.mx}"><span class="${f.mxLabel}" data-pos="t">${esc(o.y[0])}</span><div class="${f.mxPlot}">${pts}</div><span class="${f.mxLabel}" data-pos="b">${esc(o.y[1])}</span><span class="${f.mxX}"><span>← ${esc(o.x[0])}</span><span>${esc(o.x[1])} →</span></span></div>${note(o.note)}</div>`;
}

// ---------- 断面（入れ子の層）と、その説明 ----------
export function rings(o: { title?: string; layers: { name: string; desc?: string; color: string }[] }): string {
  // 外側から内側へ入れ子にする
  const nest = o.layers.reduceRight(
    (inner, l) => `<span class="${f.ring}" style="background:${l.color}">${inner}</span>`,
    ""
  );
  const legend = o.layers
    .map(
      (l, i) =>
        `<div class="${f.ringItem}"><span class="${f.ringNo}">${String(i + 1).padStart(2, "0")}</span><span class="${f.ringSwatch}" style="background:${l.color}"></span><span class="${f.ringText}"><span class="${f.colName}">${esc(l.name)}</span>${l.desc ? `<span class="${f.colLines}">${esc(l.desc)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.rings}"><div class="${f.ringArt}" aria-hidden="true">${nest}</div><div class="${f.ringLegend}">${legend}</div></div></div>`;
}

// ---------- 層の比べ（アーチの窓に、上から順に層を積む） ----------
export function layers(o: {
  title?: string;
  legend: { label: string; color: string }[]; // 上の層から
  items: { name: string; lines?: string[]; parts: number[] }[]; // parts: legend と同じ順の量
}): string {
  const legend = o.legend
    .map((l) => `<span class="${f.legendItem}"><span class="${f.legendSwatch}" style="background:${l.color}"></span>${esc(l.label)}</span>`)
    .join("");
  const items = o.items
    .map((it) => {
      const bands = it.parts
        .map((p, i) => `<span style="flex-grow:${p};background:${o.legend[i].color}"></span>`)
        .join("");
      return `<div class="${f.layerItem}"><span class="${f.layerWindow}" aria-hidden="true">${bands}</span><span class="${f.layerText}"><span class="${f.cupName}">${esc(it.name)}</span>${lines(it.lines, f.cupSub)}</span></div>`;
    })
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<p class="${f.legend}">${legend}</p><div class="${f.layerItems}" style="--n:${o.items.length}">${items}</div></div>`;
}

// ---------- 分担の表（行ごとに、手順のどこを誰が受け持つか） ----------
export function share(o: {
  title?: string;
  legend: [string, string]; // [塗り（機械など）, 点線（人など）]
  rows: { name: string; cells: { name: string; sub?: string; other?: boolean }[] }[];
  noteStrong?: string;
  note?: string;
}): string {
  const legend = `<p class="${f.legend}"><span class="${f.legendItem}"><span class="${f.legendSwatch}" data-k="a"></span>${esc(o.legend[0])}</span><span class="${f.legendItem}"><span class="${f.legendSwatch}" data-k="b"></span>${esc(o.legend[1])}</span></p>`;
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.shareRow}"><p class="${f.shareName}">${esc(r.name)}</p><div class="${f.shareCells}">${r.cells
          .map(
            (c) =>
              `<div class="${f.shareCell}" data-k="${c.other ? "b" : "a"}"><span class="${f.stepName}">${esc(c.name)}</span>${c.sub ? `<span class="${f.stepSub}">${esc(c.sub)}</span>` : ""}</div>`
          )
          .join("")}</div></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}${legend}${rows}${o.noteStrong ? `<p class="${f.noteStrong}">${esc(o.noteStrong)}</p>` : ""}${note(o.note)}</div>`;
}

// ---------- 分かれ道（1つの問い → 条件ごとの答え） ----------
export function tree(o: {
  title?: string;
  root: string;
  branches: { when: string[]; answer: string; answerSub?: string; traits?: string[] }[];
  foot?: string;
}): string {
  const br = o.branches
    .map(
      (b) =>
        `<div class="${f.branch}"><span class="${f.branchWhen}">${b.when.map(esc).join("<br>")}</span><span class="${f.branchArrow}" aria-hidden="true">↓</span><span class="${f.branchAnswer}"><span class="${f.colName}">${esc(b.answer)}</span>${b.answerSub ? `<span class="${f.colLines}">${esc(b.answerSub)}</span>` : ""}</span>${lines(b.traits, f.colLines)}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<p class="${f.treeRoot}"><span class="${f.pill}">${esc(o.root)}</span></p><div class="${f.cols}" style="--n:${o.branches.length}" data-m="1">${br}</div>${o.foot ? `<p class="${f.noteStrong}">${esc(o.foot)}</p>` : ""}</div>`;
}

// ---------- 容量の目安（窓の水位＋容量ごとの棒） ----------
export function capacity(o: {
  full: string; // 満水の線の説明
  use: string; // 実用量の説明
  useLevel: number; // 実用量の水位（%）
  warn: string[]; // 窓の下の注意
  tableTitle: string;
  rows: { cap: string; cups: string; w: number }[]; // w: 棒の長さ（%）
  notes: string[];
}): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.capRow}"><span class="${f.capCap}">${esc(r.cap)}</span><span class="${f.capBar}"><span style="width:${r.w}%"></span></span><span class="${f.capCups}">${esc(r.cups)}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}"><div class="${f.capWrap}"><div class="${f.capGauge}"><span class="${f.capWindow}" aria-hidden="true"><span class="${f.capFull}"></span><span class="${f.capWater}" style="height:${o.useLevel}%"></span></span><span class="${f.capLabels}"><span class="${f.capWarn}">${esc(o.full)}</span><span class="${f.colStrong}">${esc(o.use)}</span><span class="${f.colLines}">${o.warn.map(esc).join("<br>")}</span></span></div><div class="${f.capTable}"><p class="${f.colName}">${esc(o.tableTitle)}</p>${rows}${o.notes.map((n) => `<p class="${f.capNote}">${esc(n)}</p>`).join("")}</div></div></div>`;
}

// ---------- 泡のきめ（丸い窓にミルクの泡の模様） ----------
export const foam = (kind: "fine" | "coarse") =>
  `<span class="${f.foam}" data-k="${kind}" aria-hidden="true"></span>`;

// ---------- 横棒（項目ごとの強さ。数値は出さず、長さだけで傾向を見せる） ----------
export function bars(o: {
  title?: string;
  rows: { label: string; value: number; color: string }[];
  noteStrong?: string;
  note?: string;
}): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.barRow}"><span class="${f.barLabel}">${esc(r.label)}</span><span class="${f.barTrack}" aria-hidden="true"><span style="width:${r.value}%;background:${r.color}"></span></span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.bars}">${rows}</div>${o.noteStrong ? `<p class="${f.noteStrong}">${esc(o.noteStrong)}</p>` : ""}${note(o.note)}</div>`;
}

// 「乾燥（完全）」のような括弧の補足は、狭い箱で途中から折れないよう改行して小さく出す
const paren = (t: string) => {
  const m = t.match(/^(.+?)(（.+）)$/);
  return m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(t);
};

// ---------- 2本の手順の比べ（PC は行ごとに左から右、スマホは列ごとに上から下） ----------
// 段の数はどの行も同じにすること（スマホで横の段がそろうように）
export function flows(o: {
  title?: string;
  rows: { name: string; steps: { name: string; sub?: string; hot?: boolean }[] }[];
  noteStrong?: string;
  note?: string;
}): string {
  const s = o.rows[0]?.steps.length ?? 0;
  const cells = o.rows
    .map(
      (r) =>
        `<p class="${f.flowName}">${esc(r.name)}</p>` +
        r.steps
          .map(
            (st, i) =>
              `<span class="${f.flowStep}"${st.hot ? ' data-hot=""' : ""}${i === r.steps.length - 1 ? ' data-last=""' : ""}>${paren(st.name)}${st.sub ? `<small>${esc(st.sub)}</small>` : ""}</span>`
          )
          .join("")
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.flows}" style="--s:${s};--r:${o.rows.length}">${cells}</div>${o.noteStrong ? `<p class="${f.noteStrong}" data-hot="">${esc(o.noteStrong)}</p>` : ""}${note(o.note)}</div>`;
}

// ---------- 足し算（A ＋ B ＝ 結果） ----------
export function sum(o: {
  title?: string;
  parts: { name: string; lines: string[]; color?: string }[];
  result: { name: string[]; sub?: string };
}): string {
  const parts = o.parts
    .map(
      (p) =>
        `<div class="${f.sumPart}"${p.color ? ` style="--c:${p.color}"` : ""}><span class="${f.sumName}">${esc(p.name)}</span>${lines(p.lines, f.colLines)}</div>`
    )
    .join(`<span class="${f.sumOp}" aria-hidden="true">＋</span>`);
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.sum}">${parts}<span class="${f.sumOp}" aria-hidden="true">＝</span><div class="${f.sumResult}"><span class="${f.sumName}">${o.result.name.map(esc).join("<br>")}</span>${o.result.sub ? `<span class="${f.colLines}">${esc(o.result.sub)}</span>` : ""}</div></div></div>`;
}

// ---------- 割合の帯（全体を100として、内訳を1本の帯に） ----------
export function stack(o: {
  title?: string;
  rows: { label?: string; parts: { name: string; value: number; color: string }[] }[];
  note?: string;
}): string {
  const rows = o.rows
    .map((r) => {
      const bar = r.parts
        .map((p) => `<span style="flex-grow:${p.value};background:${p.color}"></span>`)
        .join("");
      const legend = r.parts
        .map((p) => `<span class="${f.legendItem}"><span class="${f.legendSwatch}" style="background:${p.color}"></span>${esc(p.name)}</span>`)
        .join("");
      return `<div class="${f.stackRow}">${r.label ? `<p class="${f.shareName}">${esc(r.label)}</p>` : ""}<span class="${f.stackBar}" aria-hidden="true">${bar}</span><p class="${f.legend}">${legend}</p></div>`;
    })
    .join("");
  return `<div class="${f.fig}">${title(o.title)}${rows}${note(o.note)}</div>`;
}

// ---------- 年表（PC は横の線、スマホは縦の線） ----------
// name: 年の下の太字（場所など）。mark: その点を塗り、札を付ける（なければ最後の点を塗る）
export function timeline(o: {
  title?: string;
  items: { when: string; name?: string; what: string; mark?: string }[];
  note?: string;
}): string {
  const anyMark = o.items.some((it) => it.mark);
  const items = o.items
    .map((it, i) => {
      const on = anyMark ? !!it.mark : i === o.items.length - 1;
      return `<div class="${f.tlItem}"${on ? ' data-now=""' : ""}><span class="${f.tlDot}" aria-hidden="true"></span>${it.mark ? `<span class="${f.pill}">${esc(it.mark)}</span>` : ""}<span class="${f.tlWhen}">${esc(it.when)}</span>${it.name ? `<span class="${f.colStrong}">${esc(it.name)}</span>` : ""}<span class="${f.colLines}">${esc(it.what)}</span></div>`;
    })
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.tl}" style="--n:${o.items.length}">${items}</div>${note(o.note)}</div>`;
}

// ---------- 番号つきの絵と、その説明（side: PC で絵と説明を左右に置く） ----------
export function parts(o: {
  title?: string;
  art: string; // drawing() の出力（番号は pins で重ねる）
  items: { no?: string; name: string; desc?: string }[];
  side?: boolean;
  cols?: 1 | 2; // スマホでの説明の列の数（PC は side でなければ pcCols 列）
  pcCols?: 2 | 4;
  noteStrong?: string;
  notes?: string[];
  warn?: string;
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.partItem}">${badge(it.no)}<span class="${f.partText}"><span class="${f.partName}">${esc(it.name)}</span>${it.desc ? `<span class="${f.colLines}">${esc(it.desc)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.parts}"${o.side ? ' data-side=""' : ""}>${o.art}<div class="${f.partList}" data-m="${o.cols ?? 1}" data-pc="${o.pcCols ?? 4}">${items}</div></div>${o.noteStrong ? `<p class="${f.noteStrong}">${esc(o.noteStrong)}</p>` : ""}${(o.notes ?? []).map(note).join("")}${warn(o.warn)}</div>`;
}

// ---------- 調整の向き（真ん中が今。困りごとに応じて左右へ） ----------
export function pivot(o: {
  top?: string;
  center: string;
  left: { dir: string; when: string };
  right: { dir: string; when: string };
}): string {
  const side = (s: { dir: string; when: string }, k: string) =>
    `<div class="${f.pivotSide}" data-k="${k}"><span class="${f.colLines}">${esc(s.when)}</span><span class="${f.pivotDir}">${esc(s.dir)}</span></div>`;
  return `<div class="${f.fig}">${o.top ? `<p class="${f.pivotTop}"><span class="${f.pill}">${esc(o.top)}</span></p>` : ""}<div class="${f.pivot}">${side(o.left, "l")}<div class="${f.pivotCenter}"><span class="${f.pivotDot}" aria-hidden="true"></span><span class="${f.colStrong}">${esc(o.center)}</span></div>${side(o.right, "r")}</div></div>`;
}

// ---------- 対応表（左の項目を、右のどこが受け持つか） ----------
export function mapping(o: { title?: string; rows: { from: string; to: string; sub?: string }[]; note?: string }): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.mapRow}"><span class="${f.mapFrom}">${esc(r.from)}</span><span class="${f.mapArrow}" aria-hidden="true">→</span><span class="${f.mapTo}"><span class="${f.colName}">${esc(r.to)}</span>${r.sub ? `<span class="${f.colLines}">${esc(r.sub)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.maps}">${rows}</div>${note(o.note)}</div>`;
}

// ---------- 系統（1つの根 → 枝。枝の下にさらに小枝） ----------
export function family(o: {
  root: string;
  groups: { name: string; sub?: string; kids?: string[]; kidsNote?: string }[];
  foot?: string;
}): string {
  const groups = o.groups
    .map(
      (g) =>
        `<div class="${f.famGroup}"><span class="${f.famName}"><span class="${f.colName}">${esc(g.name)}</span>${g.sub ? `<span class="${f.colLines}">${esc(g.sub)}</span>` : ""}</span>${
          g.kids
            ? `<span class="${f.famKids}">${g.kids.map((k) => `<span class="${f.famKid}">${esc(k)}</span>`).join("")}</span>${g.kidsNote ? `<span class="${f.colStrong}">${esc(g.kidsNote)}</span>` : ""}`
            : ""
        }</div>`
    )
    .join("");
  return `<div class="${f.fig}"><p class="${f.treeRoot}"><span class="${f.pill}">${esc(o.root)}</span></p><div class="${f.fam}" style="--n:${o.groups.length}">${groups}</div>${note(o.foot)}</div>`;
}

// ---------- 段（上ほど狭い山の形。標高の帯など。上の段から並べる） ----------
export function tiers(o: { title?: string; rows: { name: string; range?: string; sub?: string }[]; note?: string }): string {
  const n = o.rows.length;
  const rows = o.rows
    .map(
      (r, i) =>
        `<div class="${f.tier}" style="--w:${Math.round(100 - ((n - 1 - i) * 36) / Math.max(1, n - 1))}%"${i === 0 ? ' data-top=""' : ""}><span class="${f.colName}">${esc(r.name)}${r.range ? `<span class="${f.tierRange}">${esc(r.range)}</span>` : ""}</span>${r.sub ? `<span class="${f.colLines}">${esc(r.sub).replace(/\n/g, "<br>")}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.tiers}">${rows}</div>${note(o.note)}</div>`;
}

// ---------- 表（列ごとの比べを、行の項目で読む） ----------
export function table(o: { title?: string; cols: string[]; rows: { label: string; cells: string[] }[]; note?: string }): string {
  const head = `<span class="${f.tblCorner}"></span>` + o.cols.map((c) => `<span class="${f.tblHead}">${esc(c)}</span>`).join("");
  const body = o.rows
    .map(
      (r) =>
        `<span class="${f.tblLabel}">${esc(r.label)}</span>` + r.cells.map((c) => `<span class="${f.tblCell}">${esc(c)}</span>`).join("")
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.tbl}" style="--n:${o.cols.length}">${head}${body}</div>${note(o.note)}</div>`;
}

// ---------- 問いと選び方（問いごとに、条件 → 向いているもの） ----------
export function choices(o: {
  title?: string;
  rows: { q: string; options: { when: string; then: string }[] }[];
  note?: string;
}): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.chRow}"><p class="${f.shareName}">${esc(r.q)}</p><div class="${f.chOpts}" style="--n:${r.options.length}">${r.options
          .map((op) => `<div class="${f.chOpt}"><span class="${f.colLines}">${esc(op.when)}</span><span class="${f.colStrong}">→ ${esc(op.then)}</span></div>`)
          .join("")}</div></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}${rows}${note(o.note)}</div>`;
}

// ---------- 確かめる順（上から問い。「はい」なら答え、「いいえ」なら次の問いへ） ----------
export function checks(o: {
  items: { q: string; cause: string; action: string; warn?: boolean }[];
  foot?: string;
}): string {
  const items = o.items
    .map(
      (it, i) =>
        `<div class="${f.ckItem}"><p class="${f.ckQ}">${badge(String(i + 1))}${esc(it.q)}</p><div class="${f.ckYes}"${it.warn ? ' data-warn=""' : ""}><span class="${f.ckTag}">はい</span><span class="${f.ckText}"><span class="${f.colStrong}">${esc(it.cause)}</span><span class="${f.colLines}">→ ${esc(it.action)}</span></span></div></div>${
          i < o.items.length - 1 ? `<p class="${f.ckNo}">いいえ ↓</p>` : ""
        }`
    )
    .join("");
  return `<div class="${f.fig}">${items}${o.foot ? `<p class="${f.noteStrong}">${esc(o.foot)}</p>` : ""}</div>`;
}

// ---------- 時間配分（PC は横の帯、スマホは縦の表）。w は帯の長さの割合 ----------
export function schedule(o: {
  title?: string;
  items: { at: string; name: string; sub?: string; w: number }[];
  end: string; // 最後の時刻
  note?: string;
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.schItem}" style="--w:${it.w}"><span class="${f.schAt}">${esc(it.at)}</span><span class="${f.schBox}"><span class="${f.stepName}">${esc(it.name)}</span>${it.sub ? `<span class="${f.stepSub}">${esc(it.sub)}</span>` : ""}</span></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.sch}">${items}<span class="${f.schEnd}">${esc(o.end)}</span></div>${note(o.note)}</div>`;
}

// ---------- 3×3の区分け（縦横2本の物差しで、真ん中が目安の域） ----------
export function grid3(o: {
  yLabel: string; // 縦の物差しの名前
  xLabel: string; // 横の物差しの名前（下に）
  top: string;
  bottom: string;
  left: { name: string; sub?: string };
  right: { name: string; sub?: string };
  center: { name: string; lines?: string[] };
}): string {
  const side = (z: { name: string; sub?: string }, k: string) =>
    `<div class="${f.g3Side}" data-k="${k}"><span class="${f.colStrong}">${esc(z.name)}</span>${z.sub ? `<span class="${f.colLines}">${esc(z.sub)}</span>` : ""}</div>`;
  return `<div class="${f.fig}"><p class="${f.g3Y}">↑ ${esc(o.yLabel)}</p><div class="${f.g3}"><span class="${f.g3Edge}" data-k="t">${esc(o.top)}</span>${side(o.left, "l")}<div class="${f.g3Center}"><span class="${f.colName}">${esc(o.center.name)}</span>${lines(o.center.lines, f.colLines)}</div>${side(o.right, "r")}<span class="${f.g3Edge}" data-k="b">${esc(o.bottom)}</span></div><p class="${f.g3X}">${esc(o.xLabel)}</p></div>`;
}

// ---------- 軸の上の範囲（日数の軸に、行ごとの「この間」を帯で置く） ----------
// at / from / to は軸の左端からの割合（0〜100）
export function ranges(o: {
  title?: string;
  ticks: { at: number; label: string }[];
  marker?: { at: number; label: string }; // 縦の点線（発送の日など）
  rows: { label: string; from: number; to: number; text: string }[];
  note?: string;
}): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.rgRow}"><span class="${f.rgLabel}">${esc(r.label)}</span><span class="${f.rgTrack}"><span class="${f.rgBar}" style="left:${r.from}%;width:${r.to - r.from}%"></span><span class="${f.rgText}" style="--from:${r.from}%">${esc(r.text)}</span></span></div>`
    )
    .join("");
  const ticks = o.ticks
    .map((t, i) => `<span class="${f.rgTick}" style="left:${t.at}%" data-e="${i === 0 ? "s" : i === o.ticks.length - 1 ? "e" : ""}">${esc(t.label)}</span>`)
    .join("");
  const marker = o.marker
    ? `<span class="${f.rgMarker}" style="--a:${o.marker.at / 100}"></span><span class="${f.rgMarkerLabel}" style="--a:${o.marker.at / 100}">${esc(o.marker.label)}</span>`
    : "";
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.rg}"><div class="${f.rgPlot}">${marker}${rows}<div class="${f.rgRow}"><span class="${f.rgLabel}"></span><span class="${f.rgAxis}">${ticks}</span></div></div></div>${note(o.note)}</div>`;
}

// ---------- 大きさで見せる丸（豆の大きさの等級など。比べるの visual に使う） ----------
export const dot = (size: number, color: string = COFFEE[2]) =>
  `<span class="${f.dotBox}" aria-hidden="true"><span class="${f.dot}" style="width:${size}px;height:${size}px;background:${color}"></span></span>`;

// ---------- 項目と中身の一覧（ラベルの読み方など。左に項目、右に中身） ----------
export function defs(o: { title?: string; rows: { k: string; v: string }[]; note?: string }): string {
  const rows = o.rows
    .map((r) => `<span class="${f.defK}">${esc(r.k)}</span><span class="${f.defV}">${esc(r.v)}</span>`)
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.defs}">${rows}</div>${note(o.note)}</div>`;
}

// ---------- 水準の線と棒（グループごとに2本ほどの棒を並べ、点線の水準と比べる） ----------
// h と level.at は枠の高さに対する割合（0〜100）
export function levels(o: {
  title?: string;
  level: { label: string; at: number };
  groups: { title: string; bars: { label: string; h: number; color: string }[]; foot?: string }[];
  note?: string;
}): string {
  const groups = o.groups
    .map(
      (g) =>
        `<div class="${f.lvGroup}"><p class="${f.lvTitle}">${esc(g.title)}</p><div class="${f.lvPlot}" style="--lv:${o.level.at}%"><span class="${f.lvLine}"></span>${g.bars
          .map((b) => `<span class="${f.lvBar}"><span style="height:${b.h}%;background:${b.color}"></span></span>`)
          .join("")}</div><div class="${f.lvLabels}">${g.bars.map((b) => `<span>${esc(b.label)}</span>`).join("")}</div>${g.foot ? `<p class="${f.lvFoot}">${esc(g.foot)}</p>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<p class="${f.lvLegend}"><span class="${f.lvLegendLine}"></span>${esc(o.level.label)}</p><div class="${f.lvGroups}" style="--n:${o.groups.length}">${groups}</div>${note(o.note)}</div>`;
}

// ---------- つまみ（行ごとに、左の状態 → 右の状態。右へ回すほど強くなる） ----------
export function dials(o: { title?: string; rows: { label: string; left: string; right: string }[]; warn?: string }): string {
  const rows = o.rows
    .map(
      (r) =>
        `<div class="${f.dlRow}"><p class="${f.shareName}">${esc(r.label)}</p><span class="${f.dlTrack}" aria-hidden="true"></span><p class="${f.dlEnds}"><span>${esc(r.left)}</span><strong>${esc(r.right)}</strong></p></div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}${rows}${warn(o.warn)}</div>`;
}
