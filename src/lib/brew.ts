// 分量計算ツール（/tools/brew）の計算と手順タイマーの中身。
// 仕様の正本は docs/brew-tool.md。数字は次のどれかに出どころがあるものだけを使う（作り足さない）:
//   - 公開済みの記事（hand-drip-basics・french-press-guide・aeropress-guide・coffee-water-ratio・coffee-bloom）
//   - エアロプレス公式の日本語説明書（スクープ山盛り1杯16〜18g・85℃・目盛り4・中細挽きは30秒待つ）
//   - mumuのやり方（content/knowledge/taizai/20261129_drip-timing.md: 粉15g・浅煎り90℃/深煎り86℃・2分半で落としきる）
// 中煎りの湯温は89℃（聞き取り済み）。中煎りの時間配分は未聞き取りなので、手順は浅煎りと同じにしている（仮）。

export type Device = "drip" | "press" | "aero";
export type Strength = "dark11" | "dark12" | "strong" | "standard" | "light";
export type Roast = "light" | "medium" | "dark";

export const DEVICES: { id: Device; label: string; column: string }[] = [
  { id: "drip", label: "ハンドドリップ", column: "/column/hand-drip-basics" },
  { id: "press", label: "フレンチプレス", column: "/column/french-press-guide" },
  { id: "aero", label: "エアロプレス", column: "/column/aeropress-guide" },
];

// 濃さ = 粉1に対する湯の量。標準は1:16（比率の記事の表と同じ）
// 1:11・1:12 は深煎り向き（mumuのマンデリンは1:12が多く、濃くするなら1:11。taizai/20261129_drip-timing.md）。
// エアロプレスは公式の16〜18gの幅で濃さを決めるので、深煎り向きの2つは出さない（aeroGram: null）
export const STRENGTHS: { id: Strength; label: string; ratio: number; aeroGram: number | null; dark?: boolean }[] = [
  { id: "dark11", label: "より濃く", ratio: 11, aeroGram: null, dark: true },
  { id: "dark12", label: "深煎り向き", ratio: 12, aeroGram: null, dark: true },
  { id: "strong", label: "しっかり", ratio: 15, aeroGram: 18 },
  { id: "standard", label: "標準", ratio: 16, aeroGram: 17 },
  { id: "light", label: "すっきり", ratio: 17, aeroGram: 16 },
];
export const DARK_DEFAULT: Strength = "dark12"; // 深煎りを選んだら自動でこれにする

export const ROASTS: { id: Roast; label: string }[] = [
  { id: "light", label: "浅煎り" },
  { id: "medium", label: "中煎り" },
  { id: "dark", label: "深煎り" },
];

export const GRAM_PER_CUP = 15; // mumuのいつもの1杯（粉15g・湯240ml）
export const MAX_CUPS = 4;
export const DRAWDOWN_SEC = 150; // ハンドドリップは2分半で落としきる（mumuのやり方）

export type BrewState = { device: Device; cups: number; strength: Strength; roast: Roast };
export const DEFAULT_STATE: BrewState = { device: "drip", cups: 1, strength: "standard", roast: "light" };

export type Detail = { key: string; value: string; note?: string };
export type Step = { at: number; title: string; text: string };
export type Recipe = {
  summary: string; // 「ハンドドリップ・2杯・標準（1:16）・浅煎り」
  gram: number;
  water: { value: string; unit: string }; // 湯の量（エアロプレスは「目盛り4」）
  details: Detail[];
  steps: Step[];
  end: number; // 落としきる・押しきる時刻（秒）
  endLabel: string;
};

const ROAST_TEMP: Record<Roast, number> = { light: 90, medium: 89, dark: 86 };

export function mmss(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
const m_ss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

export function makeRecipe({ device, cups, strength, roast }: BrewState): Recipe {
  const st = STRENGTHS.find((s) => s.id === strength) ?? STRENGTHS[3];
  const roastLabel = ROASTS.find((r) => r.id === roast)?.label ?? "";

  if (device === "aero") {
    // エアロプレスは公式の説明書どおり。1回1杯・湯は目盛り4まで。濃さは公式の幅16〜18gの中で動かす
    // （深煎り向きの濃さが選ばれていたら、公式の幅のいちばん濃い18gにする）
    const gram = st.aeroGram ?? 18;
    return {
      summary: `エアロプレス・1杯・${st.aeroGram === null ? "しっかり" : st.label}（${gram}g）`,
      gram,
      water: { value: "4", unit: "目盛り" },
      details: [
        { key: "湯温", value: "85℃", note: "公式の説明書の温度" },
        { key: "挽き目", value: "中細挽き" },
        { key: "待つ", value: "3秒混ぜて30秒", note: "中挽きの粉なら60秒" },
        { key: "押す", value: "優しく、一定の力で", note: "ゆっくり最後まで押し下げる" },
      ],
      steps: [
        { at: 0, title: "注いで混ぜる", text: `粉${gram}gに85℃の湯を目盛り4まで。3秒ほど混ぜて、プランジャーを1cmほど差す` },
        { at: 30, title: "押す", text: "優しく、一定の力で最後まで押し下げる" },
      ],
      end: 60,
      endLabel: "1分ほどでできあがり",
    };
  }

  const gram = GRAM_PER_CUP * cups;
  const water = gram * st.ratio;

  if (device === "press") {
    // 記事 french-press-guide: 粗挽き・90℃前後・4分前後（3分半〜4分半）・20〜30秒かけてプレス
    return {
      summary: `フレンチプレス・${cups}杯・${st.label}（1:${st.ratio}）`,
      gram,
      water: { value: String(water), unit: "ml" },
      details: [
        { key: "湯温", value: "90℃前後" },
        { key: "挽き目", value: "粗挽き", note: "ざらめ糖くらい" },
        { key: "待つ", value: "4分前後", note: "3分半〜4分半のあいだで好みに" },
        { key: "プレス", value: "20〜30秒かけて", note: "まっすぐ、ゆっくり押し下げる" },
      ],
      steps: [
        { at: 0, title: "注ぐ", text: `湯${water}mlを全量、粉全体が湿るように注いで、ふたをする` },
        { at: 30, title: "待つ", text: "そのまま4分まで待つ" },
        { at: 240, title: "プレス", text: "20〜30秒かけて、まっすぐゆっくり押し下げる。押したらすぐ注ぐ" },
      ],
      end: 270,
      endLabel: "4分半ほどでできあがり",
    };
  }

  // ハンドドリップ（mumuのやり方）
  const bloom = gram * 2; // 蒸らしの湯は粉の重さの2倍（記事 coffee-bloom）
  const dark = roast === "dark";
  const bloomSec = dark ? 60 : 40;
  const many = cups >= 3;
  // 各回に「合計何mlまで」注ぐか。mumuの配分（粉15gのとき）を、湯の総量に対する割合で掛け直す（5ml単位）
  //   浅煎り 240ml: 蒸らし30 → 100 → 160 → 240 / 深煎り 180ml: 蒸らし30 → 100 → 140 → 180
  const upTo = (frac: number) => Math.max(bloom + 5, Math.round((water * frac) / 5) * 5);
  const steps: Step[] = dark
    ? [
        { at: 0, title: "蒸らし", text: `湯${bloom}mlを全体に回しかけて、1分待つ` },
        { at: 60, title: "注ぐ", text: `合計${upTo(100 / 180)}mlまで注ぐ` },
        { at: 90, title: "注ぐ", text: `合計${upTo(140 / 180)}mlまで注ぐ` },
        // 最後は2:00までに注ぎきればよい（聞き取り済み）
        { at: 105, title: "注ぎきる", text: `合計${water}mlまで、2:00までに注ぎきる` },
        { at: 120, title: "待つ", text: "2:30で落としきるのを待つ" },
      ]
    : [
        { at: 0, title: "蒸らし", text: `湯${bloom}mlを全体に回しかけて、40秒待つ` },
        { at: 40, title: "注ぐ", text: `一気に合計${upTo(100 / 240)}mlまで注ぐ` },
        { at: 60, title: "注ぐ", text: `合計${upTo(160 / 240)}mlまで注ぐ` },
        { at: 90, title: "注ぎきる", text: `合計${water}mlまで注ぎきる` },
        { at: 105, title: "待つ", text: "2:30で落としきるのを待つ" },
      ];
  return {
    summary: `ハンドドリップ・${cups}杯・${st.label}（1:${st.ratio}）・${roastLabel}`,
    gram,
    water: { value: String(water), unit: "ml" },
    details: [
      {
        key: "湯温",
        value: `${ROAST_TEMP[roast]}℃`,
        note: roast === "medium" ? "中煎りの湯温（浅煎りは90℃・深煎りは86℃）" : `${roastLabel}の湯温（${dark ? "浅煎りは90℃" : "深煎りは86℃"}）`,
      },
      { key: "挽き目", value: many ? "中細挽きを、ひと目盛り粗く" : "中細挽き", note: many ? "粉が多いと湯が落ちにくくなるため" : undefined },
      { key: "蒸らし", value: `湯${bloom}ml・${bloomSec}秒`, note: "粉の重さの2倍の湯で、全体を湿らせる" },
      {
        key: "時間",
        value: many ? "2分半〜3分で落としきる" : "2分半で落としきる",
        note: "mumuのやり方。蒸らしも含めて数えます",
      },
    ],
    steps,
    end: DRAWDOWN_SEC,
    endLabel: many ? `${m_ss(DRAWDOWN_SEC)}〜3:00で落としきる` : `${m_ss(DRAWDOWN_SEC)}で落としきる`,
  };
}

// いまの手順（何番目か）。時刻が最初の手順より前なら0
export function stepIndexAt(steps: Step[], sec: number): number {
  let i = 0;
  steps.forEach((s, k) => {
    if (sec >= s.at) i = k;
  });
  return i;
}

// URL（?d=drip&c=2&s=standard&r=light）との行き来。ブックマークすると自分のレシピがすぐ開ける
export function stateFromQuery(q: URLSearchParams): BrewState {
  const d = q.get("d");
  const s = q.get("s");
  const r = q.get("r");
  const c = Number(q.get("c"));
  return {
    device: DEVICES.some((x) => x.id === d) ? (d as Device) : DEFAULT_STATE.device,
    strength: STRENGTHS.some((x) => x.id === s) ? (s as Strength) : DEFAULT_STATE.strength,
    roast: ROASTS.some((x) => x.id === r) ? (r as Roast) : DEFAULT_STATE.roast,
    cups: Number.isInteger(c) && c >= 1 && c <= MAX_CUPS ? c : DEFAULT_STATE.cups,
  };
}
export function stateToQuery(st: BrewState): string {
  return new URLSearchParams({ d: st.device, c: String(st.cups), s: st.strength, r: st.roast }).toString();
}
