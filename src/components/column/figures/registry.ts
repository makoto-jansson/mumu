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
  drawing,
  family,
  flows,
  foam,
  layers,
  mapping,
  matrix,
  parts,
  pivot,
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
};
