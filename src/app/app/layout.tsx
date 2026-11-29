// アプリゾーン専用レイアウト
// - HPのHeader/Footerは表示しない（ルートlayout.tsxのmainタグを上書き）
// - 代わりにBottomNavを表示
// - 見た目: 青×白（2026-11 に診断・分量計算と同じ系統へ揃えた。部品は components/app/ui）
// - 検索エンジンにはインデックスさせない（ツールページのため）

import type { Metadata } from "next";
import { Silkscreen } from "next/font/google";
import BottomNav from "@/components/app/layout/BottomNav";
import NowPlayingBar from "@/components/app/layout/NowPlayingBar";
import SoundPreloader from "@/components/app/layout/SoundPreloader";
import a from "@/components/app/ui/app.module.css";

// 数字と英字のラベル用のドット書体（分量計算・診断と同じ）。英数字だけで軽い
const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

// アプリページは検索エンジンにインデックスさせない
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${pixel.variable} ${a.root}`}>
      {/* /app配下の間だけ html/body の背景も白に揃える
         （iOSのバウンススクロールやステータスバー領域で別の色が見えないように） */}
      <style>{`html, body { background-color: #ffffff !important; }`}</style>
      {/* 効果音のプリロード（キャッシュ用、表示なし） */}
      <SoundPreloader />
      {/* ページコンテンツ（BottomNavの高さ分だけ下にpaddingを確保） */}
      <div className="pb-16">{children}</div>
      {/* 再生中ミニプレイヤー（セッションページ以外で表示） */}
      <NowPlayingBar />
      {/* アプリ専用BottomNav */}
      <BottomNav />
    </div>
  );
}
