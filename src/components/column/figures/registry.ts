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
  share,
  spectrum,
  stack,
  steps,
  sum,
  tiers,
  timeline,
  tree,
  units,
} from "./kit";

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
};
