// 分量計算ツールの「カスタマイズ」（自分のレシピ）— 形・保存・共有リンク
// 仕様は docs/brew-tool.md「10. カスタマイズ」。
// 保存はそのブラウザの localStorage だけ（ログインなし）。別の端末へは共有リンク（URLにレシピを入れる）で移す。
// 入力中の値はそのまま文字で持つ（「1:30」「15」など）。数にするのは表示とタイマーのときだけ。

import type { Step } from "./brew";

export const KINDS = ["蒸らし", "注ぐ", "待つ", "混ぜる", "プレス", "ほか"] as const;
export type Kind = (typeof KINDS)[number];
export const CUSTOM_DEVICES = [
  { id: "drip", label: "ハンドドリップ" },
  { id: "press", label: "フレンチプレス" },
  { id: "aero", label: "エアロプレス" },
  { id: "other", label: "その他" },
] as const;
export type CustomDevice = (typeof CUSTOM_DEVICES)[number]["id"];

export type CustomStep = { at: string; kind: Kind; ml: string; memo: string };
export type CustomRecipe = {
  id: string;
  name: string;
  device: CustomDevice;
  gram: string;
  water: string;
  temp: string;
  grind: string;
  steps: CustomStep[];
  end: string;
};

export const MAX_STEPS = 12;
const MAX_SAVED = 30;
const KEY = "mumu.brew.recipes.v1";

// はじめに出しておく形（mumuのいつもの浅煎りの淹れ方を下敷きにする。すべて書き換えられる）
export function blankRecipe(): CustomRecipe {
  return {
    id: "",
    name: "",
    device: "drip",
    gram: "15",
    water: "240",
    temp: "90",
    grind: "中細挽き",
    steps: [
      { at: "0:00", kind: "蒸らし", ml: "30", memo: "" },
      { at: "0:40", kind: "注ぐ", ml: "100", memo: "" },
      { at: "1:00", kind: "注ぐ", ml: "160", memo: "" },
      { at: "1:30", kind: "注ぐ", ml: "240", memo: "" },
    ],
    end: "2:30",
  };
}

// 「1:30」「90」「1分30秒」などを秒に。読めなければ null
export function parseTime(s: string): number | null {
  const t = s.trim().replace(/[：]/g, ":").replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  let m = t.match(/^(\d{1,2}):(\d{1,2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = t.match(/^(\d{1,2})分(?:(\d{1,2})秒)?$/);
  if (m) return Number(m[1]) * 60 + Number(m[2] ?? 0);
  m = t.match(/^(\d{1,4})秒?$/);
  if (m) return Number(m[1]);
  return null;
}
export function formatTime(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
export function parseNum(s: string): number | null {
  const t = s.trim().replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
export function ratioOf(r: CustomRecipe): string {
  const g = parseNum(r.gram);
  const w = parseNum(r.water);
  if (!g || !w) return "-";
  return `1:${(w / g).toFixed(1)}`;
}

// タイマー用の手順（時刻の順に並べる。時刻が読めない行は外す）
export function toTimer(r: CustomRecipe): { steps: Step[]; end: number } {
  const steps = r.steps
    .map((s) => ({ s, at: parseTime(s.at) }))
    .filter((x): x is { s: CustomStep; at: number } => x.at !== null)
    .sort((a, b) => a.at - b.at)
    .map(({ s, at }) => {
      const ml = parseNum(s.ml);
      const text = [ml ? `合計${ml}mlまで` : "", s.memo.trim()].filter(Boolean).join("・") || s.kind;
      return { at, title: s.kind, text };
    });
  const last = steps.length ? steps[steps.length - 1].at : 0;
  const end = parseTime(r.end);
  return { steps: steps.length ? steps : [{ at: 0, title: "淹れる", text: "手順を入れると、ここで案内します" }], end: end && end > last ? end : last + 30 };
}

// ---------- 読み込んだ値の確かめ（保存・共有リンクのどちらからでも、壊れた値を入れない） ----------
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
function sanitize(v: unknown): CustomRecipe | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const device = CUSTOM_DEVICES.some((d) => d.id === o.device) ? (o.device as CustomDevice) : "drip";
  const steps = Array.isArray(o.steps)
    ? o.steps.slice(0, MAX_STEPS).map((s) => {
        const x = (s ?? {}) as Record<string, unknown>;
        return {
          at: str(x.at, 8),
          kind: (KINDS as readonly string[]).includes(x.kind as string) ? (x.kind as Kind) : "ほか",
          ml: str(x.ml, 6),
          memo: str(x.memo, 40),
        };
      })
    : [];
  return {
    id: str(o.id, 40),
    name: str(o.name, 40),
    device,
    gram: str(o.gram, 6),
    water: str(o.water, 6),
    temp: str(o.temp, 6),
    grind: str(o.grind, 40),
    steps,
    end: str(o.end, 8),
  };
}

// ---------- 共有リンク（レシピをURLに入れる） ----------
function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
export function encodeShare(r: CustomRecipe): string {
  const { id: _id, ...rest } = r; // 保存用のidは共有しない
  void _id;
  return toB64Url(JSON.stringify(rest));
}
export function decodeShare(s: string): CustomRecipe | null {
  try {
    const r = sanitize(JSON.parse(fromB64Url(s)));
    return r ? { ...r, id: "" } : null;
  } catch {
    return null;
  }
}

// ---------- このブラウザへの保存（useSyncExternalStore で読む） ----------
const EMPTY: CustomRecipe[] = [];
let cacheRaw: string | null | undefined;
let cacheVal: CustomRecipe[] = EMPTY;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function getSaved(): CustomRecipe[] {
  const raw = readRaw();
  if (raw === cacheRaw) return cacheVal;
  cacheRaw = raw;
  try {
    const arr = raw ? JSON.parse(raw) : [];
    cacheVal = Array.isArray(arr) ? (arr.map(sanitize).filter(Boolean) as CustomRecipe[]) : EMPTY;
  } catch {
    cacheVal = EMPTY;
  }
  return cacheVal;
}
export const getSavedServer = () => EMPTY;
export function subscribeSaved(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
function writeAll(list: CustomRecipe[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
    listeners.forEach((l) => l());
    return true;
  } catch {
    return false;
  }
}
// 保存（同じidがあれば上書き、なければ先頭に足す）。保存できたレシピを返す。できなければ null
export function saveRecipe(r: CustomRecipe): CustomRecipe | null {
  const rec = { ...r, id: r.id || `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  const list = getSaved().filter((x) => x.id !== rec.id);
  return writeAll([rec, ...list]) ? rec : null;
}
export function deleteRecipe(id: string): boolean {
  return writeAll(getSaved().filter((x) => x.id !== id));
}
