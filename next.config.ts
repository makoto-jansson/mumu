import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
  // precache（初回訪問の裏で全員がダウンロードする一覧）は、JS・CSSとアイコンだけにする。
  // 2026-12に音声185MBと和文フォント33MBが一覧に入り、Vercelの転送量上限を超えてサイトが止まった。
  //
  // public/ の中身は globPublicPatterns で選ぶ。既定は全ファイルで、下の exclude は効かない。
  // 音声は再生したときに、ブラウザが直接ネットワークから取得する。
  globPublicPatterns: ["icons/*"],
  // exclude が効くのはビルド成果物だけ。フォントと画像は、使ったぶんだけ runtimeCaching で扱う
  exclude: [/static\/media\//],
});

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // microCMSの画像配信ドメインを許可
        protocol: "https",
        hostname: "images.microcms-assets.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        // コラム「コーヒー豆の種類」のコンテンツID変更に伴う恒久リダイレクト（308）
        source: "/column/op5pjz1nt2f",
        destination: "/column/coffee-bean-types",
        permanent: true,
      },
      // 日誌（/journal）は記事0件のまま廃止（2026-11-24）。読みものへ恒久転送する
      { source: "/journal", destination: "/column", permanent: true },
      { source: "/journal/:id", destination: "/column", permanent: true },
    ];
  },
};

export default withSerwist(nextConfig);
