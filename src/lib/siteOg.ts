// サイト共通の共有画像（app/opengraph-image.tsx が作る 1200×630）を、ページ側の openGraph から指すための定数。
// Next.js は、ページが openGraph を自前で設定すると、親（app/）の opengraph-image を引き継がない。
// そのため openGraph を持つページ・アイキャッチの無い記事や豆は、これを images に入れる（2026-11-29）。
// ※ brandOg.tsx は next/og を読み込むので、ページからはこちらを使う。

export const SITE_OG_IMAGES = [
  { url: "/opengraph-image", width: 1200, height: 630, alt: "灯台の珈琲焙煎所 mumu" },
];
