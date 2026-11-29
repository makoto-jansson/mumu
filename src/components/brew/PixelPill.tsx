// ドットの丸いボタン（分量計算ツール用）
// サイトのピル形のボタンを、2pxのマス目で描き直したもの（Figma「PC｜分量計算 案2（ドット）」111:769）。
// 左右の丸い端だけを SVG のマス目で描き、真ん中は線と塗りを伸ばす。影は右6px・下4pxにずらした同じ形。
// 押すと影の分だけ沈む（selected のときは最初から沈んだ見た目＝影なし）。

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import b from "./brew.module.css";

const P = 2; // 1マスの大きさ（px）

type Size = "s" | "m" | "l" | "circle";
const HEIGHT: Record<Size, number> = { s: 34, m: 40, l: 48, circle: 44 };

// 高さ h の丸い端（左側）を、塗りのマスと輪郭のマスに分けて path にする
function capPaths(h: number) {
  const H = Math.round(h / P);
  const r = H / 2;
  const W = Math.ceil(r);
  const inside = (x: number, y: number) => {
    if (y < 0 || y >= H) return false;
    if (x >= W) return true; // 右は真ん中へ続く
    if (x < 0) return false;
    const cx = x + 0.5;
    if (cx >= r) return true;
    const dx = r - cx;
    const dy = y + 0.5 - H / 2;
    return dx * dx + dy * dy <= r * r + 0.3;
  };
  const edge = (x: number, y: number) =>
    inside(x, y) && (!inside(x - 1, y) || !inside(x, y - 1) || !inside(x, y + 1));
  const toPath = (on: (x: number, y: number) => boolean, mirror: boolean) => {
    let d = "";
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        if (on(x, y)) {
          let e = x;
          while (e < W && on(e, y)) e++;
          const x0 = mirror ? W - e : x;
          d += `M${x0 * P} ${y * P}h${(e - x) * P}v${P}h${-(e - x) * P}z`;
          x = e;
        } else x++;
      }
    }
    return d;
  };
  const fill = (x: number, y: number) => inside(x, y) && !edge(x, y);
  return {
    width: W * P,
    left: { fill: toPath(fill, false), line: toPath(edge, false), solid: toPath(inside, false) },
    right: { fill: toPath(fill, true), line: toPath(edge, true), solid: toPath(inside, true) },
  };
}

const CAPS = Object.fromEntries(
  (Object.keys(HEIGHT) as Size[]).map((s) => [s, capPaths(HEIGHT[s])])
) as Record<Size, ReturnType<typeof capPaths>>;

function Shape({ size, solid }: { size: Size; solid?: boolean }) {
  const c = CAPS[size];
  const h = HEIGHT[size];
  const cap = (side: "left" | "right") => (
    <svg className={b.cap} width={c.width} height={h} viewBox={`0 0 ${c.width} ${h}`} aria-hidden="true" focusable="false">
      {solid ? (
        <path className={b.capLine} d={c[side].solid} />
      ) : (
        <>
          <path className={b.capFill} d={c[side].fill} />
          <path className={b.capLine} d={c[side].line} />
        </>
      )}
    </svg>
  );
  return (
    <>
      {cap("left")}
      <span className={solid ? b.midSolid : b.mid} />
      {cap("right")}
    </>
  );
}

// poke: ときどき2回「ポチッ」と沈んで、押せることを知らせる（記事の図の「Fig.」札と同じ動き）
type Common = { size?: Size; selected?: boolean; poke?: boolean; children: ReactNode; className?: string };

// 中身（影・面・ラベル）。アプリの Next.js の Link でも使えるように外へ出している
export function PixelInner({ size, selected, children }: { size: Size; selected?: boolean; children: ReactNode }) {
  return (
    <>
      {!selected && (
        <span className={b.pillShadow} aria-hidden="true">
          <Shape size={size} solid />
        </span>
      )}
      <span className={b.pillPress}>
        <span className={b.pillFace} aria-hidden="true">
          <Shape size={size} />
        </span>
        <span className={b.pillLabel}>{children}</span>
      </span>
    </>
  );
}

export type PixelSize = Size;
export const pixelClass = (size: Size, selected?: boolean, extra?: string, poke?: boolean) =>
  [b.pill, b[`pill_${size}`], selected ? b.pillOn : "", poke ? b.pillPoke : "", extra ?? ""].filter(Boolean).join(" ");

export function PixelButton({
  size = "m",
  selected,
  poke,
  children,
  className,
  ...rest
}: Common & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">) {
  return (
    <button type="button" className={pixelClass(size, selected, className, poke)} {...rest}>
      <PixelInner size={size} selected={selected}>
        {children}
      </PixelInner>
    </button>
  );
}

export function PixelLink({
  size = "m",
  selected,
  poke,
  children,
  className,
  ...rest
}: Common & Omit<ComponentPropsWithoutRef<"a">, "children" | "className">) {
  return (
    <a className={pixelClass(size, selected, className, poke)} {...rest}>
      <PixelInner size={size} selected={selected}>
        {children}
      </PixelInner>
    </a>
  );
}
