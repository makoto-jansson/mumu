// コーヒー豆診断（/tools/shindan）の中身: 分かれ道の木と、10通りの結果。
// 仕様の正本は docs/shindan.md（3. 分岐ルート・4. 結果）。見た目は Figma 137:857（質問中）/ 138:901（結果）。
// 味の言葉・産地の説明は、公開中の記事と同じ言い方にそろえる（記事にない味は書き足さない）:
//   coffee-region-flavor-map（大陸別の傾向）・ethiopia / kenya / tanzania / costa-rica / guatemala /
//   brazil / colombia / mandheling-coffee（各産地）・coffee-processing-methods（精製）・roast-levels（焙煎度）

import type { Roast, Strength } from "@/lib/brew";

// ---------- 分かれ道の木 ----------
export type NodeId = "Q1" | "A" | "B" | "C" | "A1" | "A2" | "B1" | "B2";
export type Target = NodeId | number; // 数字は結果の番号（1〜10）
export type Choice = { label: string; hint?: string; short: string; to: Target };
export type QNode = { id: NodeId; depth: number; title: string; note: string; choices: Choice[] };

export const NODES: Record<NodeId, QNode> = {
  Q1: {
    id: "Q1",
    depth: 0,
    title: "コーヒーに求めるのは？",
    note: "いちばん近いと感じるものを選んでください。",
    choices: [
      { label: "明るさと香り", hint: "果実や花のような", short: "明るさと香り", to: "A" },
      { label: "コクと苦味", hint: "どっしり", short: "コクと苦味", to: "B" },
      { label: "やさしさとバランス", hint: "毎日飲める", short: "やさしさとバランス", to: "C" },
    ],
  },
  A: {
    id: "A",
    depth: 1,
    title: "好きな果物に近いのは？",
    note: "いちばん近いと感じる方を選んでください。迷ったら、香りを思い浮かべて。",
    choices: [
      { label: "柑橘や花", hint: "レモン・ジャスミンのような", short: "柑橘や花", to: "A1" },
      { label: "ベリーや熟した果実", hint: "カシス・ブルーベリーのような", short: "ベリーや熟した果実", to: "A2" },
    ],
  },
  B: {
    id: "B",
    depth: 1,
    title: "深煎りで好きなのは？",
    note: "苦いコーヒーの、どこが好きかで選んでください。",
    choices: [
      { label: "苦味の強さと重さ", short: "苦味の強さと重さ", to: "B1" },
      { label: "甘みと香ばしさ", short: "甘みと香ばしさ", to: "B2" },
    ],
  },
  C: {
    id: "C",
    depth: 1,
    title: "好きなお菓子に近いのは？",
    note: "コーヒーと一緒に食べたいもので選んでください。",
    choices: [
      { label: "ナッツやチョコ", short: "ナッツやチョコ", to: 9 },
      { label: "キャラメルや焼き菓子", short: "キャラメルや焼き菓子", to: 10 },
    ],
  },
  A1: {
    id: "A1",
    depth: 2,
    title: "後味は？",
    note: "飲み終わったあとに、口に残ってほしいのは。",
    choices: [
      { label: "すっきり軽い", short: "すっきり軽い", to: 1 },
      { label: "甘みが長く残る", short: "甘みが長く残る", to: 2 },
    ],
  },
  A2: {
    id: "A2",
    depth: 2,
    title: "酸味は？",
    note: "果物でいうと、どちらの酸っぱさが好きですか。",
    choices: [
      { label: "キリッと鮮やか", short: "キリッと鮮やか", to: 3 },
      { label: "まろやかで甘い", short: "まろやかで甘い", to: 4 },
    ],
  },
  B1: {
    id: "B1",
    depth: 2,
    title: "香りの好みは？",
    note: "深煎りの香りで、惹かれるのは。",
    choices: [
      // 「土」は選びにくいので、記事の「樹木」「濡れた森」から言い換え（2026-11-29 ユーザー判断）
      { label: "木や森の香り", hint: "しっとり落ち着いた", short: "木や森の香り", to: 5 },
      { label: "ダークチョコやスパイス", short: "ダークチョコやスパイス", to: 6 },
    ],
  },
  B2: {
    id: "B2",
    depth: 2,
    title: "ミルクは？",
    note: "いつもの飲み方で選んでください。",
    choices: [
      { label: "入れる", short: "ミルクを入れる", to: 7 },
      { label: "ブラックで", short: "ブラックで", to: 8 },
    ],
  },
};

// 結果ごとの「通った道」（選んだ答えの順）
export function routeTo(no: number): { node: NodeId; choice: number }[] {
  const walk = (id: NodeId): { node: NodeId; choice: number }[] | null => {
    const n = NODES[id];
    for (let i = 0; i < n.choices.length; i++) {
      const t = n.choices[i].to;
      if (t === no) return [{ node: id, choice: i }];
      if (typeof t === "string") {
        const rest = walk(t);
        if (rest) return [{ node: id, choice: i }, ...rest];
      }
    }
    return null;
  };
  return walk("Q1") ?? [];
}
// その分かれ道を通る結果の質問数（明るさ・コクの枝は3問、やさしさの枝は2問）
export function questionCount(first: NodeId | null): number {
  return first === "C" ? 2 : 3;
}

// ---------- 結果（10通り） ----------
export type RoastMark = 0 | 1 | 2; // 浅・中・深
export type CountryKey =
  | "ethiopia"
  | "kenya"
  | "tanzania"
  | "costarica"
  | "guatemala"
  | "colombia"
  | "brazil"
  | "indonesia"
  | "png";
export type RegionKey = "africa" | "central" | "south" | "asia";
export type BeanMatch = { kind: "perfect" | "near" | "none"; slug?: string; note: string };

export type Result = {
  no: number;
  region: RegionKey;
  title: string; // 大見出し「アフリカの浅煎り」
  country: string; // 「なかでも ○○ がおすすめ」
  type: string; // 型の名前
  tags: string[];
  best: { name: string; text: string };
  others: { name: string; text: string }[];
  roast: { label: string; marks: RoastMark[]; note: string };
  words: { key: string; value: string }[];
  reads: { slug: string; label: string }[];
  bean: BeanMatch;
  recipe: { roast: Roast; strength: Strength };
  countries: CountryKey[]; // 地図で光らせる国
  mapLabel: string;
};

export const REGIONS: Record<RegionKey, { en: string; question: string; text: string }> = {
  africa: {
    en: "AFRICA / EAST",
    question: "アフリカの豆は、どんな味？",
    text: "エチオピアやケニアなど、アフリカの豆は、花や柑橘・ベリーのような華やかな香りと、明るい酸を持つものが多いです。コクは軽めから中くらい。浅めに焼くと、その個性がいちばん素直に出ます。",
  },
  central: {
    en: "CENTRAL AMERICA",
    question: "中米の豆は、どんな味？",
    text: "コスタリカやグアテマラなど、中米の豆は、酸味と甘み、コクのバランスがよいものが多いです。火山のある高地で育つ豆が多く、澄んだ酸に、はちみつやチョコレートを思わせる甘さが重なります。",
  },
  south: {
    en: "SOUTH AMERICA",
    question: "南米の豆は、どんな味？",
    text: "ブラジルやコロンビアなど、南米の豆は、ナッツやミルクチョコ、キャラメルを思わせる、なじみのある甘さが持ち味です。酸は穏やかで、毎日の一杯にも、ブレンドの土台にもよく使われます。",
  },
  asia: {
    en: "ASIA / PACIFIC",
    question: "アジアの豆は、どんな味？",
    text: "インドネシアやパプアニューギニアなど、アジア太平洋の豆は、酸が控えめで、コクと苦味がどっしり出ます。土や樹木、ハーブを思わせる落ち着いた重さ。深めの焙煎と相性がよく、ミルクと合わせても負けません。",
  },
};

const ROAST_NOTE = {
  light: "香りと明るい酸を活かすなら、浅煎り。中煎りにすると、酸がやわらいで甘みが前に出ます。",
  lightMedium: "浅めなら酸が明るく、中煎りに寄せると酸がやわらいで、甘みとコクがふくらみます。",
  medium: "酸味と苦味のどちらにも寄りすぎないのが中煎り。苦味が欲しくなったら、中深煎りへ。",
  mediumDark: "甘みと香ばしさが前に出るのが中深煎り。もっと苦味とコクが欲しければ、深煎りへ。",
  dark: "苦味とコクを楽しむなら、深煎り。酸はほとんど感じなくなり、ミルクとも合います。",
};

const READ = {
  region: { slug: "coffee-region-flavor-map", label: "産地で変わるコーヒーの味" },
  roast: { slug: "roast-levels", label: "焙煎度の違い" },
  process: { slug: "coffee-processing-methods", label: "精製方法の違い" },
  ethiopia: { slug: "ethiopia-coffee", label: "エチオピアコーヒーの特徴" },
  kenya: { slug: "kenya-coffee", label: "ケニアコーヒーの特徴" },
  tanzania: { slug: "tanzania-coffee", label: "キリマンジャロコーヒーの特徴" },
  costarica: { slug: "costa-rica-coffee", label: "コスタリカコーヒーの特徴" },
  guatemala: { slug: "guatemala-coffee", label: "グアテマラコーヒーの特徴" },
  brazil: { slug: "brazil-coffee", label: "ブラジルコーヒーの特徴" },
  colombia: { slug: "colombia-coffee", label: "コロンビアコーヒーの特徴" },
  mandheling: { slug: "mandheling-coffee", label: "マンデリンの特徴" },
};

const SIDAMO = "ethiopia-sidamo";
const MANDHELING = "mandheling-polung";
const OTHER = {
  kenya: { name: "ケニア", text: "カシスやベリーを思わせる、鮮やかな酸" },
  tanzania: { name: "タンザニア", text: "明るい酸と、ほどよいコク" },
  ethiopia: { name: "エチオピア", text: "花や柑橘・紅茶のような、華やかな香り" },
  guatemala: { name: "グアテマラ", text: "チョコのような甘い苦味に、柑橘の華やかな酸" },
  colombia: { name: "コロンビア", text: "きれいな酸と甘み、ほどよいコクの釣り合い" },
  brazil: { name: "ブラジル", text: "ナッツやチョコを思わせる香ばしさと、低めの酸" },
  png: { name: "パプアニューギニア", text: "酸が控えめで、重厚なコク" },
};

export const RESULTS: Result[] = [
  {
    no: 1,
    region: "africa",
    title: "アフリカの浅煎り",
    country: "エチオピア",
    type: "華やかな浅煎り・すっきり派",
    tags: ["アフリカ", "浅煎り", "ウォッシュド", "花・柑橘・紅茶", "明るい酸"],
    best: {
      name: "エチオピアの浅煎り（ウォッシュド）",
      text: "花や柑橘のような香りと、紅茶のような軽やかさ。ウォッシュドは雑味が少なく、明るい酸がすっきり残ります。香りを楽しみたいあなたに、まず試してほしい一杯です。",
    },
    others: [OTHER.kenya, OTHER.tanzania],
    roast: { label: "浅煎り", marks: [0], note: ROAST_NOTE.light },
    words: [
      { key: "産地", value: "エチオピア／ケニア／タンザニア" },
      { key: "精製", value: "ウォッシュド" },
      { key: "焙煎度", value: "浅煎り" },
      { key: "味の言葉", value: "花・柑橘・紅茶のような、明るい酸" },
    ],
    reads: [READ.region, READ.ethiopia, READ.kenya, READ.roast],
    bean: { kind: "perfect", slug: SIDAMO, note: "mumuの豆では、これがぴったり" },
    recipe: { roast: "light", strength: "standard" },
    countries: ["ethiopia", "kenya", "tanzania"],
    mapLabel: "エチオピア・ケニア・タンザニア",
  },
  {
    no: 2,
    region: "central",
    title: "中米の浅〜中煎り",
    country: "コスタリカ",
    type: "甘い余韻の、ハニー派",
    tags: ["中米", "浅〜中煎り", "ハニー", "はちみつのような甘み", "きれいな酸"],
    best: {
      name: "コスタリカの浅〜中煎り（ハニー）",
      text: "はちみつを思わせる明るい甘みと、澄んだきれいな酸。ハニーはウォッシュドとナチュラルの中間の精製で、ほどよい甘みとボディが出ます。甘い余韻を楽しみたいあなたに。",
    },
    others: [OTHER.guatemala],
    roast: { label: "浅煎り〜中煎り", marks: [0, 1], note: ROAST_NOTE.lightMedium },
    words: [
      { key: "産地", value: "コスタリカ／グアテマラ" },
      { key: "精製", value: "ハニー" },
      { key: "焙煎度", value: "浅煎り〜中煎り" },
      { key: "味の言葉", value: "はちみつのような明るい甘み、きれいな酸" },
    ],
    reads: [READ.costarica, READ.process, READ.region, READ.roast],
    bean: { kind: "near", slug: SIDAMO, note: "ぴったりの豆はまだありません。近いのは、澄んだ酸と優しい甘みのこちら" },
    recipe: { roast: "medium", strength: "standard" },
    countries: ["costarica", "guatemala"],
    mapLabel: "コスタリカ・グアテマラ",
  },
  {
    no: 3,
    region: "africa",
    title: "アフリカの浅〜中煎り",
    country: "ケニア",
    type: "鮮やかな酸の、ベリー派",
    tags: ["アフリカ", "浅〜中煎り", "ウォッシュド", "カシス・ベリー", "鮮やかな酸"],
    best: {
      name: "ケニアの浅〜中煎り（ウォッシュド）",
      text: "カシスやベリーを思わせる果実感と、輪郭のはっきりした鮮やかな酸。ケニア式のダブルウォッシュドは、クリーンな仕上がりを助けると言われています。キリッとした酸が好きなあなたに。",
    },
    others: [OTHER.tanzania, OTHER.ethiopia],
    roast: { label: "浅煎り〜中煎り", marks: [0, 1], note: ROAST_NOTE.lightMedium },
    words: [
      { key: "産地", value: "ケニア／タンザニア／エチオピア" },
      { key: "精製", value: "ウォッシュド（ケニア式ダブルウォッシュド）" },
      { key: "焙煎度", value: "浅煎り〜中煎り" },
      { key: "味の言葉", value: "カシス・ベリー、鮮やかな酸" },
    ],
    reads: [READ.kenya, READ.tanzania, READ.region, READ.roast],
    bean: { kind: "near", slug: SIDAMO, note: "ぴったりの豆はまだありません。近いのは、華やかな酸のこちら" },
    recipe: { roast: "medium", strength: "standard" },
    countries: ["kenya", "tanzania", "ethiopia"],
    mapLabel: "ケニア・タンザニア・エチオピア",
  },
  {
    no: 4,
    region: "africa",
    title: "アフリカの浅〜中煎り",
    country: "エチオピアのナチュラル",
    type: "熟した果実の、甘み派",
    tags: ["アフリカ", "浅〜中煎り", "ナチュラル", "ベリー・完熟果実", "まろやかな甘み"],
    best: {
      name: "エチオピアの浅〜中煎り（ナチュラル）",
      text: "果実を付けたまま乾かすナチュラルは、ベリーや完熟果実のような甘さと、厚いボディが乗りやすい精製です。酸はまろやかで、甘みが前に出ます。",
    },
    others: [OTHER.kenya],
    roast: { label: "浅煎り〜中煎り", marks: [0, 1], note: ROAST_NOTE.lightMedium },
    words: [
      { key: "産地", value: "エチオピア／ケニア" },
      { key: "精製", value: "ナチュラル" },
      { key: "焙煎度", value: "浅煎り〜中煎り" },
      { key: "味の言葉", value: "ベリー・完熟果実のような甘み、厚いボディ" },
    ],
    reads: [READ.ethiopia, READ.process, READ.region, READ.roast],
    bean: { kind: "near", slug: SIDAMO, note: "ぴったりの豆はまだありません。同じエチオピアのウォッシュドならこちら" },
    recipe: { roast: "medium", strength: "standard" },
    countries: ["ethiopia", "kenya"],
    mapLabel: "エチオピア・ケニア",
  },
  {
    no: 5,
    region: "asia",
    title: "アジアの深煎り",
    country: "インドネシア",
    type: "どっしり深煎りの、アーシー派",
    tags: ["アジア", "深煎り", "スマトラ式", "土・樹木・ハーブ", "重いコク"],
    best: {
      name: "インドネシアの深煎り（スマトラ式）",
      text: "土や濡れた森を思わせるアーシーな香りと、どっしりしたコク。酸は控えめで、深く煎るとダークチョコのような苦味が際立ちます。重さを楽しみたいあなたに。",
    },
    others: [OTHER.png],
    roast: { label: "深煎り", marks: [2], note: ROAST_NOTE.dark },
    words: [
      { key: "産地", value: "インドネシア（マンデリン）／パプアニューギニア" },
      { key: "精製", value: "スマトラ式" },
      { key: "焙煎度", value: "深煎り" },
      { key: "味の言葉", value: "土・樹木・ハーブ、重いコク" },
    ],
    reads: [READ.mandheling, READ.region, READ.process, READ.roast],
    bean: { kind: "perfect", slug: MANDHELING, note: "mumuの豆では、これがぴったり" },
    recipe: { roast: "dark", strength: "dark12" },
    countries: ["indonesia", "png"],
    mapLabel: "インドネシア・パプアニューギニア",
  },
  {
    no: 6,
    region: "central",
    title: "中米の中深〜深煎り",
    country: "グアテマラ",
    type: "チョコとスパイスの、深煎り派",
    tags: ["中米", "中深〜深煎り", "ウォッシュド", "ダークチョコ・スパイス", "複雑なコク"],
    best: {
      name: "グアテマラの中深〜深煎り（ウォッシュド）",
      text: "チョコレートのような甘い苦味に、スパイスの香ばしさが重なる複雑な味わい。多くはウォッシュドで、後味は澄んでいます。苦味の中に香りも欲しいあなたに。",
    },
    others: [OTHER.colombia],
    roast: { label: "中深煎り〜深煎り", marks: [1, 2], note: ROAST_NOTE.mediumDark },
    words: [
      { key: "産地", value: "グアテマラ／コロンビア" },
      { key: "精製", value: "ウォッシュド" },
      { key: "焙煎度", value: "中深煎り〜深煎り" },
      { key: "味の言葉", value: "ダークチョコ・スパイス" },
    ],
    reads: [READ.guatemala, READ.colombia, READ.region, READ.roast],
    bean: { kind: "near", slug: MANDHELING, note: "ぴったりの豆はまだありません。近いのは、深煎りのこちら" },
    recipe: { roast: "dark", strength: "strong" },
    countries: ["guatemala", "colombia"],
    mapLabel: "グアテマラ・コロンビア",
  },
  {
    no: 7,
    region: "south",
    title: "南米の深煎り",
    country: "ブラジル",
    type: "ミルクに合う、深煎りの甘み派",
    tags: ["南米", "深煎り", "ナチュラル", "ナッツ・チョコ", "低めの酸"],
    best: {
      name: "ブラジルの深煎り（ナチュラル）",
      text: "ローストナッツやミルクチョコを思わせる親しみやすさと、低めの酸。ミルクや砂糖ともよくなじみます。深めに煎ると、ミルクを入れても味がぼやけません。",
    },
    others: [OTHER.colombia],
    roast: { label: "深煎り", marks: [2], note: ROAST_NOTE.dark },
    words: [
      { key: "産地", value: "ブラジル（セラードなど）／コロンビア" },
      { key: "精製", value: "ナチュラル" },
      { key: "焙煎度", value: "深煎り" },
      { key: "味の言葉", value: "ナッツ・チョコ、低めの酸" },
    ],
    reads: [READ.brazil, READ.region, READ.colombia, READ.roast],
    bean: { kind: "near", slug: MANDHELING, note: "ぴったりの豆はまだありません。ミルクに合う深煎りならこちら" },
    recipe: { roast: "dark", strength: "dark12" },
    countries: ["brazil", "colombia"],
    mapLabel: "ブラジル・コロンビア",
  },
  {
    no: 8,
    region: "south",
    title: "南米の中深煎り",
    country: "コロンビア",
    type: "ブラックで甘い、中深煎り派",
    tags: ["南米", "中深煎り", "ウォッシュド", "キャラメル・甘み", "バランス"],
    best: {
      name: "コロンビアの中深煎り（ウォッシュド）",
      text: "きれいな酸と、キャラメルやナッツを思わせる甘み、ほどよいコクが釣り合った味わい。中深煎りにすると甘みと香ばしさが前に出て、ブラックでもまろやかです。",
    },
    others: [OTHER.guatemala, OTHER.brazil],
    roast: { label: "中深煎り", marks: [1, 2], note: ROAST_NOTE.mediumDark },
    words: [
      { key: "産地", value: "コロンビア／グアテマラ／ブラジル" },
      { key: "精製", value: "ウォッシュド" },
      { key: "焙煎度", value: "中深煎り" },
      { key: "味の言葉", value: "キャラメル・甘み、バランス" },
    ],
    reads: [READ.colombia, READ.guatemala, READ.brazil, READ.roast],
    bean: { kind: "near", slug: MANDHELING, note: "ぴったりの豆はまだありません。近いのは、深煎りのこちら" },
    recipe: { roast: "dark", strength: "strong" },
    countries: ["colombia", "guatemala", "brazil"],
    mapLabel: "コロンビア・グアテマラ・ブラジル",
  },
  {
    no: 9,
    region: "south",
    title: "南米の中煎り",
    country: "ブラジル",
    type: "やさしい、ナッツとチョコ派",
    tags: ["南米", "中煎り", "ナチュラル", "ナッツ・チョコ", "穏やかな酸"],
    best: {
      name: "ブラジルの中煎り（ナチュラル）",
      text: "ナッツやチョコを思わせるなじみのある甘さと、穏やかな酸。角のない口当たりで、毎日の一杯として心地よくまとまります。",
    },
    others: [OTHER.colombia],
    roast: { label: "中煎り", marks: [1], note: ROAST_NOTE.medium },
    words: [
      { key: "産地", value: "ブラジル／コロンビア" },
      { key: "精製", value: "ナチュラル" },
      { key: "焙煎度", value: "中煎り" },
      { key: "味の言葉", value: "ナッツ・チョコ、穏やかな酸" },
    ],
    reads: [READ.brazil, READ.colombia, READ.region, READ.roast],
    bean: { kind: "none", note: "いまのmumuの豆には、ぴったりのものがありません。" },
    recipe: { roast: "medium", strength: "standard" },
    countries: ["brazil", "colombia"],
    mapLabel: "ブラジル・コロンビア",
  },
  {
    no: 10,
    region: "south",
    title: "南米の中煎り",
    country: "コロンビア",
    type: "キャラメルの甘みと、きれいな酸派",
    tags: ["南米", "中煎り", "ウォッシュド", "キャラメル・甘み", "きれいな酸"],
    best: {
      name: "コロンビアの中煎り（ウォッシュド）",
      text: "きれいな酸と、キャラメルやブラウンシュガーを思わせる落ち着いた甘さ。どれか一つに寄りすぎない、飲み疲れしない釣り合いが持ち味です。",
    },
    others: [OTHER.brazil, OTHER.guatemala],
    roast: { label: "中煎り", marks: [1], note: ROAST_NOTE.medium },
    words: [
      { key: "産地", value: "コロンビア／ブラジル／グアテマラ" },
      { key: "精製", value: "ウォッシュド" },
      { key: "焙煎度", value: "中煎り" },
      { key: "味の言葉", value: "キャラメル・甘み、きれいな酸" },
    ],
    reads: [READ.colombia, READ.brazil, READ.region, READ.roast],
    bean: { kind: "none", note: "いまのmumuの豆には、ぴったりのものがありません。" },
    recipe: { roast: "medium", strength: "standard" },
    countries: ["colombia", "brazil", "guatemala"],
    mapLabel: "コロンビア・ブラジル・グアテマラ",
  },
];

export const pad2 = (n: number) => String(n).padStart(2, "0");
export function getResult(no: number): Result | undefined {
  return RESULTS.find((r) => r.no === no);
}
// 「01」〜「10」→ 結果の番号
export function parseNo(s: string): number | null {
  if (!/^\d{2}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= RESULTS.length ? n : null;
}
export const resultPath = (no: number) => `/tools/shindan/result/${pad2(no)}`;
