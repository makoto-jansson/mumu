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
const note = (t?: string) => (t ? `<p class="${f.note}">${esc(t)}</p>` : "");

// ---------- 目盛り（1列に並ぶ段階。基準の範囲を枠で示す） ----------
export function scale(o: {
  title?: string;
  steps: { label: string; color: string }[];
  base?: { from: number; to: number; label: string }; // 0始まりの段の番号（両端を含む）
  ends: [string, string];
  note?: string;
}): string {
  const n = o.steps.length;
  const cells = o.steps
    .map(
      (s) =>
        `<div class="${f.scaleStep}"><span class="${f.scaleSwatch}" style="background:${s.color}"></span><span class="${f.scaleLabel}">${esc(s.label)}</span></div>`
    )
    .join("");
  const base = o.base
    ? `<span class="${f.scaleBase}" style="grid-column:${o.base.from + 1} / ${o.base.to + 2}"><span class="${f.pill}">${esc(o.base.label)}</span></span>`
    : "";
  return `<div class="${f.fig}">${title(o.title)}
<div class="${f.scale}" style="--n:${n}">${base}<div class="${f.scaleSteps}">${cells}</div></div>
<p class="${f.scaleEnds}"><span>← ${esc(o.ends[0])}</span><span>${esc(o.ends[1])} →</span></p>${note(o.note)}</div>`;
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

// ---------- 原稿の絵だけを切り出す（器具の絵など、HTML では描けない部分） ----------
// 原稿の SVG の表示範囲（viewBox）を絵の部分に絞り、文字は消す。番号（①など）だけ残すときは keep で返す。
// 消した文字の内容は、図の HTML 側に大きな文字で書き直す。
type SvgText = { x: number; y: number; text: string };
export function drawing(
  orig: string,
  o: {
    viewBox: string;
    keep?: (t: SvgText) => { text: string; size?: number } | null; // 残す文字（大きさも変えられる）
    dropRect?: (attrs: string) => boolean; // 消す四角（文字だけの箱など）
    maxWidth?: number; // PC での最大幅（px）
  }
): string {
  const svg = orig.match(/<svg\b[\s\S]*?<\/svg>/i)?.[0];
  if (!svg) return "";
  let out = svg.replace(/viewBox="[^"]*"/i, `viewBox="${o.viewBox}"`);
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
  return `<div class="${f.drawing}"${mw}>${out}</div>`;
}

// ---------- 比べる（2〜4列。スマホは2列か1列） ----------
export type CompareItem = {
  visual?: string; // 絵（HTML）。drawing() で切り出した絵などは列の上にまとめて置くこと
  mark?: string; // 名前の上の札
  name: string;
  lead?: string; // 名前のすぐ下の太字のひとこと
  lines?: string[]; // 説明（1要素＝1行）
  strong?: string[]; // 太字の要点
  foot?: string; // 下の小さな添え書き
};
export function compare(o: {
  title?: string;
  top?: string; // 列の上にまたがって置く絵（drawing の出力）
  items: CompareItem[];
  note?: string;
  noteStrong?: boolean;
  mobileCols?: 1 | 2;
}): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.col}">${it.visual ?? ""}<div class="${f.colBody}">${pillOrSpace(it.mark)}<span class="${f.colName}">${esc(it.name)}</span>${it.lead ? `<span class="${f.colStrong}">${esc(it.lead)}</span>` : ""}${lines(it.lines, f.colLines)}${lines(it.strong, f.colStrong)}${it.foot ? `<span class="${f.colFoot}">${esc(it.foot)}</span>` : ""}</div></div>`
    )
    .join("");
  const noteHtml = o.note ? `<p class="${o.noteStrong ? f.noteStrong : f.note}">${esc(o.note)}</p>` : "";
  return `<div class="${f.fig}">${title(o.title)}${o.top ?? ""}<div class="${f.cols}" style="--n:${o.items.length}" data-m="${o.mobileCols ?? (o.items.length === 3 ? 1 : 2)}">${items}</div>${noteHtml}</div>`;
}

// ---------- 手順（番号つきで左から右へ。スマホは上から下へ） ----------
export function steps(o: { title?: string; items: { name: string; sub?: string }[]; note?: string }): string {
  const items = o.items
    .map(
      (it, i) =>
        `<div class="${f.step}"><span class="${f.stepNo}">${String(i + 1).padStart(2, "0")}</span><span class="${f.stepName}">${esc(it.name)}</span>${it.sub ? `<span class="${f.stepSub}">${esc(it.sub)}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.steps}" style="--n:${o.items.length}">${items}</div>${note(o.note)}</div>`;
}

// ---------- 要素が集まって結果になる（4つの要素 → 結果） ----------
export function converge(o: { title?: string; items: { name: string; sub?: string }[]; result: string }): string {
  const items = o.items
    .map(
      (it) =>
        `<div class="${f.factor}"><span class="${f.factorName}">${esc(it.name)}</span>${it.sub ? `<span class="${f.factorSub}">${esc(it.sub)}</span>` : ""}</div>`
    )
    .join("");
  return `<div class="${f.fig}">${title(o.title)}<div class="${f.factors}" style="--n:${o.items.length}">${items}</div><div class="${f.convergeArrow}" aria-hidden="true">↓</div><p class="${f.convergeResult}"><span class="${f.pill}">${esc(o.result)}</span></p></div>`;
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
  return `<div class="${f.fig}"><p class="${f.treeRoot}"><span class="${f.pill}">${esc(o.root)}</span></p><div class="${f.cols}" style="--n:${o.branches.length}" data-m="1">${br}</div>${o.foot ? `<p class="${f.noteStrong}">${esc(o.foot)}</p>` : ""}</div>`;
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
