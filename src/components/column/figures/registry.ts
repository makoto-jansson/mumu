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
  capacity,
  compare,
  converge,
  cups,
  drawing,
  foam,
  layers,
  matrix,
  rings,
  scale,
  share,
  spectrum,
  steps,
  tree,
  units,
} from "./kit";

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
};
