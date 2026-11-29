// 描き直した図の一覧 — 記事（slug）ごとに「何番目の図を、どの描き直し版に替えるか」
//
// 原稿（microCMS）の図は書き換えず、表示のときに中身（SVG）だけをここの HTML に差し替える。
// 図の下の説明文（figcaption）は原稿のものをそのまま使う。
// 安全のため、説明文に guard の文字が含まれているときだけ差し替える。原稿の図の並びや説明文が
// 変わったら差し替えずに元の図を出すので、図の内容と食い違うことはない（その時はここを直す）。
// 図の中の文字・数字は、元の図にあったものだけを使うこと（新しい事実を書き足さない）。
// 器具の絵など HTML で描けない部分は、元の SVG から drawing() で絵だけを切り出して使う（orig）。
//
// 並びは検索の表示・閲覧の多い順（2026-11-23 週次レポート）。

import {
  COFFEE,
  bars,
  capacity,
  checks,
  choices,
  compare,
  converge,
  cups,
  defs,
  dials,
  dot,
  drawing,
  family,
  flows,
  foam,
  grid3,
  layers,
  levels,
  mapping,
  matrix,
  parts,
  pivot,
  ranges,
  rings,
  scale,
  schedule,
  share,
  spectrum,
  stack,
  steps,
  sum,
  table,
  tiers,
  timeline,
  tree,
  units,
} from "./kit";
import type { Pin } from "./kit";

// 品種の色（記事をまたいでそろえる）: アラビカ＝青、ロブスタ＝中くらいの青、リベリカ＝淡い青
const ARABICA = "var(--mumu-blue)";
const ROBUSTA = "#8282fe";
const LIBERICA = "#c8c8ff";

export type FigureRedraw = { guard: string; html: (orig: string) => string };

// 絵の切り出しで、文字は全部消す
const noText = () => null;

// ---------- 新しく描いた絵（元の図の絵が分かりにくいもの） ----------
// 描き方はリソ版画風（線を減らし、粒の残るベタ）。2026-11-29 ユーザーが見本4通りからDを選び、横顔はD-2（淡い青の顔に青い矢印）。
// filter の id は記事内で重ならない名前にすること。
const RISO_FILTER = (id: string) =>
  `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 1.45" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`;

// アロマとフレーバー: 横顔（淡い青）とカップ。湯気は鼻先へ、顔の中の矢印は口からのどの奥を回って鼻へ
const ART_AROMA_FLAVOR = `<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg"><defs>${RISO_FILTER("riso-aroma")}</defs><g filter="url(#riso-aroma)">
<path fill="#c9ccff" d="M372 44 C352 46 344 62 344 80 L340 90 C338 96 330 104 324 110 C322 113 326 116 334 116 L336 122 C332 125 332 128 336 130 L340 133 C333 136 334 141 339 143 C341 150 338 156 342 162 C346 170 356 172 372 172 L392 180 L396 236 L456 236 C450 214 448 200 454 186 C474 166 482 140 480 112 C478 70 446 42 400 40 C390 40 380 42 372 44 Z"/>
<g fill="#0404fe" stroke="#0404fe"><ellipse cx="208" cy="219" rx="54" ry="6"/><path d="M172 170 h72 l-9 46 h-54 z"/><path d="M244 180 c18 0 18 22 -3 24" fill="none" stroke-width="5"/></g>
<ellipse cx="208" cy="171" rx="35" ry="6" fill="${COFFEE[2]}"/>
<g fill="none" stroke="${COFFEE[2]}" stroke-width="4" stroke-linecap="round"><path d="M196 160 C186 142 206 132 199 114 C194 100 210 90 230 92 C258 95 292 106 316 113"/><path d="M220 160 C212 144 232 136 226 120 C222 108 236 102 252 104 C274 107 298 114 314 119"/></g>
<path d="M309 108 l14 7 l-14 8 z" fill="${COFFEE[2]}"/>
<path d="M350 138 C374 148 398 144 400 124 C402 108 388 100 360 104" fill="none" stroke="#0404fe" stroke-width="4.5" stroke-linecap="round"/>
<path d="M364 96 l-15 9 l16 7 z" fill="#0404fe"/>
<circle cx="360" cy="84" r="2.6" fill="#0404fe"/>
</g></svg>`;

export const FIGURES: Record<string, Record<number, FigureRedraw>> = {
  // ---------- コーヒーの粉と湯の比率 ----------
  "coffee-water-ratio": {
    0: {
      guard: "数字が小さいほど濃く",
      html: () =>
        scale({
          title: "粉と湯の比率と、味の濃さ",
          steps: [
            { label: "1:14", color: COFFEE[0] },
            { label: "1:15", color: COFFEE[1] },
            { label: "1:16", color: COFFEE[2] },
            { label: "1:17", color: COFFEE[3] },
            { label: "1:18", color: COFFEE[4] },
          ],
          base: { from: 1, to: 2, label: "基準" },
          ends: ["濃い・しっかり", "薄い・すっきり"],
        }),
    },
    1: {
      guard: "粉1に対して湯16",
      html: () =>
        units({
          title: "1:16 を量で見ると",
          rows: [
            { label: "粉", value: "15g", sub: "（1）", count: 1, color: COFFEE[2] },
            { label: "湯", value: "240ml", sub: "（16）", count: 16, color: "var(--mumu-blue)" },
          ],
          note: "同じ「1」でも、湯は16倍の量になります",
        }),
    },
    2: {
      guard: "湯量を20〜30mlずつ動かすと",
      html: () =>
        cups({
          title: "粉は15gのまま、湯量で濃さを変える",
          items: [
            { name: "濃いめ", value: "210ml", sub: "約1:14", color: COFFEE[0] },
            { name: "標準", value: "240ml", sub: "1:16", color: COFFEE[1] },
            { name: "すっきり", value: "270ml", sub: "1:18", color: COFFEE[2] },
          ],
        }),
    },
  },

  // ---------- ミルクドリンク ----------
  "coffee-milk-drinks": {
    0: {
      guard: "3層の配分でドリンクの名前が変わります",
      // 層の量は元の図の高さ（フォーム／スチームミルク／エスプレッソ）
      html: () =>
        layers({
          legend: [
            { label: "フォーム", color: "#faf6ee" },
            { label: "スチームミルク", color: "#ece4d3" },
            { label: "エスプレッソ", color: COFFEE[0] },
          ],
          items: [
            { name: "カフェラテ", lines: ["ミルク多め・泡は薄く", "やさしい口当たり"], parts: [22.5, 102, 25.5] },
            { name: "カプチーノ", lines: ["3層がほぼ均等", "軽く香りが立つ"], parts: [50, 50, 50] },
            { name: "フラットホワイト", lines: ["ミルク多め・泡はごく薄い", "コーヒーの輪郭が濃い"], parts: [12, 108, 30] },
          ],
        }),
    },
    1: {
      guard: "エスプレッソ寄りからミルク寄りへ",
      // 位置は元の図の横位置（帯 24〜616 の中の割合）
      html: () =>
        spectrum({
          ends: ["エスプレッソが濃い", "ミルクが多い"],
          stops: "#3a2214, #a07d4e, #ece4d3",
          points: [
            { at: 9.5, name: "マキアート" },
            { at: 31.8, name: "カプチーノ" },
            { at: 55.1, name: "フラットホワイト" },
            { at: 75.3, name: "カフェラテ" },
            { at: 93.9, name: "カフェオレ" },
          ],
          note: "左ほどコーヒーが前に、右ほどミルクが前に出ます",
        }),
    },
    2: {
      guard: "泡が細かいほどなめらかに",
      html: () =>
        compare({
          items: [
            {
              visual: foam("fine"),
              name: "きめ細かい微細な泡",
              lines: ["なめらかで、ミルクと一体になる"],
              strong: ["ラテ・フラットホワイト向き"],
            },
            {
              visual: foam("coarse"),
              name: "空気を含んだ泡",
              lines: ["軽くふんわり、口の中でほどける"],
              strong: ["カプチーノ向き"],
            },
          ],
        }),
    },
  },

  // ---------- 産地の味の地図 ----------
  "coffee-region-flavor-map": {
    0: {
      guard: "この4つが重なって",
      html: () =>
        converge({
          title: "産地の味をつくる4つの要素",
          items: [
            { name: "緯度・気候", sub: "コーヒーベルト" },
            { name: "標高", sub: "寒暖差と密度" },
            { name: "品種", sub: "土地の在来種" },
            { name: "精製", sub: "洗う／乾かす" },
          ],
          result: "産地ごとの味の傾向へ",
        }),
    },
    1: {
      guard: "3地域のおおよその居場所",
      // 位置は元の図の十字の中心（320,186）からの距離を割合にしたもの
      html: () =>
        matrix({
          x: ["酸味が主役", "コクが主役"],
          y: ["華やか・軽やか", "重厚・アーシー"],
          points: [
            { x: 25.9, y: 26.4, name: "アフリカ", sub: "華やか・フルーティ／明るい酸" },
            { x: 52.7, y: 53.5, name: "中南米", sub: "バランス／ナッツ・チョコ", color: "#4343fe" },
            { x: 76.8, y: 81.3, name: "アジア太平洋", sub: "重厚・アーシー／低い酸", color: COFFEE[2] },
          ],
          note: "※位置は平均的な傾向の目安。同じ地域内でも豆ごとに大きく振れます。",
        }),
    },
    2: {
      guard: "mumuの焙煎での傾向",
      html: () =>
        spectrum({
          title: "mumuの2種を酸味⇔コクの軸に置くと",
          ends: ["酸味・華やか（アフリカ寄り）", "コク・重厚（アジア太平洋寄り）"],
          stops: `var(--mumu-blue), ${COFFEE[2]}`,
          points: [
            { at: 17.3, name: "エチオピア シダモ", sub: "浅煎り・華やかな酸" },
            { at: 84.6, name: "インドネシア マンデリン", sub: "深煎り・重厚なコク", color: COFFEE[2] },
          ],
        }),
    },
  },

  // ---------- 一杯のコーヒーができるまで ----------
  "coffee-production-process": {
    0: {
      guard: "栽培・収穫から抽出まで",
      html: () =>
        steps({
          title: "一杯のコーヒーができるまで",
          items: [
            { name: "栽培・収穫", sub: "実を摘む" },
            { name: "精製", sub: "種を取り出す" },
            { name: "生豆", sub: "乾かす・選ぶ" },
            { name: "焙煎", sub: "火で煎る" },
            { name: "挽く", sub: "砕く" },
            { name: "抽出", sub: "湯で溶かす" },
          ],
        }),
    },
    1: {
      guard: "コーヒーチェリーの断面",
      // 色は実そのものの色（元の図のまま）
      html: () =>
        rings({
          layers: [
            { name: "外皮（外果皮）", desc: "赤く色づく皮", color: "#d4380a" },
            { name: "果肉（パルプ）", desc: "甘い果肉と粘液質", color: "#d98b7e" },
            { name: "内果皮（パーチメント）", desc: "種を守る硬い殻", color: "#e9d9b8" },
            { name: "銀皮（シルバースキン）", desc: "薄い皮。焙煎で剥がれる", color: "#efe7d3" },
            { name: "生豆（種子）", desc: "ここが「豆」になる", color: "#8a9a5b" },
          ],
        }),
    },
    2: {
      guard: "代表的な精製方法",
      html: () =>
        compare({
          items: [
            { name: "ウォッシュド", lines: ["水で洗って果肉を除く"], strong: ["クリアですっきり"], foot: "— mumuのシダモ" },
            { name: "ナチュラル", lines: ["実ごと乾かす"], strong: ["果実味と甘みが強め"] },
            { name: "ハニー", lines: ["粘液を残して乾かす"], strong: ["その中間のバランス"] },
            { name: "スマトラ式", lines: ["半乾きで殻を外して乾かす"], strong: ["重く土のような独特の風味"], foot: "— mumuのマンデリン" },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- カリタ ----------
  "kalita-dripper-guide": {
    0: {
      guard: "台形とウェーブ",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "10 38 310 165", keep: noText }),
              name: "台形（扇形）タイプ",
              lines: ["底の細長い溝に、三つ穴が一列"],
            },
            {
              visual: drawing(orig, { viewBox: "320 38 310 165", keep: noText }),
              name: "ウェーブ（平底）タイプ",
              lines: ["平らな底に三つ穴＋波型ペーパー"],
            },
          ],
          note: "共通点：小さな三つの穴が、湯の落ちる速さを受け持つ",
          noteStrong: true,
          mobileCols: 2,
        }),
    },
    1: {
      guard: "湯だまりが時間をならし",
      // 絵の中の ①②③ の番号だけ残して大きくし、説明は下に並べる
      html: (orig) =>
        compare({
          title: "三つ穴×平底の断面（ウェーブ）",
          top: drawing(orig, {
            viewBox: "70 40 360 258",
            keep: (t) => (t.x < 120 && /^[①②③]$/.test(t.text) ? { text: t.text, size: 22 } : null),
            maxWidth: 420,
          }),
          items: [
            { name: "① 湯だまり", lines: ["注ぎのブレを時間でならす"] },
            { name: "② 均一な粉の層", lines: ["平底だから、湯がどこでも同じ深さで通る"] },
            { name: "③ 小さな三つ穴", lines: ["出る速さを器具が制限し、出口を3点に分散する"] },
          ],
        }),
    },
    2: {
      guard: "速さを決める主体が正反対",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "20 34 300 172", keep: noText }),
              name: "V60：注ぎ手が速さを決める",
              lines: ["大きな一つ穴＝湯を止めない"],
              strong: ["自由度が広い・注ぎが味に出る"],
            },
            {
              visual: drawing(orig, { viewBox: "320 34 300 172", keep: noText }),
              name: "カリタ式：構造が速さを決める",
              lines: ["小さな三つ穴＝湯だまりができる"],
              strong: ["再現しやすい・ブレに強い"],
            },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- コーヒーメーカー ----------
  "coffee-maker-guide": {
    0: {
      guard: "全自動と半自動で",
      html: () =>
        share({
          legend: ["機械が担う", "人がやる"],
          rows: [
            {
              name: "半自動（粉を入れるタイプ）",
              cells: [
                { name: "①豆を挽く", sub: "手挽き／別のミル", other: true },
                { name: "②湯を沸かす", sub: "温度の管理" },
                { name: "③蒸らす", sub: "機種によって有無" },
                { name: "④注いで抽出", sub: "湯の落とし方" },
              ],
            },
            {
              name: "全自動（ミル付き）",
              cells: [
                { name: "①豆を挽く", sub: "内蔵ミルが挽く" },
                { name: "②湯を沸かす", sub: "温度の管理" },
                { name: "③蒸らす", sub: "機種によって有無" },
                { name: "④注いで抽出", sub: "湯の落とし方" },
              ],
            },
          ],
          noteStrong: "違うのは①だけ。挽く工程を機械に渡すかどうかです",
          note: "②〜④はどちらも機械。ただし③の蒸らしは、機種によって有無が分かれます",
        }),
    },
    1: {
      guard: "湯の通し方が違えば",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "10 28 200 160", keep: noText, maxWidth: 220 }),
              name: "ドリップ式",
              lines: ["重力で湯を落とす", "3〜5分ほどかけて"],
            },
            {
              visual: drawing(orig, { viewBox: "220 28 200 160", keep: noText, maxWidth: 220 }),
              mark: "高い圧力",
              name: "エスプレッソ式",
              lines: ["圧力で押し出す", "20〜30秒ほどで"],
            },
            {
              visual: drawing(orig, { viewBox: "430 28 200 160", keep: noText, maxWidth: 220 }),
              name: "カプセル式",
              lines: ["カプセルに湯を通す", "粉量も挽き目も固定"],
            },
          ],
        }),
    },
    2: {
      guard: "任せたい範囲から逆算する",
      html: () =>
        tree({
          root: "どこまで機械に任せる？",
          branches: [
            {
              when: ["挽くところから任せたい", "朝の手数を減らしたい"],
              answer: "全自動（ミル付き）",
              answerSub: "ドリップ式が主流",
              traits: ["手間はいちばん少ない", "挽き目は機種の段階から"],
            },
            {
              when: ["粉を入れるだけでいい", "ミルは自分で選ぶ"],
              answer: "半自動ドリップ式",
              answerSub: "＋好きなミル",
              traits: ["手間は中くらい", "味の自由度が高い"],
            },
            {
              when: ["濃い一杯やラテも", "ミルクメニューを家で"],
              answer: "エスプレッソ式",
              answerSub: "半自動と全自動がある",
              traits: ["手入れの手数が増える", "置き場所も要確認"],
            },
          ],
          foot: "どの道を選んでも、豆の鮮度と挽き目が味の土台になります",
        }),
    },
  },

  // ---------- ドリップケトル ----------
  "drip-kettle-guide": {
    0: {
      guard: "注ぎ口が変わると粉への当たり方",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "0 32 320 222", keep: noText }),
              name: "やかん・広口のポット",
              lead: "湯が太く、速い",
              lines: ["粉の層が掘れて、湯の通り道が偏る"],
            },
            {
              visual: drawing(orig, { viewBox: "320 32 320 222", keep: noText }),
              name: "細口のドリップケトル",
              lead: "細く、一定",
              lines: ["狙った点に、置くように注げる"],
            },
          ],
          note: "沸かす力は同じ。違うのは、湯を「置く」精度です",
          noteStrong: true,
          mobileCols: 2,
        }),
    },
    1: {
      guard: "先端・カーブ・根元の3か所",
      // 右上の「数値の比較より…」の箱は消して、下に太字で書き直す
      html: (orig) =>
        compare({
          top: drawing(orig, {
            viewBox: "0 30 430 262",
            keep: (t) => {
              const m = t.text.match(/^[①②③]/);
              return m ? { text: m[0], size: 24 } : null;
            },
            dropRect: (a) => /\bx="446"/.test(a),
            maxWidth: 460,
          }),
          items: [
            { name: "① 先端の口径", lines: ["細いほど、湯は細く出る"] },
            { name: "② 首のカーブ", lines: ["湯の勢いをゆるめる"] },
            { name: "③ 注ぎ口の根元", lines: ["低い位置にあると、少し傾けただけで細く出る"] },
          ],
          note: "数値の比較より、傾けても一定に出るか。見るのはそこだけです。",
          noteStrong: true,
        }),
    },
    2: {
      guard: "実際に注げる量",
      // 水位・棒の長さは元の図の寸法から
      html: () =>
        capacity({
          full: "満水（ここまで入れない）",
          use: "7〜8割が実用量",
          useLevel: 69,
          warn: ["満水だと傾けた瞬間に", "湯がどっと出ます"],
          tableTitle: "満水容量と杯数の目安",
          rows: [
            { cap: "0.6〜0.7L", cups: "1〜2杯", w: 56 },
            { cap: "1.0L前後", cups: "2〜3杯", w: 81 },
            { cap: "1.2L前後", cups: "3〜4杯", w: 100 },
          ],
          notes: ["※1杯＝湯180ml＋蒸らし・リンス分で計算", "※湯1Lはおよそ1kg。総重量も確かめて"],
        }),
    },
  },
  // ===== 2026-11-29 第2弾（検索流入・表示の多い順） =====

  // ---------- マンデリン ----------
  "mandheling-coffee": {
    0: {
      guard: "アーシーな香りと重厚なコク",
      // 棒の長さは元の図の長さ（410 に対する割合）
      html: () =>
        bars({
          title: "マンデリンの風味の傾向",
          rows: [
            { label: "アーシー（土・森）", value: 90, color: "var(--mumu-blue)" },
            { label: "ハーバル（ハーブ）", value: 70, color: "var(--mumu-blue)" },
            { label: "ダークチョコの苦味", value: 85, color: COFFEE[1] },
            { label: "重厚なコク", value: 90, color: "var(--mumu-blue)" },
            { label: "酸味（控えめ）", value: 25, color: "#8282fe" },
          ],
        }),
    },
    1: {
      guard: "スマトラ式は水分が高い半乾燥",
      html: () =>
        flows({
          rows: [
            {
              name: "一般的なウォッシュド（水洗式）",
              steps: [{ name: "収穫" }, { name: "果肉除去" }, { name: "発酵・水洗" }, { name: "乾燥（完全）" }, { name: "脱殻" }],
            },
            {
              name: "スマトラ式（ウェットハル／ギリンバサ）",
              steps: [{ name: "収穫" }, { name: "果肉除去" }, { name: "半乾燥" }, { name: "脱殻（半乾）", hot: true }, { name: "追加乾燥" }],
            },
          ],
          noteStrong: "水分が高いうちに脱殻するのが違い",
        }),
    },
    2: {
      guard: "深煎りの苦味とコクが重なって",
      html: () =>
        sum({
          parts: [
            { name: "生豆・精製由来", lines: ["土・濡れた森（アーシー）", "ハーブのような風味", "ほろ苦さ"] },
            { name: "深煎り（焙煎）由来", lines: ["ダークチョコの苦味", "重厚なコク・香ばしさ"], color: COFFEE[2] },
          ],
          result: { name: ["マンデリン", "深煎りの一杯"], sub: "重なりあう厚みと余韻" },
        }),
    },
  },

  // ---------- ベトナム ----------
  "vietnam-coffee": {
    0: {
      guard: "ベトナムではロブスタがほぼ主役",
      // 割合は元の図の帯の長さ
      html: () =>
        stack({
          title: "アラビカとロブスタの比率 — 世界とベトナム",
          rows: [
            {
              label: "世界全体",
              parts: [
                { name: "アラビカ 約6〜7割", value: 65, color: ARABICA },
                { name: "ロブスタ 約3割", value: 35, color: ROBUSTA },
              ],
            },
            {
              label: "ベトナム",
              parts: [
                { name: "ロブスタ 9割前後", value: 92, color: ROBUSTA },
                { name: "アラビカは1割ほど", value: 8, color: ARABICA },
              ],
            },
          ],
          note: "※ ICO等の統計をもとにした目安。比率は年次で変動します。",
        }),
    },
    1: {
      guard: "転機は1986年のドイモイ政策",
      html: () =>
        timeline({
          items: [
            { when: "19世紀半ば", what: "フランスから伝来" },
            { when: "20世紀前半", what: "農園栽培が広がる" },
            { when: "1986年", what: "ドイモイ政策で増産へ" },
            { when: "1990年代", what: "輸出が急拡大" },
            { when: "現在", what: "世界2位・質へ" },
          ],
          note: "※ 年代はおおよその目安です。",
        }),
    },
    2: {
      guard: "フィンの断面",
      // 絵の中の文字は消し、元の文字の位置の近くに番号を重ねる
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "232 30 182 286",
            keep: noText,
            maxWidth: 240,
            pins: [
              { x: 251, y: 42, no: "1" },
              { x: 251, y: 76, no: "2" },
              { x: 251, y: 103, no: "3" },
              { x: 251, y: 128, no: "4" },
              { x: 251, y: 153, no: "5" },
              { x: 400, y: 208, no: "6" },
              { x: 400, y: 264, no: "7" },
              { x: 400, y: 294, no: "8" },
            ],
          }),
          side: true,
          items: [
            { no: "1", name: "ふた（保温）" },
            { no: "2", name: "お湯" },
            { no: "3", name: "中蓋で粉を押さえる" },
            { no: "4", name: "粗めに挽いた粉" },
            { no: "5", name: "穴あきの底" },
            { no: "6", name: "数分かけて、ぽたぽた落ちる" },
            { no: "7", name: "濃いコーヒー" },
            { no: "8", name: "練乳の層（あとで混ぜる）" },
          ],
          notes: ["※ 構造の模式図です。器具により細部は異なります。"],
        }),
    },
  },

  // ---------- コーヒーベルト ----------
  "coffee-belt": {
    0: {
      guard: "赤道をはさむ帯のなかに",
      // 国名は番号にして地図の点に重ね、名前は下に並べる。緯度の文字は HTML で重ねる
      html: (orig) =>
        parts({
          title: "コーヒーベルト（赤道±およそ25度の帯）",
          art: drawing(orig, {
            viewBox: "20 40 600 290",
            keep: noText,
            pins: [
              { x: 26, y: 106, text: "北緯25度", align: "start" },
              { x: 26, y: 254, text: "南緯25度", align: "start" },
              { x: 614, y: 168, text: "赤道", align: "end", color: "#d4380a" },
              { x: 102, y: 140, no: "1" },
              { x: 150, y: 184, no: "2" },
              { x: 172, y: 216, no: "3" },
              { x: 328, y: 160, no: "4" },
              { x: 360, y: 198, no: "5" },
              { x: 468, y: 156, no: "6" },
              { x: 502, y: 196, no: "7" },
            ],
          }),
          cols: 2,
          items: [
            { no: "1", name: "中米" },
            { no: "2", name: "コロンビア" },
            { no: "3", name: "ブラジル" },
            { no: "4", name: "エチオピア" },
            { no: "5", name: "ケニア" },
            { no: "6", name: "ベトナム" },
            { no: "7", name: "インドネシア" },
          ],
          notes: ["模式図。国の位置・大陸の形は目安で、境界を正確に表したものではありません。"],
        }),
    },
    1: {
      guard: "いくつもの条件が重なった場所",
      html: () =>
        converge({
          title: "生育適地をつくる条件",
          items: [
            { name: "気温", sub: "約15〜24℃・霜なし" },
            { name: "降雨", sub: "雨季と乾季のリズム" },
            { name: "標高", sub: "寒暖差でゆっくり熟す" },
            { name: "日照", sub: "適度な光・強すぎず" },
            { name: "土壌", sub: "水はけのよい土壌" },
          ],
          result: "コーヒーの生育適地",
        }),
    },
    2: {
      guard: "標高でコーヒーの表情が変わります",
      html: () =>
        tiers({
          title: "標高と品種",
          rows: [
            { name: "高地", range: "約800〜2,000m", sub: "アラビカ種の適地・寒暖差でゆっくり熟す" },
            { name: "低地", range: "〜約800m", sub: "暑さに強いロブスタ種が育つ" },
          ],
          note: "標高帯は目安です。品種や産地によって幅があります。",
        }),
    },
  },

  // ---------- 挽き目 ----------
  "coffee-grind-size": {
    0: {
      guard: "挽き目と、合う抽出器具の目安",
      html: () =>
        scale({
          steps: [
            { label: "極細", sub: "エスプレッソ", color: COFFEE[1], dot: 6 },
            { label: "細", sub: "マキネッタ", color: COFFEE[1], dot: 11 },
            { label: "中", sub: "ペーパー", color: COFFEE[1], dot: 16 },
            { label: "中粗", sub: "ネル・金属", color: COFFEE[1], dot: 21 },
            { label: "粗", sub: "フレンチプレス", color: COFFEE[1], dot: 26 },
          ],
          ends: ["濃く・苦味が出やすい", "軽く・すっきり"],
        }),
    },
    1: {
      guard: "湯の抜ける速さ",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "10 14 300 150", keep: noText }),
              name: "粗挽き",
              lines: ["表面積が小さい", "湯が速く抜ける"],
              strong: ["→ 軽く・酸寄り（未抽出になりやすい）"],
            },
            {
              visual: drawing(orig, { viewBox: "330 14 300 150", keep: noText }),
              name: "細挽き",
              lines: ["表面積が大きい", "湯がゆっくり抜ける"],
              strong: ["→ 濃く・苦寄り（過抽出になりやすい）"],
            },
          ],
          mobileCols: 2,
        }),
    },
    2: {
      guard: "真ん中の「ちょうどいい」",
      html: () =>
        spectrum({
          ends: ["挽き目：粗い", "細かい"],
          stops: `#c8c8ff, ${COFFEE[3]}, ${COFFEE[0]}`,
          points: [
            { at: 14, name: "未抽出", sub: "酸っぱい・水っぽい", color: "#c8c8ff" },
            { at: 50, name: "ちょうどいい", sub: "バランス", color: "var(--mumu-white)" },
            { at: 86, name: "過抽出", sub: "苦い・えぐい", color: COFFEE[0] },
          ],
        }),
    },
    3: {
      guard: "味と反対の方向へ1目盛り",
      html: () =>
        pivot({
          top: "動かすのは一度に1目盛りずつ",
          center: "今の一杯",
          left: { dir: "← 細く", when: "酸っぱい・薄いとき" },
          right: { dir: "粗く →", when: "苦い・重いとき" },
        }),
    },
    4: {
      guard: "粒がそろうほど味は安定",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "10 14 300 132", keep: noText }),
              name: "そろった挽き（臼・コニカル）",
              lines: ["粒がそろう → 味が安定"],
            },
            {
              visual: drawing(orig, { viewBox: "330 14 300 132", keep: noText }),
              name: "ばらつく挽き（プロペラ）",
              lines: ["大小＋微粉（赤）が混ざる"],
              strong: ["→ 微粉だけ過抽出でえぐみの元"],
            },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- キャニスター ----------
  "coffee-canister": {
    0: {
      guard: "要因ごとに担当部位が違う",
      html: () =>
        mapping({
          title: "劣化の4要因と、容器で受け止める場所",
          rows: [
            { from: "酸素", to: "蓋の構造", sub: "閉じ方でほぼ決まります" },
            { from: "光", to: "素材の不透明さ", sub: "通すか、通さないか" },
            { from: "湿気", to: "パッキン", sub: "ゴムの密着と、その寿命" },
            { from: "高温", to: "置き場所", sub: "容器の外側の問題です" },
          ],
          note: "※4要因そのものの解説は「コーヒー豆の保存方法」へ。ここでは容器側の担当だけを見ます",
        }),
    },
    1: {
      guard: "密閉は蓋で決まります",
      html: (orig) => {
        const lid = (x: number) => drawing(orig, { viewBox: `${x} 28 116 126`, keep: noText, maxWidth: 110 });
        return compare({
          title: "蓋の構造5分類（断面）",
          items: [
            { visual: lid(10), name: "スクリュー式", lines: ["回して閉める"], strong: ["閉じやすさ ●●●○"] },
            { visual: lid(136), name: "パッキン付き嵌合", lines: ["はめ込み"], strong: ["閉じやすさ ●●●●"] },
            { visual: lid(262), name: "ワンプッシュ式", lines: ["押して閉める"], strong: ["閉じやすさ ●●○○"] },
            { visual: lid(388), name: "ガス抜きバルブ", lines: ["内圧を逃がす"], strong: ["閉じやすさ ●●●○"] },
            { visual: lid(514), name: "真空ポンプ式", lines: ["空気を抜く"], strong: ["閉じやすさ ●●●●"] },
          ],
          note: "※構造から考えた傾向で、実測した順位づけではありません。同じ分類でもパッキンの質と蓋の作りで差があります",
          list: true,
        });
      },
    },
    2: {
      guard: "容量はぴったりが基本",
      // 窓の中の豆の高さは元の図の高さ（空気／豆）
      html: () =>
        units({
          title: "買う量から、容量を逆算する",
          rows: [
            { label: "豆100g", value: "約400ml", count: 4, color: "var(--mumu-blue)" },
            { label: "豆200g", value: "約800ml", count: 8, color: "var(--mumu-blue)" },
          ],
          note: "※焙煎豆100gはおよそ300ml。余裕を見て400ml前後が目安です",
        }) +
        layers({
          title: "使い進めると、空気の比率が上がる",
          legend: [
            { label: "空気", color: "var(--mumu-white)" },
            { label: "豆", color: COFFEE[2] },
          ],
          items: [
            { name: "買ったとき", lines: ["空気は少ない"], parts: [10, 58] },
            { name: "半分まで", lines: ["空気が増える"], parts: [38, 30] },
            { name: "残りわずか", lines: ["空気がいちばん多い"], parts: [56, 12] },
          ],
        }),
    },
  },

  // ---------- 豆の種類 ----------
  "coffee-bean-types": {
    0: {
      guard: "3原種の豆の形",
      html: (orig) => {
        const bean = (cx: number) => drawing(orig, { viewBox: `${cx - 60} 20 120 124`, keep: noText, maxWidth: 140 });
        return compare({
          items: [
            { visual: bean(100), name: "アラビカ", lines: ["細長く、合わせ目がS字"] },
            { visual: bean(270), name: "ロブスタ", lines: ["丸く、合わせ目が直線的"] },
            { visual: bean(440), name: "リベリカ", lines: ["大きく、先が尖る"] },
          ],
        });
      },
    },
    1: {
      guard: "世界のコーヒー生産のおおよその内訳",
      html: () =>
        stack({
          rows: [
            {
              parts: [
                { name: "アラビカ 約6〜7割", value: 65, color: ARABICA },
                { name: "ロブスタ 約3割", value: 34, color: ROBUSTA },
                { name: "リベリカ 1%未満", value: 1, color: LIBERICA },
              ],
            },
          ],
          note: "※ ICO／USDA統計をもとにした目安。年次で変動し、近年はロブスタ比率が上昇傾向。",
        }),
    },
    2: {
      guard: "3つの原種（幹）",
      html: () =>
        family({
          root: "コーヒーノキ属",
          groups: [
            { name: "アラビカ種", sub: "香り高いが繊細", kids: ["ティピカ", "ブルボン", "ゲイシャ"], kidsNote: "＝アラビカ種の中の「品種」" },
            { name: "カネフォラ種", sub: "ロブスタ／力強い" },
            { name: "リベリカ種", sub: "希少・個性的" },
          ],
          foot: "銘柄名の多くは、この品種や産地に由来します",
        }),
    },
  },

  // ---------- マキネッタ（モカポット） ----------
  "moka-pot-guide": {
    0: {
      guard: "3層構造と蒸気圧のながれ",
      // 絵の中の 1〜5 の丸い番号はそのまま残す。炎の説明は絵の下に HTML で重ねる
      html: (orig) =>
        parts({
          title: "マキネッタの3層構造（断面）",
          art: drawing(orig, {
            viewBox: "86 32 232 372",
            keep: (t) => (t.x === 300 && /^[1-5]$/.test(t.text) ? { text: t.text } : null),
            dropRect: (a) => /\bx="300"/.test(a),
            maxWidth: 240,
            pins: [{ x: 175, y: 396, text: "弱火（炎は底からはみ出さない）" }],
          }),
          side: true,
          items: [
            { no: "1", name: "上部ポット", desc: "抽出液がたまる" },
            { no: "2", name: "中央の筒", desc: "湯がのぼる通り道" },
            { no: "3", name: "バスケット", desc: "粉はすりきり、押し固めない" },
            { no: "4", name: "安全弁", desc: "圧力の逃げ道。塞がないこと" },
            { no: "5", name: "下部タンク", desc: "水は安全弁の下まで" },
          ],
          noteStrong: "蒸気が水面を押す → 粉を通る → 上のポットへ",
          notes: ["火を止めても、残った圧力で抽出はしばらく続きます"],
        }),
    },
    1: {
      guard: "時計より、音を頼りに",
      html: () =>
        steps({
          title: "基本の淹れ方（4ステップ）",
          items: [
            { name: "水を入れる", sub: "安全弁のすぐ下まで。湯からはじめる方法も知られています" },
            { name: "粉はすりきり", sub: "細挽き〜中細挽きを山にせずすりきりで。押し固めない" },
            { name: "弱火にかける", sub: "しっかりねじ込んでふたを閉める。柄は火の外へ向ける" },
            { name: "音で下ろす", sub: "コポコポと音がしてかすれてきたら火から下ろす" },
          ],
          warn: "本体は全体が熱くなります。触るのはハンドルとふたのつまみだけに。",
        }),
    },
    2: {
      guard: "熱に触れる時間を減らす",
      html: () =>
        compare({
          title: "焦げ味を防ぐ3つのコツ",
          items: [
            { no: "1", name: "湯からはじめる", lines: ["沸かした湯をタンクへ。粉が熱に触れる時間が短くなると言われます"] },
            { no: "2", name: "火はずっと弱火", lines: ["強火は内部が高温になり焦げた風味の一因に。炎は底からはみ出さない"] },
            { no: "3", name: "音がしたら下ろす", lines: ["出きるまで待たない。余熱と残った圧力で抽出は最後まで続きます"] },
          ],
          warn: "湯からはじめる場合は本体が最初から熱くなります。鍋つかみを用意してから。",
        }),
    },
  },
  // ===== 2026-11-29 第3弾 =====

  // ---------- コーヒーの歴史 ----------
  "coffee-history": {
    0: {
      guard: "起源から現代までのおおまかな流れ",
      html: () =>
        timeline({
          title: "コーヒーの歴史 — 起源から現代まで",
          items: [
            { when: "9世紀ごろ", name: "エチオピア", what: "起源とされる（カルディ伝承）" },
            { when: "15世紀ごろ", name: "イエメン", what: "飲み物として広まる" },
            { when: "17世紀", name: "ヨーロッパ", what: "コーヒーハウス隆盛" },
            { when: "18〜19世紀", name: "世界へ", what: "栽培が各地へ拡大" },
            { when: "20〜21世紀", name: "いま", what: "スペシャルティの時代" },
          ],
        }),
    },
    1: {
      guard: "伝播のおおまかなルート",
      html: () =>
        steps({
          items: [
            { name: "エチオピア", sub: "発祥の地" },
            { name: "アラビア半島", sub: "イエメン・モカ港" },
            { name: "ヨーロッパ", sub: "コーヒーハウス" },
            { name: "世界の産地", sub: "中南米・アジアで栽培" },
            { name: "日本", sub: "出島から喫茶店へ" },
          ],
        }),
    },
    2: {
      guard: "「3つの波」",
      html: () =>
        compare({
          items: [
            { no: "1", mark: "20世紀前半〜", name: "ファーストウェーブ", lines: ["家庭へ広がる大量消費の時代", "インスタントや缶コーヒー"] },
            { no: "2", mark: "1960〜90年代", name: "セカンドウェーブ", lines: ["カフェ文化の広がり", "エスプレッソ・シアトル系"] },
            { no: "3", mark: "2000年代〜", name: "サードウェーブ", lines: ["産地と生産者を大切にする", "スペシャルティ", "豆の個性を味わう"] },
          ],
        }),
    },
  },

  // ---------- サードウェーブ ----------
  "third-wave-coffee": {
    0: {
      guard: "「量」から「場」、そして「豆の個性」",
      html: () =>
        scale({
          steps: [
            { label: "量・手軽さ", color: "#e6e6ff" },
            { label: "場・体験", color: "#8282fe" },
            { label: "豆の個性", color: "var(--mumu-blue)" },
          ],
          ends: ["第1の波：大量消費", "第3の波：豆の個性へ"],
        }),
    },
    1: {
      guard: "寄せては返す三つの波",
      html: () =>
        compare({
          items: [
            { mark: "20世紀前半〜", name: "第1の波", lead: "大量消費", lines: ["手軽さ・均質さ", "缶・インスタント"] },
            { mark: "1960〜90年代", name: "第2の波", lead: "カフェ・エスプレッソ", lines: ["深煎り・カフェ文化", "シアトル系"] },
            { mark: "2000年代〜", name: "第3の波", lead: "豆の個性", lines: ["スペシャルティ", "シングルオリジン"] },
          ],
          mobileCols: 1,
        }),
    },
    2: {
      guard: "象徴・焙煎の傾向・飲み方",
      html: () =>
        table({
          cols: ["第1の波", "第2の波", "第3の波"],
          rows: [
            { label: "象徴", cells: ["缶・インスタント", "カフェチェーン", "スペシャルティ"] },
            { label: "焙煎の傾向", cells: ["深め・均質", "深煎り", "浅〜中煎り"] },
            { label: "飲み方", cells: ["家庭で手軽に", "エスプレッソ・ラテ", "ハンドドリップ"] },
          ],
        }),
    },
  },

  // ---------- 豆の保存 ----------
  "coffee-storage": {
    0: {
      guard: "この4つから豆を遠ざける",
      // 絵はそれぞれのアイコンだけを切り出す（O₂ の文字はアイコンの一部なので残す）
      html: (orig) => {
        const icon = (cx: number) =>
          drawing(orig, { viewBox: `${cx - 40} 24 80 58`, keep: (t) => (t.text === "O₂" ? { text: t.text } : null), maxWidth: 72 });
        return compare({
          items: [
            { visual: icon(87), name: "酸素", lines: ["酸化が進む"] },
            { visual: icon(241), name: "湿気", lines: ["風味がぼやける"] },
            { visual: icon(395), name: "高温", lines: ["酸化を早める"] },
            { visual: icon(549), name: "光", lines: ["熱と紫外線で劣化"] },
          ],
          mobileCols: 2,
        });
      },
    },
    1: {
      guard: "7〜21日ごろに香りが開きます",
      html: () =>
        timeline({
          items: [
            { when: "焙煎日", what: "豆からガスが抜ける" },
            { when: "ガスが落ち着く", what: "数日ほど" },
            { when: "香りが開く", what: "焙煎後およそ7〜21日", mark: "飲み頃の窓" },
            { when: "以降は冷凍", what: "長く置くなら" },
          ],
        }),
    },
    2: {
      guard: "浅煎りの飲み頃",
      // グラフは元の図から切り出し、曲線の名前と週の目盛りを HTML で重ねる
      html: (orig) =>
        compare({
          title: "珈琲の飲み頃（浅煎り）",
          intro: "焙煎日から約2週間頃が飲み頃。ワインのように熟成で風味が変わります。",
          top: drawing(orig, {
            viewBox: "60 52 550 214",
            keep: noText,
            pins: [
              { x: 150, y: 60, text: "フレーバー" },
              { x: 440, y: 94, text: "甘み", align: "start" },
              { x: 187.8, y: 252, text: "1週間" },
              { x: 305.6, y: 252, text: "2週間" },
              { x: 423.3, y: 252, text: "3週間" },
              { x: 541.1, y: 252, text: "4週間" },
            ],
          }),
          items: [
            { name: "1週目", lines: ["フレッシュな味わいを楽しめます"] },
            { name: "2週目", lines: ["酸味が落ちついてバランスが取れた味わいになる頃です"] },
          ],
          mobileCols: 2,
        }),
    },
    3: {
      guard: "深煎りの飲み頃",
      html: (orig) =>
        compare({
          title: "珈琲の飲み頃（深煎り）",
          intro: "焙煎日から1〜2週間頃が飲み頃。ワインのように熟成で風味が変わります。",
          top: drawing(orig, {
            viewBox: "60 52 550 214",
            keep: noText,
            pins: [
              { x: 170, y: 60, text: "香り" },
              { x: 440, y: 94, text: "甘み", align: "start" },
              { x: 187.8, y: 252, text: "1週間" },
              { x: 305.6, y: 252, text: "2週間" },
              { x: 423.3, y: 252, text: "3週間" },
              { x: 541.1, y: 252, text: "4週間" },
            ],
          }),
          items: [
            { name: "1週目", lines: ["香りを楽しめます"] },
            { name: "2週目", lines: ["甘さがでてきてマイルドでバランスが取れた味わいになる頃です"] },
          ],
          mobileCols: 2,
        }),
    },
    4: {
      guard: "容器はこの3条件で選ぶ",
      html: (orig) => {
        const icon = (cx: number) => drawing(orig, { viewBox: `${cx - 40} 22 80 62`, keep: noText, maxWidth: 72 });
        return compare({
          items: [
            { visual: icon(113), name: "密閉性", lines: ["酸素と湿気を防ぐ"] },
            { visual: icon(320), name: "遮光性", lines: ["光による劣化を防ぐ"] },
            { visual: icon(527), name: "温度変化の少なさ", lines: ["涼しく一定の場所に"] },
          ],
        });
      },
    },
    5: {
      guard: "粒が大きい豆は空気に触れる面が少なく",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "10 14 300 150", keep: noText }),
              name: "豆のまま",
              lines: ["表面積が小さい", "空気に触れにくい"],
              strong: ["→ 酸化はゆっくり"],
            },
            {
              visual: drawing(orig, { viewBox: "330 14 300 150", keep: noText }),
              name: "粉",
              lines: ["表面積が大きい", "空気に触れやすい"],
              strong: ["→ 酸化が速い"],
            },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- 蒸らし ----------
  "coffee-bloom": {
    0: {
      guard: "蒸らしの前とあと",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "50 34 220 162", keep: noText }),
              name: "蒸らしをしないと",
              lines: ["ガスが湯を押し返し、通りやすい所へ偏る"],
            },
            {
              visual: drawing(orig, { viewBox: "370 34 220 162", keep: noText }),
              name: "蒸らしのあと",
              lines: ["ガスが抜け、湯が全体にむらなく届く"],
            },
          ],
          mobileCols: 2,
        }),
    },
    1: {
      guard: "蒸らしの手順",
      html: () =>
        steps({
          items: [
            { name: "平らにする", sub: "軽く揺すって粉の面をそろえる" },
            { name: "中心から注ぐ", sub: "細い湯で外へ円を描く" },
            { name: "湿ったら止める", sub: "湯は粉の2倍。縁までは回さない" },
            { name: "待つ", sub: "触らずに30秒前後" },
          ],
          note: "待つあいだに粉がふくらみ、表面から小さな泡が出てくる",
        }),
    },
    2: {
      guard: "ガスが多い豆ほど長めに",
      html: () =>
        compare({
          title: "基準は30秒",
          items: [
            { name: "← 短め", lines: ["焙煎から日数がたった豆", "挽いてから時間がたった粉", "膨らみが小さい"] },
            { name: "長め →", strong: ["焙煎から日が浅い豆", "深煎りの豆", "泡がなかなか収まらない"] },
          ],
          mobileCols: 2,
        }),
    },
    3: {
      guard: "膨らまないときは、上から順に",
      html: () =>
        checks({
          items: [
            { q: "挽いてから時間がたっている？", cause: "挽き置き：ガスは粉で数分で抜ける", action: "淹れる直前に挽く", warn: true },
            { q: "焙煎から1か月ほどたっている？", cause: "日数：ガスがだいぶ抜けている", action: "蒸らしは短めでよい", warn: true },
            { q: "浅煎りの豆？", cause: "焙煎度：膨らみが穏やかなことがある", action: "味が出ていれば問題なし" },
          ],
          foot: "どれでもなければ、膨らみより味で判断する",
        }),
    },
    4: {
      guard: "膨らみの変わり方のイメージ",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "20 12 600 240",
            keep: noText,
            pins: [
              { x: 62, y: 26, text: "膨らみ", align: "start" },
              { x: 52, y: 58, text: "大", align: "end" },
              { x: 52, y: 214, text: "小", align: "end" },
              { x: 86, y: 240, text: "2日" },
              { x: 166, y: 240, text: "7日" },
              { x: 278, y: 240, text: "14日" },
              { x: 374, y: 240, text: "20日" },
              { x: 606, y: 240, text: "焙煎日からの日数", align: "end" },
              { x: 86, y: 52, no: "1" },
              { x: 374, y: 150, no: "2" },
              { x: 196, y: 30, no: "3" },
              { x: 290, y: 30, no: "4" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "mumuの発送（焙煎2日以内）" },
            { no: "2", name: "ここからガスの抜け方がゆっくりに（SCA）" },
            { no: "3", name: "深煎りの飲み頃" },
            { no: "4", name: "浅煎りの飲み頃" },
          ],
        }),
    },
  },

  // ---------- 抽出器具の選び方 ----------
  "brewing-guide": {
    0: {
      guard: "「湯が入れ替わるか」と「圧がかかるか」",
      html: (orig) => {
        const pic = (x: number, pins: Pin[] = []) => drawing(orig, { viewBox: `${x} 76 200 116`, keep: noText, pins });
        return compare({
          title: "湯と粉の出会い方は、3通りしかない",
          items: [
            { visual: pic(10), name: "透過式", lead: "通り抜ける", lines: ["湯は一度触れて、落ちていく"], strong: ["輪郭がはっきり、クリア", "注ぎ方で味が動く", "紙なら油分は残りにくい"] },
            { visual: pic(220, [{ x: 386, y: 132, text: "待つ" }]), name: "浸漬式", lead: "漬けて待つ", lines: ["接したまま、濃度が近づく"], strong: ["コクと質感が残る", "手順が少なく、ぶれにくい", "細かい粉が混じりやすい"] },
            { visual: pic(430, [{ x: 592, y: 100, text: "圧力", color: "#d4380a" }]), name: "加圧式", lead: "押し出す", lines: ["短い時間で、押し通す"], strong: ["濃くて、とろみが出る", "湯やミルクで割れる", "一度に取れる量は少なめ"] },
          ],
          note: "※どの方式が上ということではありません。暮らしへの収まり方で選びます",
        });
      },
    },
    1: {
      guard: "器具は②から",
      html: () =>
        steps({
          title: "器具を選ぶ前に、決まっていること",
          items: [
            { name: "豆の鮮度と量", sub: "ここは取り戻せない" },
            { name: "器具（方式）", sub: "味の方向を決める" },
            { name: "挽き目と比率", sub: "あとから動かせる" },
          ],
          note: "①で効くのは、焙煎からの日数と、使い切れる量の2つだけ。どちらも器具では取り戻せません\n②で味の方向が決まり、③でその方向を寄せていく——という順序になります",
        }),
    },
    2: {
      guard: "味の主導権が自分にあるか器具にあるか",
      html: (orig) => {
        const pic = (cx: number) => drawing(orig, { viewBox: `${cx - 75} 40 150 76`, keep: noText });
        return compare({
          title: "透過式は、底の穴で性格が分かれる",
          items: [
            { visual: pic(144), name: "円すい・一つ穴" },
            { visual: pic(332), name: "台形・三つ穴" },
            { visual: pic(524), name: "平底・ウェーブ" },
          ],
          ends: ["注ぎ手が速さを決める", "構造が速さを決める"],
          mobileCols: 2,
        });
      },
    },
    3: {
      guard: "上の問いほど生活の条件",
      html: () =>
        choices({
          title: "4つの問いで、候補を絞る",
          rows: [
            {
              q: "① 時間",
              options: [
                { when: "立ち会う数分が惜しい", then: "メーカー・浸漬式" },
                { when: "数分は台所にいられる", then: "手で淹れる器具すべてが候補" },
              ],
            },
            {
              q: "② 人数",
              options: [
                { when: "自分の1杯だけ", then: "円すい形・押し出し式" },
                { when: "2〜4杯をまとめて", then: "台形・平底・金属メッシュ・メーカー" },
              ],
            },
            {
              q: "③ 洗い物",
              options: [
                { when: "1分で済ませたい", then: "ペーパードリップ・押し出し式" },
                { when: "網や筒を洗うのは平気", then: "金属メッシュ・直火式" },
              ],
            },
            {
              q: "④ 味の方向",
              options: [
                { when: "澄んでクリアに", then: "ペーパードリップ全般" },
                { when: "コクと質感", then: "金属メッシュの浸漬式" },
                { when: "濃く、とろみ", then: "加圧式" },
              ],
            },
          ],
          note: "※②③で候補が残ったら、④で決めます。迷ったら「いちばん気楽そうなほう」が正解になりやすいです",
        }),
    },
    4: {
      guard: "器具は点ではなく",
      // 位置は元の図の点の座標（枠 62〜610 × 40〜302 の中の割合）
      html: () =>
        matrix({
          title: "器具マップ：手間の多さ × 味の方向",
          x: ["手間は少ない", "立ち会う工程が多い"],
          y: ["クリア", "重厚"],
          points: [
            { x: 14.2, y: 50.0, name: "コーヒーメーカー" },
            { x: 52.9, y: 27.5, name: "カリタ式" },
            { x: 74.5, y: 13.0, name: "V60" },
            { x: 42.7, y: 74.8, name: "フレンチプレス" },
            { x: 63.9, y: 60.3, name: "エアロプレス" },
            { x: 34.3, y: 88.5, name: "マキネッタ" },
          ],
          note: "※方式と構造から考えた位置づけで、点数化した実測ではありません。挽き目と比率で、各点は上下に動きます",
        }),
    },
  },

  // ---------- V60 ----------
  "v60-guide": {
    0: {
      guard: "円すい・リブ・一つ穴",
      html: (orig) =>
        parts({
          title: "V60の断面構造",
          art: drawing(orig, {
            viewBox: "84 56 286 216",
            keep: noText,
            maxWidth: 320,
            pins: [
              { x: 352, y: 90, no: "1" },
              { x: 98, y: 130, no: "2" },
              { x: 168, y: 246, no: "3" },
              { x: 236, y: 100, text: "湯", align: "start" },
              { x: 230, y: 262, text: "湯の抜け", align: "start" },
            ],
          }),
          side: true,
          items: [
            { no: "1", name: "円すい形（約60°）", desc: "粉の層が深くなり、湯が中心を長く通る" },
            { no: "2", name: "スパイラルリブ", desc: "紙と壁のあいだに空気の通り道をつくる" },
            { no: "3", name: "大きな一つ穴", desc: "湯の落ちる速さを穴が制限しない" },
          ],
          noteStrong: "→ 速さを決めるのは注ぎ手",
        }),
    },
    1: {
      guard: "注ぐ速さと回数で味の重心が動きます",
      html: (orig) =>
        compare({
          items: [
            {
              visual: drawing(orig, { viewBox: "70 30 200 160", keep: noText }),
              name: "速く・回数少なく注ぐ",
              lines: ["湯と粉の接触時間：短い"],
              strong: ["すっきり・軽い方向"],
            },
            {
              visual: drawing(orig, { viewBox: "370 30 200 160", keep: noText }),
              name: "細く・回数を分けて注ぐ",
              lines: ["湯と粉の接触時間：長い"],
              strong: ["コク・厚みの方向"],
            },
          ],
          mobileCols: 2,
        }),
    },
    2: {
      guard: "3投で淹れる場合の時間配分",
      // 帯の長さは元の図の時刻の位置（40・133・258・382・588）の間隔
      html: () =>
        schedule({
          title: "1杯分（粉12g・湯180ml前後）の時間配分",
          items: [
            { at: "0:00", name: "蒸らし", sub: "湯30ml前後", w: 93 },
            { at: "0:30", name: "1投目", sub: "合計90mlまで", w: 125 },
            { at: "1:10", name: "2投目", sub: "合計140mlまで", w: 124 },
            { at: "1:50", name: "3投目〜落ちきり", sub: "合計180mlまで", w: 206 },
          ],
          end: "3:00前後",
          note: "時刻と量は目安。「湯面が下がったら次を注ぐ」で大丈夫です",
        }),
    },
  },
  // ===== 2026-11-29 第4弾 =====

  // ---------- ハンドドリップの基本 ----------
  "hand-drip-basics": {
    0: {
      guard: "5つのポイントを毎回そろえる",
      html: () =>
        compare({
          title: "味を安定させる5つのポイント",
          items: [
            { mark: "ポイント1", name: "道具", lines: ["そろえて固定"] },
            { mark: "ポイント2", name: "比率", lines: ["粉1：湯15前後"] },
            { mark: "ポイント3", name: "湯温", lines: ["90℃前後"] },
            { mark: "ポイント4", name: "蒸らし", lines: ["30秒前後"] },
            { mark: "ポイント5", name: "注ぎ方", lines: ["細く「の」の字"] },
          ],
          mobileCols: 2,
        }),
    },
    1: {
      guard: "粉がふわりとふくらみ",
      html: (orig) =>
        parts({
          title: "蒸らし（30秒前後）",
          art: drawing(orig, { viewBox: "100 40 200 150", keep: noText, maxWidth: 240 }),
          side: true,
          items: [
            { name: "・湯は粉の2倍ほど（粉15gなら30ml前後）" },
            { name: "・中心から、粉全体が湿るように回しかける" },
            { name: "・30秒前後待つ。ふくらみは日の浅い豆のサイン" },
            { name: "・ガスが抜けて、湯の通り道が均一になる" },
          ],
        }),
    },
    2: {
      guard: "細い湯で「の」の字",
      html: (orig) =>
        parts({
          title: "注ぎの流れ",
          art: drawing(orig, { viewBox: "64 24 212 214", keep: noText, maxWidth: 220 }),
          side: true,
          items: [
            { no: "1", name: "中心に、そっと置くように注ぎ始める" },
            { no: "2", name: "「の」の字を描きながら、少しずつ外へ" },
            { no: "3", name: "縁の手前で折り返し、また中心へ戻る" },
            { no: "4", name: "湯面が下がったら次を注ぐ（2〜3回に分けて）" },
          ],
          warn: "点線より外（フィルターの際）には注がない",
        }),
    },
  },

  // ---------- フレンチプレス ----------
  "french-press-guide": {
    0: {
      guard: "浸す→待つ→プレス",
      html: (orig) => {
        const pic = (x: number) => drawing(orig, { viewBox: `${x - 12} 34 154 202`, keep: noText, maxWidth: 160 });
        return compare({
          title: "浸漬式のしくみ（断面図）",
          items: [
            { visual: pic(40), no: "1", name: "浸す", lines: ["粗挽きの粉に湯を注ぐ"] },
            { visual: pic(255), no: "2", name: "待つ（4分前後）", lines: ["粉と湯が触れたまま抽出が進む"] },
            { visual: pic(470), no: "3", name: "プレス", lines: ["ゆっくり押して粉を沈める"] },
          ],
        });
      },
    },
    1: {
      guard: "数字はどれも目安です",
      html: () =>
        compare({
          title: "基本の条件（この4つをそろえる）",
          items: [
            { name: "挽き目", lead: "粗挽き", lines: ["ざらめ糖くらい"] },
            { name: "比率", lead: "粉1：湯15前後", lines: ["350mlなら粉20g前後"] },
            { name: "湯温", lead: "90℃前後", lines: ["沸騰後1〜2分置く"] },
            { name: "時間", lead: "4分前後", lines: ["3分半〜4分半で調整"] },
          ],
          mobileCols: 2,
        }),
    },
    2: {
      guard: "ゆっくり押して、すぐ注ぐ",
      html: (orig) =>
        parts({
          title: "プレスのコツ",
          art: drawing(orig, { viewBox: "40 30 190 182", keep: noText, maxWidth: 200 }),
          side: true,
          items: [
            { name: "・力まず、20〜30秒かけてまっすぐ押す" },
            { name: "・強く速く押すと、微粉が舞って濁りやすい" },
            { name: "・押し終えたら、すぐカップへ注ぎきる" },
            { name: "・沈殿がたまる最後の一口は、静かに残す" },
          ],
        }),
    },
  },

  // ---------- エアロプレス ----------
  "aeropress-guide": {
    0: {
      guard: "浸けてから押す、の二段構え",
      // 絵の中の 1〜5 の丸い番号はそのまま残す
      html: (orig) =>
        parts({
          title: "エアロプレスの構造（断面）",
          art: drawing(orig, {
            viewBox: "96 28 214 334",
            keep: (t) => (t.x === 296 && /^[1-5]$/.test(t.text) ? { text: t.text } : null),
            maxWidth: 220,
            pins: [{ x: 112, y: 50, text: "押す" }],
          }),
          side: true,
          items: [
            { no: "1", name: "プランジャー（押し棒）" },
            { no: "2", name: "ゴムシール", desc: "空気を逃がさない" },
            { no: "3", name: "チャンバー", desc: "粉と湯を浸けておく筒" },
            { no: "4", name: "ペーパーフィルター（1枚）" },
            { no: "5", name: "フィルターキャップ" },
          ],
          noteStrong: "浸けて待つ（浸漬）→ 押し出す（加圧）",
          notes: ["この二段階が、短い時間で濃く出る理由です"],
        }),
    },
    1: {
      guard: "時間の短さと圧力の小ささ",
      html: () =>
        table({
          title: "抽出にかかる時間と圧力（目安）",
          cols: ["抽出時間", "かかる圧力"],
          rows: [
            { label: "エスプレッソ", cells: ["20〜30秒", "約9気圧（機械の力）"] },
            { label: "エアロプレス", cells: ["1〜2分", "手の力（1気圧に満たないとされます）"] },
            { label: "ペーパードリップ", cells: ["約3分", "重力のみ"] },
            { label: "フレンチプレス", cells: ["約4分", "重力のみ"] },
          ],
          note: "エアロプレスは、浸けて待つ時間のあとに、短い加圧がひと押し加わります",
        }),
    },
    2: {
      guard: "1杯あたり1分半ほど",
      html: () =>
        timeline({
          title: "標準式のながれ（時間は目安）",
          items: [
            { when: "0:00", name: "粉を入れる", what: "中細挽き15g前後" },
            { when: "0:10", name: "湯を注ぐ", what: "80〜90℃" },
            { when: "0:30", name: "混ぜる", what: "10秒ほど静かに" },
            { when: "1:00", name: "待つ", what: "ふたをして" },
            { when: "1:30", name: "押す", what: "20〜30秒かけて" },
          ],
          note: "濃いと感じたら浸ける時間を短く、薄いと感じたら挽き目をわずかに細かく。動かすのは1回にひとつだけ",
        }),
    },
    3: {
      guard: "組み立ての向きが違うだけ",
      html: (orig) =>
        compare({
          title: "標準式と反転式のちがい",
          items: [
            {
              visual: drawing(orig, { viewBox: "14 72 296 196", keep: noText }),
              name: "標準式（キャップが下）",
              lines: ["浸けているあいだも少しずつ落ちる"],
            },
            {
              visual: drawing(orig, { viewBox: "330 72 296 196", keep: noText }),
              name: "反転式（プランジャーが下）",
              lines: ["落ちないので浸ける時間を決められる", "キャップはあとで留める"],
            },
          ],
          warn: "反転式は最後にひっくり返します。熱い液体を扱うので、平らな場所で、両手を使って。",
          mobileCols: 2,
        }),
    },
  },

  // ---------- 焙煎度 ----------
  "roast-levels": {
    0: {
      guard: "味の主役は酸味から苦味・コクへ",
      html: () =>
        scale({
          steps: [
            { label: "浅煎り", color: COFFEE[3] },
            { label: "中煎り", color: COFFEE[2] },
            { label: "深煎り", color: COFFEE[0] },
          ],
          ends: ["酸味・香りが主役", "苦味・コクが主役"],
        }),
    },
    1: {
      guard: "1ハゼ・2ハゼを節目に",
      // 焙煎の帯の絵は元の図から切り出し、文字は HTML で重ねる。反応の名前は番号にして下に並べる
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "36 12 568 248",
            keep: noText,
            pins: [
              { x: 130, y: 32, text: "焙煎の前半" },
              { x: 320, y: 32, text: "浅〜中煎り" },
              { x: 510, y: 32, text: "中深〜深煎り" },
              { x: 170, y: 104, no: "1" },
              { x: 350, y: 124, no: "2" },
              { x: 140, y: 144, no: "3" },
              { x: 40, y: 196, text: "焙煎開始", align: "start" },
              { x: 220, y: 196, text: "1ハゼ" },
              { x: 420, y: 196, text: "2ハゼ" },
              { x: 600, y: 196, text: "深煎り", align: "end" },
              { x: 220, y: 222, text: "7分半〜8分・約200℃" },
              { x: 420, y: 248, text: "12分・約225℃" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "メイラード反応", desc: "→ 香ばしさ・色づき" },
            { no: "2", name: "カラメル化", desc: "→ 甘い香り・苦味" },
            { no: "3", name: "クロロゲン酸が分解", desc: "→ 酸味 ↓・pH ↑" },
          ],
        }),
    },
    2: {
      guard: "mumuのエチオピア シダモを焼き分けると",
      html: (orig) => {
        const bean = (cx: number) => drawing(orig, { viewBox: `${cx - 50} 36 100 60`, keep: noText, maxWidth: 120 });
        return compare({
          items: [
            { visual: bean(113), name: "浅煎り", lines: ["柑橘系・花のような", "フルーティな酸"] },
            { visual: bean(320), name: "中煎り", lines: ["紅茶のような", "甘み"] },
            { visual: bean(527), name: "深煎り", lines: ["ダークチョコの", "ような苦味"] },
          ],
        });
      },
    },
  },

  // ---------- ミルの選び方 ----------
  "coffee-grinder-guide": {
    0: {
      guard: "山が狭いほど",
      html: (orig) =>
        compare({
          // 線の凡例は絵から外して HTML で出す（スマホで重ならないように）
          lineLegend: [
            { label: "そろわないミル", color: "#8a5a2b", dashed: true },
            { label: "そろうミル", color: "var(--mumu-blue)" },
          ],
          top: drawing(orig, {
            viewBox: "40 32 580 166",
            keep: noText,
            pins: [
              { x: 56, y: 190, text: "細かい", align: "start" },
              { x: 604, y: 190, text: "大きい", align: "end" },
            ],
          }),
          items: [
            { name: "微粉は出すぎる", lines: ["えぐみ・雑味"] },
            { name: "ねらった粒度", lines: ["澄んで安定した味"] },
            { name: "粗い粒は出きらない", lines: ["薄く酸っぱい"] },
          ],
          mobileCols: 1,
        }),
    },
    1: {
      guard: "刃の構造の違い",
      html: (orig) => {
        const pic = (x: number) => drawing(orig, { viewBox: `${x} 44 198 116`, keep: noText, maxWidth: 220 });
        return compare({
          items: [
            { visual: pic(8), name: "プロペラ式（羽根）", lines: ["羽根が高速で回って豆を切り刻む"], strong: ["粒の大小が混ざりやすい"] },
            { visual: pic(221), name: "臼式（コニカル）", lines: ["円すいの刃のすき間ですり潰しながら砕く"], strong: ["よくそろう（微粉はやや出る）"] },
            { visual: pic(434), name: "カット式（フラット）", lines: ["向かい合う平らな刃で外へ削り出す"], strong: ["もっともそろえやすい"] },
          ],
        });
      },
    },
    2: {
      guard: "暮らし方から降りていくと",
      html: () =>
        tree({
          title: "ミル選びのはじまり",
          root: "1日に何杯、挽きますか",
          branches: [
            { when: ["1〜2杯／持ち歩きたい", "静かに挽きたい日が多い"], answer: "手動ミル（臼式）", answerSub: "数千円〜1万円台が目安" },
            { when: ["3杯以上／朝は急ぎたい", "家族や来客のぶんも挽く"], answer: "電動ミル（臼式・カット式）", answerSub: "1万円台〜が目安" },
          ],
          foot: "エスプレッソも淹れるなら、より細かく段階調整できる上位機を（数万円〜が目安）",
        }),
    },
  },

  // ---------- コーヒー入門 ----------
  "coffee-beginners-guide": {
    0: {
      guard: "この記事の道筋",
      html: () =>
        steps({
          title: "コーヒー入門の学習マップ",
          items: [
            { name: "豆を知る", sub: "品種・産地・精製" },
            { name: "焙煎を知る", sub: "浅煎り〜深煎り" },
            { name: "挽く・淹れる", sub: "挽き目と比率" },
            { name: "保存を知る", sub: "飲み頃と変化" },
            { name: "楽しみを広げる", sub: "歴史・文化・ことば" },
          ],
          goal: "自分の一杯へ",
        }),
    },
    1: {
      guard: "シダモを焼き分けたとき",
      html: () =>
        scale({
          title: "同じ豆でも、焙煎度で味が変わる（エチオピア シダモ）",
          steps: [
            { label: "浅煎り", sub: "柑橘や花のような\nフルーティな酸", color: COFFEE[3] },
            { label: "中煎り", sub: "紅茶のような\n甘み", color: COFFEE[2] },
            { label: "深煎り", sub: "ダークチョコの\nような苦味", color: COFFEE[0] },
          ],
          ends: ["酸味・香り", "苦味・コク"],
        }),
    },
    2: {
      guard: "mumuの2種の飲み頃の目安",
      // 位置は元の図の軸（70〜610）の中の割合
      html: () =>
        ranges({
          title: "焙煎日からの「飲み頃」の目安",
          ticks: [
            { at: 0, label: "焙煎日" },
            { at: 33.3, label: "1週間" },
            { at: 66.7, label: "2週間" },
            { at: 100, label: "3週間〜" },
          ],
          marker: { at: 9.4, label: "発送（焙煎して2日以内）" },
          rows: [
            { label: "浅煎り", from: 50, to: 83.3, text: "約2週間頃が飲み頃" },
            { label: "深煎り", from: 33.3, to: 66.7, text: "1〜2週間頃が飲み頃" },
          ],
          note: "※浅煎りは2週目に酸味が落ち着きバランスへ。深煎りは2週目に甘さが出てマイルドに。豆や環境で前後します",
        }),
    },
    3: {
      guard: "原因の場所が分かれば",
      html: () =>
        tree({
          root: "いまの一杯、どう感じる？",
          branches: [
            { when: ["酸っぱくて苦手"], answer: "鮮度と焙煎度を確認", answerSub: "→「酸味が苦手な人へ」" },
            { when: ["苦すぎる"], answer: "豆と挽き目を見直す", answerSub: "→「苦味と豆の関係」" },
            { when: ["なんだか物足りない"], answer: "比率と濃度を見直す", answerSub: "→「お湯の比率」" },
          ],
        }),
    },
  },

  // ---------- コーヒーの濃さ ----------
  "coffee-strength": {
    0: {
      guard: "濃さ（縦）と抽出（横）は別の物差し",
      html: () =>
        grid3({
          yLabel: "濃さ（濃度）",
          xLabel: "抽出の進み具合 →",
          top: "濃い",
          bottom: "薄い",
          left: { name: "抽出が足りない", sub: "酸味が立ちやすい" },
          right: { name: "抽出が進みすぎ", sub: "苦味が出やすいとされる" },
          center: { name: "SCAの目安域", lines: ["濃度1.15〜1.35%", "抽出18〜22%"] },
        }),
    },
    1: {
      guard: "斜めの線が比率",
      html: (orig) =>
        compare({
          top: drawing(orig, {
            viewBox: "60 18 566 262",
            keep: noText,
            pins: [
              { x: 92, y: 24, text: "濃さ", align: "start" },
              { x: 340, y: 154, text: "SCAの目安域" },
              { x: 434, y: 34, text: "濃いめ", align: "start", color: "#8a5a2b" },
              { x: 626, y: 40, text: "標準", align: "end" },
              { x: 626, y: 134, text: "薄め", align: "end", color: "#8a5a2b" },
              { x: 534, y: 112, text: "比率", align: "start" },
              { x: 590, y: 266, text: "抽出の進み具合 →", align: "end" },
            ],
          }),
          items: [],
          note: "●＝挽き目・湯温・時間を動かすと、同じ比率の線の上を動く",
        }),
    },
    2: {
      guard: "湯で割るのは",
      html: () =>
        sum({
          parts: [
            { name: "濃いめに淹れた一杯", lines: [], color: COFFEE[1] },
            { name: "湯を足す", lines: [] },
          ],
          result: { name: ["ちょうどいい濃さ"], sub: "濃さ：下がる　／　抽出の進み具合：変わらない" },
        }),
    },
    3: {
      guard: "左から順に疑う",
      html: () =>
        steps({
          items: [
            { name: "量る", sub: "同じ一杯を再現" },
            { name: "比率", sub: "濃い・薄い" },
            { name: "挽き目", sub: "酸っぱい・軽い" },
            { name: "湯温・時間", sub: "挽き目の補助" },
            { name: "豆・焙煎度", sub: "好みの方向へ" },
          ],
          note: "動かすのは一度に1つ。変えた数字はメモに残す",
        }),
    },
  },
  // ===== 2026-11-29 第5弾（産地の記事） =====
  // 地図は元の図から輪郭だけを切り出し、産地の点に番号を重ねて、名前は下に並べる。
  // 横棒の長さは元の図の棒の長さ（帯に対する割合）。コーヒーそのものの味（チョコ・ナッツ・キャラメル・コク・苦味）だけ茶色

  // ---------- エチオピア ----------
  "ethiopia-coffee": {
    0: {
      guard: "エチオピアの主な産地の位置関係",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "80 24 488 252",
            keep: noText,
            pins: [
              { x: 470, y: 150, no: "1" },
              { x: 205, y: 150, no: "2" },
              { x: 315, y: 205, no: "3" },
              { x: 270, y: 228, no: "4" },
              { x: 372, y: 226, no: "5" },
            ],
          }),
          cols: 2,
          pcCols: 2,
          items: [
            { no: "1", name: "ハラー", desc: "東部・ナチュラル中心" },
            { no: "2", name: "リム／ジンマ", desc: "西部" },
            { no: "3", name: "シダモ" },
            { no: "4", name: "イルガチェフェ" },
            { no: "5", name: "グジ" },
          ],
          noteStrong: "南部——華やかな香りで知られる産地が集まる",
          notes: ["エチオピア（模式図・位置は目安）"],
        }),
    },
    1: {
      guard: "精製の違いで、同じ産地でも味の方向が変わります",
      html: () =>
        compare({
          items: [
            { name: "ウォッシュド（水洗式）", lines: ["果肉を除いて洗い、乾かす", "コーヒーの実 → 洗って乾燥"], strong: ["クリーン／花・柑橘・紅茶"] },
            { name: "ナチュラル（乾燥式）", lines: ["実をつけたまま天日で乾かす", "実ごと乾燥 → 甘みが移る"], strong: ["甘い／ベリー・完熟果実"] },
          ],
          mobileCols: 1,
        }),
    },
    2: {
      guard: "mumuのシダモ（浅煎り）に感じるフレーバー",
      html: () =>
        bars({
          title: "エチオピア シダモ（浅煎り）のフレーバー",
          rows: [
            { label: "柑橘（グレープフルーツ）", value: 90.5, color: "var(--mumu-blue)" },
            { label: "花（ベルガモット）", value: 82.1, color: "var(--mumu-blue)" },
            { label: "果実（アプリコット・グァバ）", value: 76.2, color: "#4343fe" },
            { label: "優しい甘み", value: 71.4, color: "#4343fe" },
            { label: "明るい酸", value: 85.7, color: "var(--mumu-blue)" },
          ],
          note: "※ mumuの焙煎での傾向。強さは相対的な目安で、数値化した測定値ではありません。",
        }),
    },
  },

  // ---------- ケニア ----------
  "kenya-coffee": {
    0: {
      guard: "ケニアの主な産地の位置関係",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "76 28 498 250",
            keep: noText,
            pins: [
              { x: 376, y: 84, text: "ケニア山" },
              { x: 330, y: 150, no: "1" },
              { x: 392, y: 158, no: "2" },
              { x: 348, y: 188, no: "3" },
              { x: 418, y: 192, no: "4" },
              { x: 300, y: 212, no: "5" },
              { x: 170, y: 175, no: "6" },
            ],
          }),
          cols: 2,
          items: [
            { no: "1", name: "ニエリ" },
            { no: "2", name: "キリニャガ" },
            { no: "3", name: "ムランガ" },
            { no: "4", name: "エンブ" },
            { no: "5", name: "キアンブ" },
            { no: "6", name: "キシイ", desc: "西部" },
          ],
          noteStrong: "中央高地——ケニア山の火山性土壌で育つ産地が集まる",
          notes: ["ケニア（模式図・位置は目安）"],
        }),
    },
    1: {
      guard: "鮮やかな酸と果実感が前に出やすく",
      html: () =>
        bars({
          title: "ケニアの風味の傾向",
          rows: [
            { label: "鮮やかな酸", value: 94.1, color: "var(--mumu-blue)" },
            { label: "カシス（黒すぐり）", value: 85.9, color: "#4343fe" },
            { label: "ベリーの果実感", value: 80.5, color: "#4343fe" },
            { label: "トマトのような旨み", value: 52.4, color: "#d4380a" },
            { label: "味の複雑さ", value: 90.7, color: "var(--mumu-blue)" },
          ],
        }),
    },
    2: {
      guard: "ケニア式の精製の一例",
      html: () =>
        steps({
          title: "ケニア式ダブルウォッシュド（一例）",
          pcCols: 4,
          items: [
            { name: "収穫" },
            { name: "果肉除去" },
            { name: "一次発酵", sub: "（乾式）" },
            { name: "水洗" },
            { name: "清水に浸す", sub: "（ソーキング）" },
            { name: "再度の水洗" },
            { name: "アフリカンベッドで", sub: "ゆっくり天日乾燥" },
          ],
          note: "発酵と水洗を分け、清水に浸す工程が、澄んだ酸の一因とされます",
        }),
    },
    3: {
      guard: "ケニアの等級は「豆の大きさ」の区分",
      html: () =>
        compare({
          title: "等級＝豆の大きさ（ふるいで選別）",
          intro: "大きなふるいの網目から順に落として選別する",
          items: [
            { visual: dot(40), name: "AA", lead: "大粒", lines: ["スクリーン約17〜18"] },
            { visual: dot(32), name: "AB", lead: "中粒", lines: ["スクリーン約15〜16"] },
            { visual: dot(30), name: "PB", lead: "丸い豆", lines: ["ピーベリー"] },
          ],
          note: "大きさ≠味の良し悪し",
          noteStrong: true,
        }),
    },
  },

  // ---------- コロンビア ----------
  "colombia-coffee": {
    0: {
      guard: "酸・甘み・コクが近い高さで並び",
      html: () =>
        bars({
          title: "コロンビアの風味の傾向",
          rows: [
            { label: "きれいな酸（柑橘・りんご）", value: 77.3, color: "var(--mumu-blue)" },
            { label: "甘み（キャラメル・ナッツ）", value: 81.1, color: COFFEE[2] },
            { label: "バランスの良さ", value: 90, color: "var(--mumu-blue)" },
            { label: "コク（中くらい）", value: 60, color: COFFEE[2] },
            { label: "苦味（控えめ）", value: 35.1, color: "#8282fe" },
          ],
        }),
    },
    1: {
      guard: "アンデス沿いに広がる主な産地",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "120 20 388 280",
            keep: noText,
            maxWidth: 420,
            pins: [
              { x: 236, y: 120, text: "アンデス山脈", align: "end", color: "#8a5a2b" },
              { x: 300, y: 108, no: "1" },
              { x: 320, y: 168, no: "2" },
              { x: 322, y: 205, no: "3" },
              { x: 286, y: 235, no: "4" },
              { x: 300, y: 262, no: "5" },
            ],
          }),
          cols: 2,
          pcCols: 2,
          items: [
            { no: "1", name: "アンティオキア", desc: "中部" },
            { no: "2", name: "トリマ" },
            { no: "3", name: "ウイラ" },
            { no: "4", name: "カウカ" },
            { no: "5", name: "ナリーニョ" },
          ],
          notes: ["コロンビア（模式図・位置は目安）"],
        }),
    },
    2: {
      guard: "ウォッシュドは果肉を洗ってから乾かす",
      html: () =>
        steps({
          title: "コロンビアで主流のウォッシュド（水洗式）",
          items: [{ name: "収穫" }, { name: "果肉除去" }, { name: "発酵・水洗" }, { name: "乾燥" }, { name: "脱殻" }],
          noteStrong: "果肉を洗い流すので、雑味が少なくクリーン",
          note: "産地の酸と甘みが、そのまま素直に表れやすい",
        }),
    },
    3: {
      guard: "明るいシダモと重厚なマンデリンの",
      // 位置は元の図の横位置（軸 70〜570 の中の割合）
      html: () =>
        spectrum({
          title: "明るさ ↔ 重厚さ で見る位置関係",
          ends: ["明るい・華やか", "重厚・どっしり"],
          stops: `var(--mumu-blue), ${COFFEE[2]}`,
          points: [
            { at: 12, name: "シダモ（浅煎り）", sub: "柑橘・花・明るい酸" },
            { at: 50, name: "コロンビア", sub: "酸と甘みのバランス", color: "#4343fe" },
            { at: 88, name: "マンデリン（深煎り）", sub: "アーシー・重厚なコク", color: COFFEE[2] },
          ],
        }),
    },
  },

  // ---------- ブラジル ----------
  "brazil-coffee": {
    0: {
      guard: "ナッツやチョコの香ばしさと甘み",
      html: () =>
        bars({
          title: "ブラジルコーヒーの風味の傾向",
          rows: [
            { label: "ナッツの香ばしさ", value: 89.3, color: COFFEE[2] },
            { label: "チョコ・キャラメル", value: 83.9, color: COFFEE[1] },
            { label: "甘み・まろやかさ", value: 80, color: "var(--mumu-blue)" },
            { label: "コク（ボディ）", value: 74.9, color: "var(--mumu-blue)" },
            { label: "酸味（控えめ）", value: 28, color: "#8282fe" },
          ],
          note: "※ 一般的に語られる傾向。強さは相対的な目安で、測定値ではありません。",
        }),
    },
    1: {
      guard: "ブラジルで多い二つの乾燥式",
      html: () =>
        compare({
          items: [
            { name: "ナチュラル（乾燥式）", lines: ["実をつけたまま天日で乾かす", "実ごと乾燥 → 甘みが移る"], strong: ["甘み・コクが強い／ナッツ・チョコ"] },
            { name: "パルプドナチュラル", lines: ["果肉を除き粘液質を残して乾かす", "粘液を残し乾燥 → 甘さと澄み"], strong: ["甘さとクリーンさが両立しやすい"] },
          ],
          mobileCols: 1,
        }),
    },
    2: {
      guard: "ブラジルの主な産地の位置関係",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "78 34 496 250",
            keep: noText,
            pins: [
              { x: 250, y: 150, no: "1" },
              { x: 300, y: 220, no: "2" },
              { x: 400, y: 180, no: "3" },
              { x: 430, y: 110, no: "4" },
              { x: 470, y: 200, no: "5" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "セラード・ミネイロ", desc: "内陸高原・均一で明快" },
            { no: "2", name: "スルデミナス", desc: "南部・甘くまろやか" },
            { no: "3", name: "モジアナ", desc: "山地・コク" },
            { no: "4", name: "バイーア", desc: "北東・新興" },
            { no: "5", name: "エスピリトサント" },
          ],
          notes: ["ブラジル南東部（模式図・位置は目安）。区分は流通上の目安で、境界は厳密なものではありません"],
        }),
    },
    3: {
      guard: "静かな土台があると",
      html: () =>
        tiers({
          rows: [
            { name: "まとまった一杯" },
            { name: "華やかな酸／個性的な香り" },
            { name: "土台：ブラジル", sub: "甘み・コク・低い酸" },
          ],
          note: "（イメージ図）",
        }),
    },
  },

  // ---------- グアテマラ ----------
  "guatemala-coffee": {
    0: {
      guard: "火山性土壌と高地の寒暖差",
      html: () =>
        steps({
          items: [
            { name: "火山・高地", sub: "火山灰の土／大きな寒暖差" },
            { name: "土と気候の働き", sub: "水はけがよい\nミネラルが豊か\n実がゆっくり熟す" },
          ],
          goal: "複雑な味わい（甘み・酸・コク）",
        }),
    },
    1: {
      guard: "甘い苦味と華やかな酸が同居しやすく",
      html: () =>
        bars({
          title: "グアテマラの風味の傾向（中煎りの目安）",
          rows: [
            { label: "チョコレートの甘い苦味", value: 88.9, color: COFFEE[1] },
            { label: "重厚なコク", value: 79.9, color: "var(--mumu-blue)" },
            { label: "スパイス・ナッツの香ばしさ", value: 70.9, color: COFFEE[2] },
            { label: "華やかな酸（柑橘・果実）", value: 68, color: "var(--mumu-blue)" },
            { label: "後味のなめらかさ", value: 82, color: "var(--mumu-blue)" },
          ],
        }),
    },
    2: {
      guard: "グアテマラの主な産地区分の位置関係",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "48 54 550 222",
            keep: noText,
            pins: [
              { x: 130, y: 132, no: "1" },
              { x: 150, y: 200, no: "2" },
              { x: 240, y: 188, no: "3" },
              { x: 285, y: 150, no: "4" },
              { x: 320, y: 185, no: "5", color: "#d4380a" },
              { x: 360, y: 222, no: "6" },
              { x: 400, y: 120, no: "7" },
              { x: 500, y: 175, no: "8" },
            ],
          }),
          cols: 2,
          pcCols: 2,
          items: [
            { no: "1", name: "ウエウエテナンゴ" },
            { no: "2", name: "サンマルコス" },
            { no: "3", name: "アティトラン" },
            { no: "4", name: "アカテナンゴ" },
            { no: "5", name: "アンティグア" },
            { no: "6", name: "フライハネス" },
            { no: "7", name: "コバン" },
            { no: "8", name: "ヌエボオリエンテ" },
          ],
          notes: ["赤=アンティグア（看板産地）／区分・境界は流通上の目安です", "グアテマラ（模式図・位置は目安）"],
        }),
    },
    3: {
      guard: "ウォッシュドは後味が澄み",
      html: () =>
        steps({
          items: [{ name: "収穫" }, { name: "果肉除去" }, { name: "発酵・水洗" }, { name: "乾燥" }, { name: "生豆", sub: "クリーン" }],
          note: "果肉を除いて洗うことで雑味が減り、産地本来の華やかさが素直に出る\n→ グアテマラの複雑さ・明るい酸が、澄んだ形で味わえる",
        }),
    },
  },

  // ---------- タンザニア ----------
  "tanzania-coffee": {
    0: {
      guard: "タンザニアの主な産地の位置関係",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "78 40 490 240",
            keep: noText,
            pins: [
              { x: 464, y: 62, text: "キリマンジャロ山" },
              { x: 440, y: 120, no: "1" },
              { x: 250, y: 222, no: "2" },
              { x: 150, y: 120, no: "3" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "アルーシャ／モシ", desc: "北東部・山麓" },
            { no: "2", name: "ムベヤ／ムボジ", desc: "南部高地" },
            { no: "3", name: "ブコバ", desc: "ビクトリア湖畔" },
          ],
          noteStrong: "高原・火山のふもとに産地が点在する",
          notes: ["タンザニア（模式図・位置は目安）"],
        }),
    },
    1: {
      guard: "AAは最も大きなクラス",
      html: () =>
        compare({
          title: "スクリーンサイズによる等級（イメージ）",
          items: [
            { visual: dot(40), name: "AA", lines: ["最も大きい"] },
            { visual: dot(34), name: "A", lines: ["大きい"] },
            { visual: dot(28), name: "AB", lines: ["中くらい"] },
            { visual: dot(28), name: "PB", lines: ["丸い豆（別枠）"] },
          ],
          note: "※ 大きさの等級で、味の優劣を直接示すものではありません。PBは形による区分です。",
          mobileCols: 2,
        }),
    },
    2: {
      guard: "明るい酸とコクが前に出やすい",
      html: () =>
        bars({
          title: "キリマンジャロの風味の傾向",
          rows: [
            { label: "明るい酸味", value: 90.8, color: "var(--mumu-blue)" },
            { label: "柑橘（レモン・オレンジ）", value: 78.9, color: "var(--mumu-blue)" },
            { label: "しっかりしたコク", value: 84.2, color: "var(--mumu-blue)" },
            { label: "ベリー・果実の甘い香り", value: 60.5, color: "#4343fe" },
            { label: "苦味（焙煎で変わる）", value: 44.7, color: COFFEE[2] },
          ],
        }),
    },
    3: {
      guard: "ピーベリーは、実の中に1粒だけ",
      html: (orig) =>
        compare({
          items: [
            { visual: drawing(orig, { viewBox: "20 56 290 116", keep: noText }), name: "通常の豆（フラットビーン）", lines: ["平らな面を持つ豆が2粒"] },
            { visual: drawing(orig, { viewBox: "330 56 290 116", keep: noText }), name: "ピーベリー（PB）", lines: ["1粒だけが丸く育つ"] },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- コスタリカ ----------
  "costa-rica-coffee": {
    0: {
      guard: "ハニープロセスがコスタリカで育った背景",
      html: () =>
        steps({
          items: [
            { name: "ブラジル生まれの発想", sub: "パルプドナチュラル\n果肉を除き、ぬめりを残して乾かす" },
            { name: "コスタリカの事情", sub: "水を守る規制が厳しい\n→ 水を使わない精製へ\n価格低迷で小さな農園が「自分の味」を探した" },
            { name: "ハニープロセス", sub: "ホワイト→ブラックの細かな体系に発展\n農園の看板の味に" },
          ],
          noteStrong: "発想はブラジル、育てたのはコスタリカ——と語られることが多い流れです",
        }),
    },
    1: {
      guard: "ハニーの度合い",
      html: () =>
        scale({
          title: "ハニーの度合い（残すぬめりの量で呼び分け）",
          steps: [
            // 色は元の図のグラデーションの4点（ぬめりの色）
            { label: "ホワイト", color: "#f3eede" },
            { label: "イエロー", color: "#e9d9a6" },
            { label: "レッド", color: "#d98f6a" },
            { label: "ブラック", color: "#6b4423" },
          ],
        }) +
        compare({
          items: [
            { name: "← ぬめり：少なめ", lines: ["乾燥：速い", "味：クリーン・軽やか"] },
            { name: "ぬめり：多め →", strong: ["乾燥：日陰でゆっくり", "味：甘み・コク・果実感"] },
          ],
          note: "境界は農園ごとの目安で、厳密な規格ではありません",
          mobileCols: 2,
        }),
    },
    2: {
      guard: "共同精製とマイクロミルの違い",
      html: () =>
        flows({
          rows: [
            {
              name: "従来：大きな工場に集めて精製",
              steps: [{ name: "農家A・B・C" }, { name: "大きな精製工場", sub: "豆が混ざる" }, { name: "「地域の味」として出荷" }],
            },
            {
              name: "マイクロミル：農園ごとに精製",
              steps: [
                { name: "農園A" },
                { name: "自前の小さな精製所", sub: "ハニーの度合いも自分で決める" },
                { name: "農園の味がそのまま残る", sub: "作り手をたどれる・精製の実験ができる" },
              ],
            },
          ],
          note: "2000年代に広がったこの動きは「マイクロミル革命」とも呼ばれるとされます",
        }),
    },
  },
  // ===== 2026-11-29 第6弾 =====

  // ---------- コーヒーの産地 ----------
  "coffee-origins": {
    0: {
      guard: "ラベルの項目は、産地という住所の絞り込み",
      html: () =>
        defs({
          title: "ラベルの読み方（エチオピア シダモの例）",
          rows: [
            { k: "生産国", v: "エチオピア" },
            { k: "生産地域", v: "シダモ県ベンサ" },
            { k: "農園・精製所", v: "ボナズリア・ウォッシングステーション" },
            { k: "品種", v: "原生品種（Heirloom）" },
            { k: "精製方法", v: "ウォッシュド" },
            { k: "焙煎度", v: "浅煎り" },
          ],
          note: "上から下へ、「住所」が細かくなっていきます",
        }),
    },
    1: {
      guard: "主な産地は赤道をはさむ帯に並びます",
      // 番号は産地の点に重ねる。近い点どうしは少しずらして重ならないようにする。濃い青＝mumuで扱う産地
      html: (orig) =>
        parts({
          title: "世界の主なコーヒー産地（模式図）",
          art: drawing(orig, {
            viewBox: "16 36 608 270",
            keep: noText,
            pins: [
              { x: 22, y: 160, text: "赤道", align: "start", color: "#d4380a" },
              { x: 620, y: 248, text: "コーヒーベルト（南北およそ25度）", align: "end" },
              { x: 76, y: 128, no: "1", color: "#8282fe" },
              { x: 140, y: 110, no: "2", color: "#8282fe" },
              { x: 104, y: 158, no: "3", color: "#8282fe" },
              { x: 150, y: 172, no: "4", color: "#8282fe" },
              { x: 178, y: 200, no: "5", color: "#8282fe" },
              { x: 356, y: 144, no: "6" },
              { x: 382, y: 174, no: "7", color: "#8282fe" },
              { x: 348, y: 198, no: "8", color: "#8282fe" },
              { x: 556, y: 138, no: "9", color: "#8282fe" },
              { x: 520, y: 180, no: "10" },
            ],
          }),
          cols: 2,
          items: [
            { no: "1", name: "グアテマラ", desc: "中南米" },
            { no: "2", name: "ジャマイカ", desc: "中南米" },
            { no: "3", name: "パナマ", desc: "中南米" },
            { no: "4", name: "コロンビア", desc: "中南米" },
            { no: "5", name: "ブラジル", desc: "中南米" },
            { no: "6", name: "エチオピア", desc: "アフリカ・mumuで扱う産地" },
            { no: "7", name: "ケニア", desc: "アフリカ" },
            { no: "8", name: "タンザニア", desc: "アフリカ" },
            { no: "9", name: "ベトナム", desc: "アジア太平洋" },
            { no: "10", name: "インドネシア", desc: "アジア太平洋・mumuで扱う産地" },
          ],
          notes: ["模式図：大陸の形や位置は正確ではありません。濃い青の番号はmumuで扱う産地"],
        }),
    },
    2: {
      guard: "好みから産地への道しるべ",
      html: () =>
        tree({
          root: "どんな一杯が好き？",
          branches: [
            { when: ["華やか・フルーティ"], answer: "→ アフリカへ", answerSub: "エチオピア／ケニア／タンザニア" },
            { when: ["まろやか・バランス"], answer: "→ 中南米へ", answerSub: "ブラジル／コロンビア／グアテマラ" },
            { when: ["苦味とコク"], answer: "→ アジア太平洋へ", answerSub: "インドネシア（マンデリン）" },
          ],
          foot: "特別な一杯を探す日は：ブルーマウンテン／ゲイシャという寄り道もあります",
        }),
    },
    3: {
      guard: "焙煎度による主役の移り変わり",
      html: () =>
        scale({
          title: "同じシダモでも、焙煎度で主役が変わる",
          steps: [
            { label: "浅煎り", sub: "柑橘や花のような\nフルーティな酸", color: COFFEE[3] },
            { label: "中煎り", sub: "紅茶のような甘み", color: COFFEE[2] },
            { label: "深煎り", sub: "ダークチョコのような\n苦味", color: COFFEE[0] },
          ],
          note: "※mumuの焙煎での傾向。豆やプロファイルによって変わります",
        }),
    },
  },

  // ---------- ブルーマウンテン ----------
  "blue-mountain-coffee": {
    0: {
      guard: "ブルーマウンテンと名乗れるのは",
      html: (orig) =>
        parts({
          title: "ジャマイカ（模式図・位置と形は目安）",
          art: drawing(orig, {
            viewBox: "50 116 560 116",
            keep: noText,
            pins: [
              { x: 200, y: 182, no: "1", color: "#8282fe" },
              { x: 520, y: 194, no: "2" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "中〜西部", desc: "別の等級で流通" },
            { no: "2", name: "ブルーマウンテン地区", desc: "島の東部・限られた山の斜面／標高およそ910〜1,700mが目安とされる" },
          ],
          notes: ["※区分・標高帯は管理制度上の目安で、境界は厳密な地図ではありません"],
        }),
    },
    1: {
      guard: "全体が整って感じられるのがバランス型",
      html: () =>
        bars({
          title: "ブルーマウンテンの風味の傾向（バランス型）",
          rows: [
            { label: "酸味（穏やか）", value: 63, color: "var(--mumu-blue)" },
            { label: "甘み", value: 68, color: "var(--mumu-blue)" },
            { label: "コク（ボディ）", value: 62, color: COFFEE[2] },
            { label: "香り", value: 67, color: "var(--mumu-blue)" },
            { label: "クリーンさ", value: 75, color: "var(--mumu-blue)" },
          ],
          note: "※ 一般に語られる傾向を相対的な目安で示したもの。数値化した測定値ではありません。",
        }),
    },
    2: {
      guard: "狭い産地・少ない生産量",
      html: () =>
        converge({
          title: "「希少で高級」を分解すると",
          items: [
            { name: "栽培できる地域が狭い" },
            { name: "生産量がもともと少ない" },
            { name: "急な斜面で手摘み・手間大" },
            { name: "公的機関の認定・管理" },
            { name: "＋ 樽での輸送", sub: "独特のコスト" },
          ],
          result: "希少で高級とされる",
          pcCols: 3,
        }),
    },
    3: {
      guard: "両端の味を知ると",
      html: () =>
        spectrum({
          title: "味の両端と、その真ん中",
          ends: ["華やか・軽やか", "重厚・アーシー"],
          stops: `var(--mumu-blue), ${COFFEE[2]}`,
          points: [
            { at: 6, name: "エチオピア シダモ", sub: "（浅煎り）" },
            { at: 50, name: "ブルーマウンテン", sub: "バランス（このあたり）", color: "#4343fe" },
            { at: 94, name: "マンデリン", sub: "（深煎り）", color: COFFEE[2] },
          ],
          note: "※ 位置は味の方向をイメージ化した目安で、優劣を示すものではありません。",
        }),
    },
  },

  // ---------- ゲイシャ ----------
  "geisha-coffee": {
    0: {
      guard: "ゲイシャの価格は",
      html: () =>
        converge({
          items: [
            { name: "際立った香り", sub: "ジャスミン・ベルガモット・紅茶" },
            { name: "育てにくさ・希少性", sub: "収量が少なく、高地でしか本領が出ない" },
            { name: "発見の物語", sub: "パナマ・エスメラルダで品質が見いだされた" },
          ],
          result: "オークションでの高値",
          resultSub: "需要が価格を押し上げる",
        }),
    },
    1: {
      guard: "ゲイシャの旅路",
      html: () =>
        timeline({
          items: [
            { when: "エチオピア", name: "〜1930年代とされる", what: "南西部・ゲシャ近郊の森で採集" },
            { when: "中米へ", name: "1950年代ごろ", what: "研究機関のコレクションへ" },
            { when: "パナマへ", what: "耐病性を期待して各農園へ配布" },
            { when: "エスメラルダ", name: "2000年代なかば", what: "際立った品質が見いだされる" },
          ],
        }),
    },
    2: {
      guard: "花や紅茶のような華やかさ",
      html: () =>
        bars({
          title: "ゲイシャに感じられるフレーバーの傾向",
          rows: [
            { label: "花（ジャスミン）", value: 94.2, color: "var(--mumu-blue)" },
            { label: "ベルガモット", value: 86.5, color: "var(--mumu-blue)" },
            { label: "桃・トロピカル", value: 79.8, color: "#4343fe" },
            { label: "柑橘", value: 76, color: "#4343fe" },
            { label: "紅茶のような質感", value: 89.4, color: "var(--mumu-blue)" },
          ],
          note: "※ ゲイシャ全般で語られやすい傾向。土地・精製・焙煎で変わり、数値化した測定値ではありません。",
        }),
    },
  },

  // ---------- 品種 ----------
  "coffee-varieties": {
    0: {
      guard: "アラビカ種の主な栽培品種の系統",
      html: () =>
        family({
          root: "アラビカ種",
          groups: [
            { name: "ティピカ系", kids: ["マラゴジッペ", "ムンドノーボ ※"] },
            { name: "ブルボン系", kids: ["カトゥーラ", "カトゥアイ ※", "パカス", "SL28・SL34"] },
            { name: "エチオピア在来系", kids: ["ゲイシャ（ゲシャ）", "原生品種（Heirloom）"] },
          ],
          foot: "※ ムンドノーボ・カトゥアイなどは系統をまたぐ交配種。パカマラ（パカス×マラゴジッペ）も両系統にまたがる。",
        }),
    },
    1: {
      guard: "粒の大きさの比較",
      html: (orig) => {
        const bean = (cx: number) => drawing(orig, { viewBox: `${cx - 50} 14 100 132`, keep: noText, maxWidth: 110 });
        return compare({
          items: [
            { visual: bean(130), name: "標準的な豆", lines: ["ティピカ・ブルボン等"] },
            { visual: bean(320), name: "マラゴジッペ", lines: ["ティピカの大粒変異"] },
            { visual: bean(510), name: "パカマラ", lines: ["パカス×マラゴジッペ"] },
          ],
        });
      },
    },
    2: {
      guard: "代表品種のフレーバー傾向",
      // 位置は元の図の点の横位置（軸 60〜600 の中の割合）
      html: () =>
        spectrum({
          title: "品種で変わる味の傾向（相対的な目安）",
          ends: ["明るい酸・華やかな香り", "甘み・コク・落ち着き"],
          stops: `var(--mumu-blue), ${COFFEE[2]}`,
          points: [
            { at: 11.1, name: "ゲイシャ" },
            { at: 23.1, name: "原生品種" },
            { at: 35.2, name: "SL28" },
            { at: 52.8, name: "ティピカ", color: COFFEE[2] },
            { at: 66.7, name: "パカマラ", color: COFFEE[2] },
            { at: 77.8, name: "ブルボン", color: COFFEE[2] },
            { at: 90, name: "ムンドノーボ", color: COFFEE[2] },
          ],
          note: "※ 精製・産地・焙煎で位置は動きます。品種そのものの断定ではなく、語られやすい傾向の目安です。",
        }),
    },
  },

  // ---------- 精製方法 ----------
  "coffee-processing-methods": {
    0: {
      guard: "精製は、この果肉とぬめりをどう取り除くか",
      // 色は元の図の層の色
      html: () =>
        rings({
          layers: [
            { name: "外皮（スキン）", color: "#d4380a" },
            { name: "果肉（フルーツ）", color: "#e0a482" },
            { name: "ミューシレージ", desc: "糖分を含むぬめり", color: "#f4d270" },
            { name: "パーチメント（内果皮）", color: "#ece0c8" },
            { name: "シルバースキン（銀皮）", color: "#eef0ff" },
            { name: "種子＝生豆", desc: "これがコーヒー", color: "#7fa07a" },
          ],
        }),
    },
    1: {
      guard: "3つの精製法を工程で比較",
      html: () =>
        table({
          cols: ["果肉除去", "ミューシレージ", "乾燥"],
          rows: [
            { label: "ウォッシュド", cells: ["果肉を除く", "発酵・水洗で除去", "パーチメントのまま乾かす"] },
            { label: "ナチュラル", cells: ["除かない", "果肉ごと残す", "果実まるごと乾かす"] },
            { label: "ハニー", cells: ["果肉を除く", "ぬめりを残して乾かす", "ぬめりを付けたまま乾かす"] },
          ],
        }),
    },
    2: {
      guard: "精製法ごとの味の位置どり",
      html: () =>
        spectrum({
          ends: ["クリーン・明るい酸", "果実感・甘み・ボディ"],
          stops: `var(--mumu-blue), #8282fe, ${COFFEE[2]}`,
          points: [
            { at: 19.6, name: "ウォッシュド", sub: "すっきり・透明感" },
            { at: 51.8, name: "ハニー", sub: "甘みとバランス", color: "#8282fe" },
            { at: 83.9, name: "ナチュラル", sub: "ジューシー・厚み", color: COFFEE[2] },
          ],
          note: "※スマトラ式（マンデリン等）は、さらに低い酸味で重い、土のような傾向へ寄ります",
        }),
    },
  },

  // ---------- 標高 ----------
  "coffee-altitude": {
    0: {
      guard: "登るほど夜が冷え",
      html: () =>
        tiers({
          title: "標高と寒暖差、成熟スピード（模式図）",
          rows: [
            { name: "高地", range: "約1,200m〜", sub: "昼はあたたかく、夜はぐっと冷える\n→ 寒暖差が大きい\n→ 実がゆっくり熟す" },
            { name: "低地", range: "〜約800m", sub: "夜もあたたかいまま\n→ 寒暖差が小さく、実は速く熟す" },
          ],
          note: "気温は標高が上がるほど下がります（100mでおよそ0.6℃・一般的な目安）。",
        }),
    },
    1: {
      guard: "高地の実は、たくわえる時間が長い",
      // 棒の長さは元の図の長さ（時間の軸 110〜592 に対する割合）
      html: () =>
        bars({
          title: "開花から収穫までの時間（模式図）",
          rows: [
            { label: "低地の実 — 速く熟す", value: 41.5, color: "#8282fe" },
            { label: "高地の実 — ゆっくり熟す", value: 78.8, color: "var(--mumu-blue)" },
          ],
          noteStrong: "熟す時間が長いぶん、糖や酸をたくわえるとされます",
          note: "期間は産地や品種で大きく変わるため、長さの違いのイメージです。",
        }),
    },
    2: {
      guard: "同じ「等級」でも、測っているものが違います",
      html: () =>
        compare({
          title: "等級のものさしは、国によって違う",
          items: [
            { name: "標高で決める", lead: "SHB・HB・SHG・HG など", lines: ["グアテマラ、コスタリカ、メキシコ、ホンジュラス、ニカラグア など"], strong: ["意味：高地育ち＝硬く締まった豆"] },
            { name: "大きさで決める", lead: "AA・AB、スプレモ など", lines: ["ケニア、タンザニア、コロンビア など"], strong: ["意味：ふるいの網目による粒の大きさ"] },
          ],
          note: "どちらも品質の目印ですが、標高そのものを示すのは左の仕組みだけです。",
          mobileCols: 2,
        }),
    },
  },

  // ---------- シングルオリジンとブレンド ----------
  "single-origin-vs-blend": {
    0: {
      guard: "出どころが一つか複数か",
      html: (orig) =>
        compare({
          items: [
            { visual: drawing(orig, { viewBox: "16 56 292 164", keep: noText, maxWidth: 260 }), name: "シングルオリジン", lines: ["ひとつの産地・農園"] },
            { visual: drawing(orig, { viewBox: "332 56 292 164", keep: noText, maxWidth: 260 }), name: "ブレンド", lines: ["性格の違う複数の豆"] },
          ],
          mobileCols: 2,
        }),
    },
    1: {
      guard: "個性を高くとがらせるか",
      html: (orig) =>
        compare({
          items: [
            { visual: drawing(orig, { viewBox: "30 36 264 132", keep: noText, maxWidth: 260 }), name: "シングルオリジン", lines: ["一つの個性が際立つ", "香りや酸がまっすぐ"] },
            { visual: drawing(orig, { viewBox: "346 36 264 132", keep: noText, maxWidth: 260 }), name: "ブレンド", lines: ["角がとれて釣り合う", "全体がまとまる"] },
          ],
          mobileCols: 2,
        }),
    },
    2: {
      guard: "今日の気分がどちらに近いか",
      html: () =>
        tree({
          root: "どう楽しみたい？",
          branches: [
            { when: ["・産地の個性や香りを味わいたい", "・いろいろ飲み比べたい", "・季節ごとの移ろいを追いたい"], answer: "シングルオリジン" },
            { when: ["・毎日ほぼ同じ味で飲みたい", "・飲み飽きない安定を求める", "・ミルクや砂糖と合わせたい"], answer: "ブレンド" },
          ],
        }),
    },
  },
  // ===== 2026-11-29 第7弾（最後の8記事） =====

  // ---------- 集中と脳 ----------
  // 健康に触れる記事なので、元の図の但し書き（動物実験・模式図など）はすべて残す
  "coffee-focus-brain": {
    0: {
      guard: "眠気の側の経路をふさいでいる",
      html: (orig) =>
        parts({
          art: drawing(orig, {
            viewBox: "24 82 592 100",
            keep: noText,
            pins: [
              { x: 374, y: 128, text: "✕", color: "#d4380a" },
              { x: 320, y: 96, text: "カフェイン", color: "#8a5a2b" },
              { x: 446, y: 100, text: "アデノシン", align: "start" },
              { x: 34, y: 100, text: "細胞膜", align: "start" },
              { x: 320, y: 170, text: "アデノシン受容体" },
            ],
          }),
          items: [],
          noteStrong: "受容体が空いていないと、眠気を伝える信号は始まらない",
        }),
    },
    1: {
      guard: "覚醒を担うのはA1ではなくA2A受容体",
      html: () =>
        compare({
          title: "どちらの受容体が覚醒を担っているか",
          items: [
            { name: "A1受容体を欠いたマウス", lines: ["カフェインを投与"], strong: ["→ 覚醒した"], more: ["A1は覚醒の担い手ではない"] },
            { name: "A2A受容体を欠いたマウス", lines: ["カフェインを投与"], strong: ["→ 覚醒しなかった"], more: ["覚醒はA2Aに依存している"] },
          ],
          note: "投与量は5・10・15mg/kg。ラットでは側坐核シェルのA2Aを抑えると覚醒作用が消えた（コアや他の領域では消えない）",
          warn: "いずれも動物を対象にした実験です",
          mobileCols: 2,
        }),
    },
    2: {
      guard: "普段飲まない人の水準を超えるかどうか",
      // 棒の高さと水準の線は、元の図の高さ（基線 178 から上 142 に対する割合）
      html: () =>
        levels({
          title: "二つの説は「どこまで上がるか」で分かれる",
          level: { label: "普段飲まない人の水準", at: 58 },
          groups: [
            {
              title: "「純粋な増強」説",
              bars: [
                { label: "抜いたとき", h: 34, color: "var(--mumu-pale)" },
                { label: "飲んだとき", h: 82, color: COFFEE[2] },
              ],
              foot: "水準を超えて上がる",
            },
            {
              title: "「離脱の回復」説",
              bars: [
                { label: "抜いたとき", h: 34, color: "var(--mumu-pale)" },
                { label: "飲んだとき", h: 58, color: "var(--mumu-blue)" },
              ],
              foot: "水準まで戻るだけ",
            },
          ],
          note: "※ 説の違いを示す模式図です。実測値のグラフではありません",
        }),
    },
    3: {
      guard: "持続的注意は回復したが",
      // 列の名前は番号にして下に並べる（スマホで重ならないように）
      html: (orig) =>
        parts({
          title: "同じ実験のなかで、戻るものと戻らないものが分かれた",
          // 列（条件）は 1〜3、行（測ったもの）は A・B の番号にして、名前は下に並べる（スマホで重ならないように）
          art: drawing(orig, {
            viewBox: "104 36 410 156",
            keep: noText,
            maxWidth: 460,
            pins: [
              { x: 150, y: 54, no: "1" },
              { x: 320, y: 54, no: "2" },
              { x: 490, y: 54, no: "3" },
              { x: 120, y: 86, no: "A" },
              { x: 120, y: 152, no: "B" },
            ],
          }),
          cols: 1,
          pcCols: 2,
          items: [
            { no: "1", name: "眠れた朝" },
            { no: "2", name: "徹夜のあと" },
            { no: "3", name: "徹夜＋カフェイン200mg" },
            { no: "A", name: "持続的注意", desc: "→ 戻った" },
            { no: "B", name: "手順の保持", desc: "→ 戻らなかった" },
          ],
        }),
    },
  },

  // ---------- デカフェ ----------
  "decaf-coffee": {
    0: {
      guard: "カフェインを取り除く3つの代表的な方法",
      html: (orig) => {
        const icon = (cx: number) =>
          drawing(orig, { viewBox: `${cx - 45} 34 90 76`, keep: (t) => (t.text === "CO₂" ? { text: t.text } : null), maxWidth: 90 });
        return compare({
          items: [
            { visual: icon(111), name: "スイスウォーター", lines: ["水に溶かして除去"], strong: ["薬品を使わない"] },
            { visual: icon(321), name: "二酸化炭素", lines: ["高圧のCO₂で抽出"], strong: ["香りが残りやすい"] },
            { visual: icon(531), name: "有機溶媒", lines: ["溶剤で溶かし出す"], strong: ["安価で広く普及"] },
          ],
        });
      },
    },
    1: {
      guard: "デカフェのカフェインはごくわずか",
      // 棒の長さは元の図の長さ（440 に対する割合）
      html: () =>
        bars({
          title: "一杯（約240ml）あたりのカフェイン量の目安",
          rows: [
            { label: "通常のコーヒー — 約95mg", value: 100, color: COFFEE[2] },
            { label: "デカフェ — 約2〜5mg（多くても15mgほど）", value: 5.2, color: "var(--mumu-blue)" },
          ],
          note: "※製法や淹れ方で変わります。デカフェもカフェインはゼロではありません",
        }),
    },
    2: {
      guard: "カフェイン量を一日のなかでゆるやかに下げていく",
      html: () =>
        scale({
          title: "時間帯で、カフェインと付き合う",
          steps: [
            { label: "朝", sub: "通常の豆で目を覚ます", color: COFFEE[1] },
            { label: "夕", sub: "ほどほどに", color: COFFEE[3] },
            { label: "夜", sub: "デカフェで静かに", color: COFFEE[4] },
          ],
          ends: ["カフェインは多め", "少なめ"],
        }),
    },
  },

  // ---------- 用語集 ----------
  "coffee-glossary": {
    0: {
      guard: "産地から一杯まで",
      html: () =>
        steps({
          items: [
            { name: "産地", sub: "どこで育つか" },
            { name: "豆", sub: "品種・精製" },
            { name: "焙煎", sub: "煎り具合" },
            { name: "抽出", sub: "淹れ方" },
            { name: "味わい", sub: "香り・質感" },
          ],
          note: "用語は、この5つのどこに属するかで整理できます",
        }),
    },
    1: {
      guard: "精製方法の代表的な3つ",
      html: () =>
        compare({
          title: "精製（プロセス）",
          items: [
            { name: "ウォッシュド", lines: ["果肉を洗い流す", "澄んだ酸とクリーンな後味になりやすい"] },
            { name: "ナチュラル", lines: ["実ごと乾かす", "甘くフルーティな印象が出やすい"] },
            { name: "ハニー", lines: ["果肉を一部残す", "中間的で甘みの乗りやすい方法"] },
          ],
        }),
    },
    2: {
      guard: "味わいの4つの物差し",
      html: () =>
        compare({
          items: [
            { name: "酸味", lead: "アシディティ", lines: ["明るく爽やか"] },
            { name: "苦味", lead: "ビター", lines: ["深煎りで増す"] },
            { name: "コク", lead: "ボディ", lines: ["口に感じる厚み"] },
            { name: "余韻", lead: "アフターテイスト", lines: ["飲んだあとの香味"] },
          ],
          mobileCols: 2,
        }),
    },
  },

  // ---------- 苦味と豆 ----------
  "coffee-bitterness-beans": {
    0: {
      guard: "苦味の強さは、この3つの掛け合わせ",
      html: () =>
        compare({
          items: [
            { name: "焙煎度", lines: ["深いほど苦く"] },
            { name: "豆", lines: ["種類・精製で変わる"] },
            { name: "淹れ方", lines: ["高温・長時間・細挽き"] },
          ],
          mobileCols: 1,
        }),
    },
    1: {
      guard: "目指したいのは左",
      html: () =>
        compare({
          items: [
            { name: "良い苦味", lines: ["甘み・コクを伴う", "後味が丸くほどける"] },
            { name: "えぐみ・雑味", lines: ["渋み・こげ・雑味", "舌に刺さって残る"] },
          ],
          mobileCols: 2,
        }),
    },
    2: {
      guard: "3つのつまみを右へ回すほど",
      html: () =>
        dials({
          rows: [
            { label: "湯温", left: "低め・90℃前後", right: "高め・熱湯に近い" },
            { label: "抽出時間", left: "短め", right: "長め" },
            { label: "挽き目", left: "粗め", right: "細かめ" },
          ],
          warn: "右へ行きすぎると、苦味は「えぐみ」に変わります",
        }),
    },
  },

  // ---------- 酸味が苦手 ----------
  "coffee-acidity-dislike": {
    0: {
      guard: "酸味が苦手に感じる原因は",
      html: () =>
        compare({
          items: [
            { name: "浅煎りの豆", lines: ["酸味がそもそも主役"] },
            { name: "劣化した酸", lines: ["古い豆・粉で酸が荒れる"] },
            { name: "淹れ方のクセ", lines: ["低温・短時間で酸が立つ"] },
          ],
          mobileCols: 1,
        }),
    },
    1: {
      guard: "由来がまるで違います",
      html: () =>
        compare({
          items: [
            {
              name: "良い酸味",
              lines: ["果実のような明るい甘酸っぱさ", "レモンやりんごを思わせる", "冷めても心地よく、後味は澄む"],
              strong: ["焙煎や豆の個性からくる酸"],
            },
            {
              name: "劣化した酸っぱさ",
              lines: ["ツンと刺さる、不快な酸", "酢や古い油のような匂い", "飲むと思わず顔をしかめる"],
              strong: ["劣化・淹れ方の失敗からくる酸"],
            },
          ],
          mobileCols: 1,
        }),
    },
    2: {
      guard: "焙煎度・淹れ方・鮮度",
      html: () =>
        tree({
          root: "酸味が苦手",
          branches: [
            { when: [], answer: "焙煎度", answerSub: "中煎り〜深煎りに上げる" },
            { when: [], answer: "淹れ方", answerSub: "湯温を上げ、細かく挽き、長めに抽出" },
            { when: [], answer: "鮮度", answerSub: "新鮮な豆を、早めに飲み切る" },
          ],
          foot: "いずれも「酸をやわらげる」方向へ",
        }),
    },
  },

  // ---------- ギフト ----------
  "coffee-gift-guide": {
    0: {
      guard: "上の段は「分かっていること」",
      html: () =>
        compare({
          title: "相手について、どこまで分かっていますか",
          items: [
            {
              name: "① 分かる",
              lines: ["使っている器具を知っている", "焙煎度の好みも聞いている", "一緒に飲んだことがある"],
              strong: ["→ 狙って贈れる"],
              more: ["豆のままで渡せる", "焙煎度を指定して選べる", "量も相手の杯数に合わせる"],
            },
            {
              name: "② 半分分かる",
              lines: ["毎日飲むことは知っている", "器具までは分からない", "好みも聞けていない"],
              strong: ["→ 形を合わせて贈る"],
              more: ["挽き方を相手に合わせる", "豆か粉かの判断を残す", "器具を前提にしない形に"],
            },
            {
              name: "③ 分からない",
              lines: ["「コーヒー好き」という", "ラベルだけがある", "器具も好みも未知"],
              strong: ["→ 選択肢ごと渡す"],
              more: ["真ん中に寄せない", "浅煎りと深煎りの両端を", "相手に決めてもらう"],
            },
          ],
          mobileCols: 1,
        }),
    },
    1: {
      guard: "曲線の形は方向を示すためのもの",
      html: (orig) =>
        compare({
          title: "焙煎からの日数と、味の動き",
          top: drawing(orig, {
            viewBox: "40 40 570 200",
            keep: noText,
            pins: [
              { x: 332, y: 196, text: "飲み頃の帯" },
              { x: 62, y: 58, text: "強", align: "end" },
              { x: 62, y: 206, text: "弱", align: "end" },
              { x: 150, y: 70, text: "香り・フレーバー", align: "start", color: "#8a5a2b" },
              { x: 438, y: 56, text: "甘み", align: "start" },
              { x: 76, y: 228, text: "焙煎日", align: "start" },
              { x: 255, y: 228, text: "1週間" },
              { x: 410, y: 228, text: "2週間" },
              { x: 560, y: 228, text: "3週間" },
            ],
          }),
          items: [],
          note: "点線のあたり：mumuは焙煎から2日以内に発送しています\n受け取った相手は、1週目から2週目への変化をそのまま追えます",
        }),
    },
  },

  // ---------- 豆の通販 ----------
  "coffee-beans-online": {
    0: {
      guard: "義務の欄に焙煎日の席はありません",
      html: () =>
        compare({
          title: "容器包装に入れられた一般用加工食品の表示欄",
          items: [
            {
              name: "表示が義務づけられている欄（抜粋）",
              lines: ["名称", "原材料名／添加物", "原料原産地名", "内容量（固形量・内容総量）", "賞味期限（または消費期限）", "保存の方法", "原産国名／食品関連事業者"],
            },
            { mark: "この欄の外にある情報", name: "焙煎日", lines: ["義務表示の欄には含まれない", "書くかどうかは店の判断になる"] },
          ],
          mobileCols: 1,
        }),
    },
    1: {
      guard: "到着時点の豆は①＋②で見る",
      html: () =>
        timeline({
          items: [
            { when: "焙煎日", what: "ここが起点" },
            { when: "発送", name: "①焙煎から発送まで", what: "mumuは2日以内" },
            { when: "手元に届く", name: "②発送から到着まで", what: "開封して1杯目", mark: "ここから味が動く" },
          ],
          note: "到着した日の「焙煎日からの経過」＝①＋②",
        }),
    },
  },

  // ---------- 朝のコーヒー習慣 ----------
  "morning-coffee-habit": {
    0: {
      guard: "吸収は1時間未満、ピークは約2時間後",
      html: (orig) =>
        parts({
          title: "体内に残るカフェインの量（イメージ）",
          art: drawing(orig, {
            viewBox: "20 44 600 150",
            keep: noText,
            pins: [
              { x: 180, y: 60, no: "1" },
              { x: 360, y: 105, no: "2" },
              { x: 60, y: 170, text: "飲む" },
              { x: 120, y: 186, text: "1時間" },
              { x: 180, y: 170, text: "2時間" },
              { x: 240, y: 186, text: "3時間" },
              { x: 480, y: 170, text: "7時間" },
            ],
          }),
          pcCols: 2,
          items: [
            { no: "1", name: "血中の濃度がピークになる頃" },
            { no: "2", name: "この幅のどこかで半分に減る（個人差があります）" },
          ],
        }),
    },
  },

  // ---------- コーヒーの味の言葉 ----------
  "coffee-taste-vocabulary": {
    1: {
      guard: "香りの入口が違います",
      // 元の図は横顔の線だけで顔に見えなかったので、絵は新しく描いた（ART_AROMA_FLAVOR）。文字は元の図のものだけ
      html: () =>
        compare({
          top: drawing(ART_AROMA_FLAVOR, { viewBox: "160 32 330 212", keep: noText, maxWidth: 420 }),
          items: [
            { name: "アロマ", lines: ["カップから立ち上る香り"] },
            { name: "フレーバー", lines: ["口の中から鼻へ抜ける香り"] },
          ],
          mobileCols: 2,
        }),
    },
  },
};
