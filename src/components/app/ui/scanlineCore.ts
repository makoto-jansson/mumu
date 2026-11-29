// 走査線（スキャンライン）の描き方の本体 — React に依存しない（デモページでもそのまま使う）
//
// 参考にしたのは、トラックの青白の柄を横の走査線に分けて、行ごとにずらして動かす映像。
// 2026-11-29 の作り直しで「陰影」と「うねり」を足した：
// - 陰影：絵の濃さ（0〜1）を、線の太さに置きかえる（線で描く網点＝ラインハーフトーン）。
//         濃いところは線が太って隣とくっつき、べた塗りの青になる。薄いところは細い線、もっと薄いと淡い青の線
// - うねり：上から下へ進む大きな波で、行ごとに横へ大きく振る。全体の傾きもゆっくり揺れる
// - 時間差：下の行ほど少し前の時刻の絵（スリットスキャン）。形が上から下へ流れて見える
// - ほつれ：ときどき数行が大きく飛ぶ。上の端と行の右端は、点々にちぎれる

export type ScanPattern = "swoosh" | "wave" | "flame" | "steam" | "beam" | "drip" | "sediment";

const BLUE = "#0404fe";
const PALE = "#c9ceff"; // 淡い青（白い帯の中にうっすら残る線。白地の上で見える濃さにする）
const WHITE = "#ffffff";

// 2つの数から決まる、ばらつき用の数（0〜1）
function hash(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
// なめらかな段差（a〜b の間で 0→1）
function smooth(a: number, b: number, v: number) {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
}
// 中心からの距離 d が w より内側で 1、外へ fall だけかけて 0
function band(d: number, w: number, fall: number) {
  return 1 - smooth(w, w + fall, Math.abs(d));
}

// ---------- 素材の絵：濃さ（0=白〜1=べた塗りの青）を返す。x,y は 0〜1、t は秒、lv は 0〜1 ----------

// 青い大きなかたまりに、白い帯がうねって流れる（トラックの柄）
const SW = [
  { a: 0.1, k: 0.22, w: 0.035 },
  { a: 0.2, k: 0.28, w: 0.016 },
  { a: 0.33, k: 0.34, w: 0.05 },
  { a: 0.5, k: 0.22, w: 0.022 },
];
function swoosh(x: number, y: number, t: number): number {
  // かたまりの右の輪郭（右上が白く湾のようにえぐれる）
  const edge = 0.97 - 0.3 * Math.exp(-((y - 0.12) * (y - 0.12)) / 0.02) * (0.7 + 0.3 * Math.sin(t * 0.5)) + 0.04 * Math.sin(y * 7 + t * 0.6);
  if (x > edge) return 0;
  // 地の青：上は濃く（べた）、下へいくほど細い線に
  let v = 1 - 0.4 * smooth(0.3, 1, y);
  // 右の輪郭ぎわは少し薄く（丸みの陰影）
  v *= 1 - 0.35 * smooth(edge - 0.12, edge, x);
  // 白い帯（上で左へ巻きこむ）
  for (let i = 0; i < SW.length; i++) {
    const b = SW[i];
    const curl = -0.09 * Math.exp(-y * 9);
    const c = b.a + b.k * Math.pow(y, 0.75) + curl + 0.05 * Math.sin(t * 0.6 + i * 1.9 + y * 3);
    const wd = b.w * (0.5 + y * 1.1);
    const core = band(x - c, wd, wd * 0.9);
    // 帯の芯は白、ふちは淡い（＝細い線や淡い青の線）
    v = Math.min(v, 1 - core * 0.97);
  }
  return v;
}

// 横の波（海）：うねりの山ほど線が太い
function wave(x: number, y: number, t: number): number {
  const v = y * 6 + 0.7 * Math.sin(x * 5 + t * 0.9) + 0.3 * Math.sin(x * 11 - t * 1.4);
  const f = v - Math.floor(v);
  // 波の背は濃く、谷へ向かって薄く
  const crest = Math.pow(Math.sin(f * Math.PI), 1.6);
  return clamp01(crest * (0.55 + 0.45 * y) + 0.05);
}

// 下から立ちのぼる火：根元は濃く、先は細い線へ
function flame(x: number, y: number, t: number): number {
  const env = Math.sin(Math.PI * clamp01((x - 0.08) / 0.84));
  const sway = 0.35 * Math.sin(t * 0.7 + x * 4) + 0.15 * Math.sin(t * 1.5 - x * 9);
  const tongue = Math.pow(Math.abs(Math.sin(x * Math.PI * 4 + sway)), 0.5);
  const h = env * (0.25 + 0.6 * tongue * (0.85 + 0.15 * Math.sin(t * 2 + x * 13)));
  const top = 1 - h;
  if (y < top) return 0;
  // 先（上）ほど薄く、根元ほど濃い
  return clamp01(0.25 + 0.75 * smooth(top, top + 0.35, y));
}

// ---------- もくもくした形のための2次元ノイズ ----------
function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const h = (i: number, j: number) => hash(i + j * 57.31, 4.7);
  const a = h(xi, yi);
  const b = h(xi + 1, yi);
  const c = h(xi, yi + 1);
  const d = h(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 3段重ねのノイズ（0〜1）。雲のような、大きなかたまりと細かいちぎれ
function fbm(x: number, y: number) {
  return (vnoise(x, y) * 0.57 + vnoise(x * 2.03, y * 2.03) * 0.29 + vnoise(x * 4.1, y * 4.1) * 0.14);
}

// カップから上がる湯気：左下の隅に、画面からはみ出したカップ。
// そこから、もくもくした湯気が立ちのぼりながら、ゆっくり右へ流れて画面の外へ抜けていく
// （2026-11-30 作り直し：真ん中に置いた細い湯気は落ち着かなかった。画面ぜんぶを使って、癒しの「もくもく」に）
const CUP_X = 0.1; // カップの口の真ん中
const CUP_Y = 0.8; // カップの口の高さ
function steam(x: number, y: number, t: number): number {
  // カップ（左下の隅で切れる）：右へ濃い円柱の陰影
  if (y > CUP_Y) {
    const half = 0.24 - (y - CUP_Y) * 0.3;
    const u = (x - CUP_X) / half;
    if (Math.abs(u) > 1) return 0;
    if (y < CUP_Y + 0.025) return 0.45; // 口のふち
    return clamp01(0.55 + 0.4 * (u * 0.5 + 0.5));
  }
  // 湯気の流れ道：上がるほど右へ寝ていき、太く広がる
  const rise = CUP_Y - y; // 0〜0.8（口から上へどれだけ離れたか）
  const sway = 0.06 * (fbm(rise * 1.5 + 3, t * 0.12) - 0.5);
  const cx = CUP_X + 1.5 * Math.pow(rise, 1.25) + sway;
  const width = 0.09 + 0.75 * rise;
  // もくもく：流れに乗って右上へ動く雲のノイズ（ゆがませて、ふくらみを出す）
  const px = x * 2.8 - t * 0.22;
  const py = y * 2.8 + t * 0.3;
  const warp = fbm(px * 0.7 + 11, py * 0.7 - 5);
  const n = fbm(px + warp * 1.4, py - warp * 1.1);
  // 流れ道のふちも、雲のふくらみに合わせて出たり引っこんだりする
  const inPlume = 1 - smooth(0.35, 1, Math.abs(x - cx) / (width * (0.55 + 0.9 * n)));
  if (inPlume <= 0) return 0;
  // 口の近くは濃く、遠くへいくほど薄れて消える
  const fade = 1 - smooth(0.35, 1.2, rise + Math.max(0, x - 0.8) * 0.6);
  // かたまりとすき間がはっきり分かれるように、ノイズの真ん中あたりで切り分ける
  const puff = smooth(0.42, 0.64, n * (0.85 + 0.3 * inPlume));
  return clamp01(puff * (0.4 + 0.6 * inPlume) * (0.5 + 0.7 * fade));
}

// 灯台の光：濃い夜の青に、回り続ける光の扇（中心ほど白い）と、下の海
// 灯台のレンズは背中合わせに2つの光を出しながら一方向に回る。折り返して止まることはなく、
// 1本が右へ抜けると、すぐ反対側の1本が回ってくる（2026-11-30「光はずっと動いていてほしい」）
const BEAM_SPEED = 0.45; // 1秒あたりの回転（ラジアン）
function beam(x: number, y: number, t: number): number {
  const rot = t * BEAM_SPEED;
  if (y > 0.7) {
    const v = (y - 0.7) * 20 + 0.5 * Math.sin(x * 6 + t * 0.9);
    const f = v - Math.floor(v);
    // 光の当たる海面は線が細い（いま見えている光の向きに合わせて、海面の明るみも流れる）
    const a = ((rot % Math.PI) + Math.PI) % Math.PI; // 0〜π
    const toward = a < Math.PI / 2 ? a : a - Math.PI; // 右向き（-π/2〜π/2）にそろえる
    const lit = band(x - (0.55 + 0.5 * Math.sin(toward)), 0.08, 0.25);
    return clamp01(Math.pow(Math.sin(f * Math.PI), 1.4) * (1 - 0.6 * lit));
  }
  const ang = Math.atan2(y - 0.42, x - 0.16);
  // 背中合わせの2本の光のうち、近いほうとの角度の差
  const m = (((ang - rot) % Math.PI) + Math.PI) % Math.PI;
  const d = Math.min(m, Math.PI - m);
  // 夜空は上ほど濃い
  const sky = 0.85 + 0.15 * (1 - y / 0.7);
  return clamp01(sky * (1 - band(d, 0.04, 0.22) * 0.98));
}

// 珈琲タイムの雫（lv＝たまった量）
// 右上の隅から、画面の外にはみ出したドリッパーの先だけがのぞく。そこから細い雫が長い距離を落ち、
// 画面いっぱいに広がる珈琲の水面に、大きな楕円の波紋が幾重にも重なって、左へ広がっては消えていく
// （2026-11-30 作り直し：真ん中に器を置いた絵は平凡だった。湯気と同じく、画面を大胆に使う）
const DROP_EVERY = 1.6; // 何秒に1滴
const DRIP_X = 0.8; // 雫の落ちる位置（右寄り）
const TIP_Y = 0.16; // ドリッパーの先の高さ
function drip(x: number, y: number, t: number, lv: number): number {
  // ドリッパー（右上の隅で画面の外へ抜ける円すい）：右へ濃い陰影
  if (y < TIP_Y) {
    const half = 0.015 + (TIP_Y - y) * 1.3;
    const u = (x - DRIP_X) / half;
    if (Math.abs(u) > 1) return 0;
    return clamp01(0.5 + 0.45 * (u * 0.5 + 0.5));
  }
  // 珈琲の水面（たまるほど上がる）。奥（上）へいくほど少し寝る
  const surface = 0.6 - lv * 0.22 + 0.01 * Math.sin(x * 5 + t * 0.6);
  // 雫が水面に届く点（水面は奥行きがあるので、地平線より少し手前に落ちる）
  const landY = surface + 0.12;
  const k = t / DROP_EVERY;
  const i = Math.floor(k);
  const p = k - i;
  const FALL = 0.55; // 周期のうち、落ちている割合

  if (y < surface || (Math.abs(x - DRIP_X) < 0.006 && y < landY && p < FALL)) {
    // 落ちていく雫：細い線が、加速しながら伸びる。うしろに淡い糸を引く
    if (p < FALL) {
      const f = p / FALL;
      const head = TIP_Y + (landY - TIP_Y) * f * f;
      const len = 0.03 + 0.1 * f;
      const dx = Math.abs(x - DRIP_X);
      if (dx < 0.005 && y > head - len && y < head) return 0.95;
      if (dx < 0.003 && y > TIP_Y && y < head - len) return 0.15;
    }
    return 0;
  }

  // 水面の下：手前（下）へいくほど濃く、左へいくほど少し濃い（奥行きの陰影）
  const depth = smooth(surface, surface + 0.4, y);
  let v = 0.55 + 0.4 * depth + 0.1 * (1 - x);
  // 波紋：落ちた点から、奥行きでつぶれた大きな楕円の輪が広がっていく（直前の3滴ぶん、重なり合う）
  for (let j = i; j >= i - 2; j--) {
    const age = t - (j + FALL) * DROP_EVERY;
    if (age < 0 || age > 4.2) continue;
    const life = 1 - age / 4.2;
    const R = 0.02 + age * 0.3;
    const dy = (y - landY) / 0.42; // 奥行きでつぶれた楕円
    const dist = Math.sqrt((x - DRIP_X) * (x - DRIP_X) + dy * dy);
    // 1滴から2本の輪（外側の輪が先に行く）
    for (const off of [0, 0.07]) {
      const r = R - off;
      if (r <= 0) continue;
      const wdt = 0.006 + age * 0.008;
      // 輪の山は白く抜け、そのすぐ内側の谷は少し濃くなる
      v *= 1 - band(dist - r, wdt, wdt) * life * 0.95;
      v += band(dist - (r - wdt * 2.5), wdt, wdt) * life * 0.18;
    }
  }
  return clamp01(v);
}

// 層が下から静かに積もる（lv＝積もった量）。層ごとに濃さが違う
function sediment(x: number, y: number, t: number, lv: number): number {
  const surface = 1 - lv * 0.75 + 0.03 * Math.sin(x * 6 + t * 0.4);
  if (y < surface) {
    const gx = Math.floor(x * 24);
    const fall = (t * 0.08 + hash(gx, 3)) % 1;
    if (hash(gx, 7) > 0.55 && Math.abs(y - fall * surface) < 0.014) return 0.8;
    return 0;
  }
  const layer = Math.floor((y - surface) * 14 + 0.25 * Math.sin(x * 7));
  return clamp01(0.3 + 0.7 * hash(layer, 11));
}

function tone(pattern: ScanPattern, x: number, y: number, t: number, lv: number): number {
  switch (pattern) {
    case "swoosh":
      return swoosh(x, y, t);
    case "wave":
      return wave(x, y, t);
    case "flame":
      return flame(x, y, t);
    case "steam":
      return steam(x, y, t);
    case "beam":
      return beam(x, y, t);
    case "drip":
      return drip(x, y, t, lv);
    case "sediment":
      return sediment(x, y, t, lv);
  }
}

// 絵ごとの崩し方（amp＝横のうねりの大きさ、lag＝行ごとの時間差）。形が読めなくならないよう、火・湯気・しずくは控えめ
// steady＝時計を止めない（固まるグリッチなし・速さのゆらぎも小さめ）。灯台の光は止まると心地よくないため
// macro＝展開（大きな出来事と間）を入れる。いまは呼吸の流線だけ
const TUNE: Record<ScanPattern, { amp: number; lag: number; steady?: boolean; macro?: boolean }> = {
  swoosh: { amp: 1, lag: 1, macro: true },
  wave: { amp: 0.9, lag: 0.9 },
  flame: { amp: 0.35, lag: 0.25 },
  steam: { amp: 0.3, lag: 0.35, steady: true },
  beam: { amp: 0.7, lag: 0.7, steady: true },
  drip: { amp: 0.3, lag: 0.08, steady: true },
  sediment: { amp: 0.55, lag: 0.45 },
};

export const PITCH = 3; // 走査線1本ぶんの高さ（px）
// 全体のテンポ。絵の時計をこの倍率で進める（うねり・グリッチ・展開・雫など、すべてがゆっくりになる）。
// 2026-11-30「リラックス系だから目が疲れる」で 1 → 0.72 → 0.55 に。呼吸の速さ（4・4・6秒）はこの外で決まるので変わらない
export const TEMPO = 0.55;
const STEP = 2; // 横の読み取り間隔（px）

// ---------- 不規則なリズム ----------

// なめらかにうねる乱数（1次元の値ノイズ・0〜1）
function noise1(x: number) {
  const i = Math.floor(x);
  const f = x - i;
  const k = f * f * (3 - 2 * f);
  return hash(i, 19.7) * (1 - k) + hash(i + 1, 19.7) * k;
}

// グリッチの出来事：いつ・どの行に・何が起きるかを、毎回ランダムに決める
type GlitchKind = "shift" | "smear" | "drop" | "jitter" | "freeze";
type Glitch = { kind: GlitchKind; start: number; end: number; r0: number; r1: number; dx: number; seed: number };

// 展開（マクロ）：グリッチより大きく、数秒かけて絵の組み立てそのものが変わる出来事。
// 「ずっと同じ動き」にならないよう、出来事と出来事のあいだに静かな間（ま）もはさむ。
// 2026-11-30 ユーザー「うねうねしてるだけで単純。リズムや味変が大事」（千葉雅也『センスの哲学』のリズム＝0と1の反復とずれ）
// - squeeze：上か下の半分がギュッと縮み、左へすべって、別の時刻の絵と入れ替わる。最後は一瞬ふるえて戻る
// - strips：横の帯に割れて、帯ごとに階段のようにカクカクずれる
// - invert：帯が一瞬、青と白が反転する（2〜3回明滅）
// - zoom：帯が横に引き伸ばされ、線が太く寝そべる
// - hush：うねりがすっと静まる「休符」
// - surge：うねりが大きく膨らむ
type MacroKind = "squeeze" | "strips" | "invert" | "zoom" | "hush" | "surge";
type Macro = { kind: MacroKind; start: number; end: number; a: number; b: number; dir: number; k: number; seed: number };

// 描画をまたいで持ち回る状態（ゆらぐ時計・グリッチの予定・展開）
export type ScanState = {
  lastT: number | null;
  tw: number; // 速さがゆらぐ時計（ときどき止まり、ときどき走る）
  hold: number; // この時刻まで時計が止まる（コマが一瞬固まる）
  next: number; // 次のグリッチが起きる時刻
  events: Glitch[];
  macro: Macro | null; // いま起きている展開
  nextMacro: number; // 次の展開が始まる時刻
  lastMacro: MacroKind | null;
};

export function createScanState(): ScanState {
  return { lastT: null, tw: 8, hold: -1, next: 1 + Math.random() * 2, events: [], macro: null, nextMacro: 2 + Math.random() * 3, lastMacro: null };
}

// 次の出来事までの間：たいていは0.4〜3秒あくが、ときどき畳みかけるように続く
function gap() {
  return Math.random() < 0.3 ? 0.05 + Math.random() * 0.25 : 0.4 + Math.pow(Math.random(), 1.6) * 3;
}

function schedule(st: ScanState, t: number, rows: number, steady: boolean) {
  // 終わった出来事を捨てる
  st.events = st.events.filter((e) => e.end > t);
  while (st.next <= t) {
    const r = Math.random();
    let kind: GlitchKind = r < 0.34 ? "shift" : r < 0.55 ? "smear" : r < 0.7 ? "jitter" : r < 0.85 ? "drop" : "freeze";
    if (steady && kind === "freeze") kind = "shift";
    // 太い帯（たまに全体の半分）から、数行だけの細い帯まで
    const span = Math.max(1, Math.round(rows * (Math.random() < 0.15 ? 0.25 + Math.random() * 0.35 : 0.01 + Math.pow(Math.random(), 2) * 0.12)));
    const r0 = Math.floor(Math.random() * Math.max(1, rows - span));
    const dur = kind === "freeze" ? 0.15 + Math.random() * 0.45 : 0.05 + Math.pow(Math.random(), 2) * 0.5;
    const dx = (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.pow(Math.random(), 1.5) * 0.4);
    if (kind === "freeze") st.hold = st.next + dur;
    else st.events.push({ kind, start: st.next, end: st.next + dur, r0, r1: r0 + span, dx, seed: Math.random() * 100 });
    st.next += gap();
  }
}

// 展開を1つ決める（同じものが続かないように）
const MACRO_WEIGHTS: [MacroKind, number][] = [
  ["squeeze", 0.3],
  ["strips", 0.2],
  ["invert", 0.12],
  ["zoom", 0.14],
  ["hush", 0.14],
  ["surge", 0.1],
];
function pickMacro(last: MacroKind | null): MacroKind {
  const pool = MACRO_WEIGHTS.filter(([k]) => k !== last);
  const sum = pool.reduce((s2, [, w]) => s2 + w, 0);
  let r = Math.random() * sum;
  for (const [k, w] of pool) {
    r -= w;
    if (r <= 0) return k;
  }
  return pool[0][0];
}

function scheduleMacro(st: ScanState, t: number, rows: number) {
  const m = st.macro;
  if (m && t >= m.end) {
    // 入れ替わりの最後は、その帯を一瞬ふるわせて、元の絵へ戻る継ぎ目を隠す
    if (m.kind === "squeeze") {
      const r0 = m.dir > 0 ? Math.floor(m.a * rows) : 0;
      const r1 = m.dir > 0 ? rows : Math.ceil(m.a * rows);
      st.events.push({ kind: "jitter", start: t, end: t + 0.12 + Math.random() * 0.12, r0, r1, dx: 0.25, seed: Math.random() * 100 });
    }
    st.macro = null;
    // 間（ま）：短く畳みかけることもあれば、長く静かなこともある
    st.nextMacro = t + (Math.random() < 0.25 ? 0.2 + Math.random() * 0.6 : 1.2 + Math.pow(Math.random(), 1.3) * 5);
  }
  if (!st.macro && t >= st.nextMacro) {
    const kind = pickMacro(st.lastMacro);
    st.lastMacro = kind;
    const dur =
      kind === "squeeze" ? 2.6 + Math.random() * 2.2 :
      kind === "strips" ? 0.8 + Math.random() * 1.6 :
      kind === "invert" ? 0.25 + Math.random() * 0.6 :
      kind === "zoom" ? 1.6 + Math.random() * 2 :
      kind === "hush" ? 2 + Math.random() * 3 :
      1 + Math.random() * 1.5;
    // a,b：帯の上下（0〜1）。dir：下半分(+1)／上半分(-1)。k：強さ
    const a = kind === "squeeze" ? 0.35 + Math.random() * 0.3 : Math.random() * 0.6;
    const b = Math.min(1, a + 0.15 + Math.random() * 0.45);
    st.macro = {
      kind,
      start: t,
      end: t + dur,
      a,
      b,
      dir: Math.random() < 0.72 ? 1 : -1,
      k: kind === "squeeze" ? 1.6 + Math.random() * 1.2 : kind === "zoom" ? 1.8 + Math.random() * 2.2 : 3 + Math.floor(Math.random() * 4),
      seed: Math.random() * 100,
    };
  }
}

// 0→1 にゆっくり入って、終わりぎわに 1→0 へ戻る包み
function envelope(m: Macro, t: number, fin: number, fout: number) {
  return smooth(0, 1, (t - m.start) / fin) * (1 - smooth(0, 1, (t - (m.end - fout)) / fout));
}

// 1コマ描く。w,h は CSS px、dpr は画面の密度、t は秒、L は強さ（0〜1）、st は持ち回る状態
export function drawScan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  pattern: ScanPattern,
  t: number,
  L: number,
  st: ScanState = createScanState()
) {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, w, h);
  const rows = Math.floor(h / PITCH);
  const tune = TUNE[pattern];

  // 時計の速さがゆらぐ（0.4〜1.9倍）。固まる出来事の間は止まる
  const dt = st.lastT === null ? 0 : Math.max(0, Math.min(0.2, t - st.lastT));
  st.lastT = t;
  schedule(st, t, rows, !!tune.steady);
  if (tune.macro) scheduleMacro(st, t, rows);
  const m = tune.macro ? st.macro : null;
  const speed = tune.steady
    ? 0.8 + 0.4 * noise1(t * 0.23 + 3)
    : t < st.hold
      ? 0
      : 0.4 + 1.5 * Math.pow(noise1(t * 0.23 + 3), 1.3);
  st.tw += dt * speed;
  const tw = st.tw;

  // 展開「休符」「膨らみ」による、うねり全体の大きさ
  let ampMul = 1;
  if (m && m.kind === "hush") ampMul = 1 - 0.8 * envelope(m, t, 0.6, 0.9);
  if (m && m.kind === "surge") ampMul = 1 + 0.9 * envelope(m, t, 0.3, 0.5);

  // うねりの大きさ：強さで広がり、さらにゆっくり不規則に満ち引きする。ときどき大きく膨らむ
  const surge = 1 + 0.9 * smooth(0.62, 0.9, noise1(tw * 0.11 + 20));
  const amp = w * tune.amp * (0.6 + 0.9 * L) * (0.55 + 0.75 * noise1(tw * 0.19 + 7)) * surge * ampMul;
  // 行ごとの時間差（下の行ほど過去の絵）。これも少しゆらぐ
  const lag = (1.6 + 2 * L) * tune.lag * (0.7 + 0.6 * noise1(tw * 0.07 + 31));
  // 線の太さは画面の実ピクセル単位で刻む（にじまず、くっきり）
  const unit = 1 / dpr;
  const maxTh = Math.round(PITCH * dpr);
  // 3つの波を重ねる：周期も幅もずっと少しずつ変わる
  const f1 = 0.9 + 1.1 * noise1(tw * 0.06 + 5); // 大きな波の細かさ
  const a1 = 0.04 + 0.07 * noise1(tw * 0.17 + 2);
  const f2 = 2.3 + 2 * noise1(tw * 0.09 + 13);
  const a2 = 0.05 * Math.pow(noise1(tw * 0.13 + 9), 2);
  const a3 = 0.012 + 0.025 * noise1(tw * 0.3 + 40);
  // 全体の傾き（ゆっくり、不規則に左右へ）
  const lean = 0.16 * (noise1(tw * 0.12 + 50) - 0.5) + 0.04 * Math.sin(tw * 0.83);
  // いま起きているグリッチ
  const live = st.events.filter((e) => e.start <= t);

  // 入れ替わりの進み具合（squeeze）：縮みきってから左へすべる
  let sqK = 0;
  let slide = 0;
  if (m && m.kind === "squeeze") {
    sqK = envelope(m, t, 0.45, 0.2);
    const dur = m.end - m.start;
    slide = smooth(0, 1, (t - m.start - 0.35) / (dur - 0.55));
  }

  for (let r = 0; r < rows; r++) {
    const rowY = r / rows; // 画面の上での位置
    let yr = rowY; // 絵のどこを読むか
    let xoff = 0; // 読む位置の横ずらし（画面幅の割合）
    let xs = 1; // 横の引き伸ばし
    let xc = 0.5;
    let alt = false; // 右からはみ出したぶんを、別の時刻の絵で埋める
    let inv = false;

    if (m) {
      if (m.kind === "squeeze") {
        const inRegion = m.dir > 0 ? rowY >= m.a : rowY < m.a;
        if (inRegion) {
          // ギュッ：帯の中に、もっと広い範囲の絵を押しこむ（はみ出したぶんは折り返す）
          const factor = 1 + (m.k - 1) * sqK;
          const src = m.a + (rowY - m.a) * factor;
          yr = ((src % 1) + 1) % 1;
          xoff = slide;
          alt = true;
        }
      } else if (m.kind === "strips") {
        // 帯に割って、帯ごとに階段のようにカクカクずらす（0.12〜0.3秒ごとに次の段へ）
        const band2 = Math.floor(rowY * m.k + hash(m.seed, 1) * 0.8);
        const stepLen = 0.12 + hash(m.seed, 2) * 0.18;
        const step = Math.floor((t - m.start) / stepLen);
        xoff = (hash(band2 + m.seed, step) - 0.5) * 0.45;
      } else if (m.kind === "invert") {
        if (rowY >= m.a && rowY < m.b) inv = Math.floor((t - m.start) * 9) % 3 !== 2;
      } else if (m.kind === "zoom") {
        if (rowY >= m.a && rowY < m.b) {
          xs = 1 + (m.k - 1) * envelope(m, t, 0.5, 0.4);
          xc = 0.2 + hash(m.seed, 3) * 0.6;
        }
      }
    }

    let tr = tw - yr * lag;
    // 大きな波（上から下へ進む）＋ 逆向きの中くらいの波 ＋ 細かい揺れ ＋ 傾き
    let dx =
      (a1 * Math.sin((yr * f1 - tw * 0.32) * Math.PI * 2) * (0.35 + yr) +
        a2 * Math.sin((yr * f2 + tw * 0.21) * Math.PI * 2 + 1.3) +
        a3 * Math.sin(yr * 17 + tw * 1.3) +
        lean * (yr - 0.3)) *
      amp;
    let drop = false;
    for (const e of live) {
      if (r < e.r0 || r >= e.r1) continue;
      if (e.kind === "shift") dx += e.dx * w;
      else if (e.kind === "jitter") dx += (hash(r, Math.floor(t * 24) + e.seed) - 0.5) * Math.abs(e.dx) * 2 * w;
      else if (e.kind === "smear") {
        // 帯のいちばん上の行を、下へ引き伸ばす（その瞬間の時刻で固まる）
        yr = e.r0 / rows;
        tr = tw - yr * lag;
      } else if (e.kind === "drop") drop = true;
    }
    dx = Math.round(dx / 2) * 2;
    if (drop) continue;
    // 行の右端（ぎざぎざに欠ける）。反転中は右端まで塗る
    const cut = inv ? 0 : Math.max(0, Math.sin(yr * 8.3 + tw * 0.5) * Math.cos(yr * 3.1 - tw * 0.27)) * 0.18 * w;
    const end = Math.round((w - cut) / 2) * 2;
    const y0 = r * PITCH;
    // 上の端の数行は点々にちぎれる
    const topFray = rowY < 0.025;

    let runStart = 0;
    let runKey = 0; // 0=なし / 1..maxTh=青の太さ / -1=淡い青
    const flush = (to: number) => {
      if (runKey === 0 || to <= runStart) return;
      if (runKey < 0) {
        ctx.fillStyle = PALE;
        ctx.fillRect(runStart, y0, to - runStart, PITCH - unit * Math.max(1, Math.round(dpr)));
      } else {
        ctx.fillStyle = BLUE;
        // 太さぶんを行の中ほどに置く
        const th = runKey * unit;
        ctx.fillRect(runStart, y0 + (PITCH - th) / 2, to - runStart, th);
      }
    };
    for (let px = 0; px <= end; px += STEP) {
      let key = 0;
      if (px < end) {
        let u = (px - dx) / w;
        if (xs !== 1) u = xc + (u - xc) / xs;
        u += xoff;
        // 右からはみ出したぶんは、少し先の時刻の絵（入れ替わってくる絵）
        let v = alt && u > 1 ? tone(pattern, u - 1, yr, tr + 6.3, L) : tone(pattern, u, yr, tr, L);
        if (inv) v = 1 - v;
        // 行末と上の端は、点々にちぎる
        const fray = topFray || px > end - 14;
        if (!(fray && hash(px * 0.37 + r, Math.floor(t * 10)) < 0.3)) {
          if (v > 0.3) {
            // 濃いほど太い（0.3→細い線、1→すき間なしのべた）
            key = Math.max(1, Math.round(((v - 0.3) / 0.7) * maxTh * 0.85 + maxTh * 0.15));
          } else if (v > 0.07) {
            key = -1;
          }
        }
      }
      if (key !== runKey) {
        flush(px);
        runStart = px;
        runKey = key;
      }
    }
  }
}
