// ルートレイアウト
// 全ページ共通のHeader・Footerを配置し、SEO / OGP metaを設定する

import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  Zen_Maru_Gothic,
  Zen_Kaku_Gothic_New,
  Zen_Old_Mincho,
  Playfair_Display,
  Shippori_Mincho,
  Klee_One,
} from "next/font/google";
import "./globals.css";
// v3（青×白）の色の変数とページ全体の地色
import "./v3.css";
import ConditionalLayout from "@/components/layout/ConditionalLayout";
import InstallBanner from "@/components/layout/InstallBanner";

const BASE_URL = "https://www.mumucoffee-feel.com";

// Cormorant Garamond（英文セリフ体・装飾用）
// Variable Font で upright と italic を軽量に提供
// Zen Maru Gothic（新トップページの基本書体）
// フォント指定はここで一元化 — 将来 DF新細丸ゴシック体 / イワタ福まるご に
// 差し替える際は、この定義と --font-zen-maru 変数だけを変更すればよい
const zenMaru = Zen_Maru_Gothic({
  weight: ["300", "400", "500"],
  // 日本語フォントは全unicode-rangeスライス（数百ファイル・数MB）が生成されるため
  // preloadせず、ページ内で実際に使うグリフのスライスだけをオンデマンド読込させる
  preload: false,
  variable: "--font-zen-maru",
  display: "swap",
});

// 新トップページ（v2）用の3書体。リファレンスはGoogle FontsのCDN <link> だが、
// レンダーブロッキングを避けるため next/font/google に移行。
// 和文フォントは全unicode-rangeスライスがpreloadされると壊滅的なため preload:false 必須。
// CSS変数 --font-gothic / --font-mincho / --font-hand として module.css から参照する。
const zenKaku = Zen_Kaku_Gothic_New({
  // 700 は v3（青×白）のボタン・ラベル用
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-gothic",
  display: "swap",
});

// v3（青×白 × 太いセリフ・2026-11 リニューアル）の見出し用2書体。
// Playfair Display: 欧文の大見出し（900）とイタリックのラベル（700 italic）。欧文のみで軽いので preload する。
// Zen Old Mincho: 和文の見出し（900）と記事カードの題（700）。和文なので preload:false 必須。
const playfair = Playfair_Display({
  weight: ["700", "900"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const zenOldMincho = Zen_Old_Mincho({
  weight: ["500", "700", "900"], // 500 は記事本文（雑誌風の明朝組み）用
  subsets: ["latin"],
  preload: false,
  variable: "--font-old-mincho",
  display: "swap",
});

const shippori = Shippori_Mincho({
  weight: ["400", "500"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-mincho",
  display: "swap",
});

const kleeOne = Klee_One({
  weight: ["400", "600"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-hand",
  display: "swap",
});

const cormorant = localFont({
  // TTF 2ファイル計474KBが全ページでpreloadされLCPを圧迫していたため停止
  // （display:swapのため使用ページでは後追いで適用される）
  preload: false,
  src: [
    {
      path: "../fonts/Cormorant_Garamond/CormorantGaramond-VariableFont_wght.ttf",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../fonts/Cormorant_Garamond/CormorantGaramond-Italic-VariableFont_wght.ttf",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  // デフォルトtitle（各ページで上書き可能）
  title: {
    // 検索で使われるのは「珈琲」より「コーヒー」。指名検索「mumuコーヒー」でも拾われるよう先頭に置く（2026-12-13 SEO監査）
    default: "自家焙煎コーヒー豆の通販｜灯台の珈琲焙煎所mumu（ムーム）",
    // 後ろを短くして、スマホの検索結果でtitleが切れないようにする（旧「 | 灯台の珈琲焙煎所mumu」で9本が600px超だった）
    template: "%s｜mumu",
  },
  description:
    "灯台の珈琲焙煎所mumu（ムーム）は自家焙煎コーヒー豆のオンラインショップ。スペシャルティコーヒーを100gから販売しています。淹れ方や産地の読みものも。",
  metadataBase: new URL(BASE_URL),

  // OGP（SNSシェア時の表示）
  openGraph: {
    title: "灯台の珈琲焙煎所mumu",
    description: "感性が、ふと、戻ってくる場所。",
    url: BASE_URL,
    siteName: "灯台の珈琲焙煎所mumu",
    type: "website",
    locale: "ja_JP",
    // og:image は app/opengraph-image.tsx（青い地＋白いアーチの窓の灯台＋手書きロゴ・1200×630）が自動付与する
  },

  // Twitter / X カード（twitter:image は app/twitter-image.tsx が自動付与）
  twitter: {
    card: "summary_large_image",
    title: "灯台の珈琲焙煎所mumu",
    description: "感性が、ふと、戻ってくる場所。",
  },

  // robots（検索エンジンへの指示）
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large", // 画像の大きなプレビューを許可（Discover・画像検索露出）
    },
  },

  // canonical URL（重複コンテンツ防止）
  alternates: {
    canonical: BASE_URL,
  },
};

// 構造化データ（JSON-LD）— 組織情報をGoogleに伝える
// @id で Person (/about#mako) と相互リンクする
const jsonLd = {
  "@context": "https://schema.org",
  // OnlineStore は Organization の一種。「ネットで豆を売る店」だと検索エンジン・AIに伝える
  "@type": "OnlineStore",
  "@id": `${BASE_URL}/#organization`,
  name: "灯台の珈琲焙煎所mumu",
  // 同名の別店舗と区別できるよう、読み・英字表記も列挙する（指名検索対策）
  alternateName: ["mumu", "ムーム", "mumu coffee", "灯台の珈琲焙煎所 mumu"],
  url: BASE_URL,
  // ロゴは正方形の画像にする（OG画像 1200×630 は横長でロゴとして扱われにくい）。app/apple-icon.png（180×180）
  logo: { "@type": "ImageObject", url: `${BASE_URL}/apple-icon.png`, width: 180, height: 180 },
  image: `${BASE_URL}/images/profile.jpg`,
  description:
    "自家焙煎のスペシャルティコーヒー豆を100gから販売する、珈琲焙煎所のオンラインショップ。淹れ方や産地の読みものも発信しています。",
  founder: {
    "@type": "Person",
    "@id": `${BASE_URL}/about#mako`,
    name: "マコ",
  },
  sameAs: [
    "https://www.instagram.com/mumu_coffee_roaster/",
    "https://note.com/mumu_coffee",
    "https://mumucoffee.theshop.jp/",
    // 公式アカウントを網羅して「同じ店」だとGoogleに伝える（links.ts と同じURL）
    "https://www.youtube.com/@mu-mu-coffee",
    "https://open.spotify.com/show/3wZxHzof3AVoqdJ0PYm0G5",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${cormorant.variable} ${zenMaru.variable} ${zenKaku.variable} ${shippori.variable} ${kleeOne.variable} ${playfair.variable} ${zenOldMincho.variable}`}
    >
      <head>
        {/* Google Tag Manager（本番ドメインでだけ読み込む。localhostやVercelのプレビューでの確認作業をGA4に記録しないため） */}
        <script dangerouslySetInnerHTML={{ __html: `if(/^(www\\.)?mumucoffee-feel\\.com$/.test(location.hostname))(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5SDPJNKR');` }} />
        {/* End Google Tag Manager */}

        {/* 構造化データ（JSON-LD） */}
        <meta name="theme-color" content="#0a0a0a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5SDPJNKR"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        {/* グレインはConditionalLayout内で出し分け（新トップページは二重掛け防止のため非表示） */}
        <ConditionalLayout>{children}</ConditionalLayout>
        <InstallBanner />
      </body>
    </html>
  );
}
