// sitemap.xml を自動生成（Next.js の App Router 組み込み機能）
// https://mumucoffee-feel.com/sitemap.xml でアクセス可能になる
// 固定ページに加え、microCMSの記事URL（読みもの /column/[id]）も含める。
// 日誌（/journal）は 2026-11-24 に廃止し /column へ転送しているので含めない。

import type { MetadataRoute } from "next";
import { getAllColumns } from "@/lib/microcms";
import { getBeanViews } from "@/lib/beans";

const BASE_URL = "https://www.mumucoffee-feel.com";

// sitemap.ts は「特殊なRoute Handler」で、ページと違い revalidate では再検証されず
// ビルド時の内容が配信され続ける（Next 16系の仕様）。実際に2026-09-10以降の記事12本が
// サイトマップから抜け落ちていたため、dynamic 指定でリクエストごとに生成する。
export const dynamic = "force-dynamic";

// 固定ページの最終更新日。中身を大きく変えたら、そのページの日付を書き換える。
// 以前は毎回「今」を入れていたが、それだと lastmod 全体が当てにならないとGoogleに判断され、
// 記事の更新日まで信用されなくなる（2026-12-13 SEO監査）。
const STATIC_UPDATED = {
  home: "2026-12-13",
  about: "2026-11-29",
  beans: "2026-12-13",
  guide: "2026-11-29",
  column: "2026-11-29",
  brew: "2026-11-29",
  shindan: "2026-11-29",
} as const;

// 日付の新しいほう（一覧ページは、中の記事・豆が更新されたらその日を最終更新日にする）
const latest = (...ds: (string | Date | undefined)[]) =>
  new Date(Math.max(...ds.filter(Boolean).map((d) => new Date(d as string | Date).getTime())));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // CMSの記事URL（取得失敗時は空配列にフォールバック）
  const [columns, beans] = await Promise.all([getAllColumns(), getBeanViews()]);
  const beanDates = beans.map((b) => b.updatedAt);
  const columnDates = columns.map((p) => p.updatedAt ?? p.publishedAt);

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: latest(STATIC_UPDATED.home, ...beanDates), changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/about`, lastModified: new Date(STATIC_UPDATED.about), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/beans`, lastModified: latest(STATIC_UPDATED.beans, ...beanDates), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guide`, lastModified: new Date(STATIC_UPDATED.guide), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/column`, lastModified: latest(STATIC_UPDATED.column, ...columnDates), changeFrequency: "weekly", priority: 0.7 },
    // 分量計算ツール（2026-11-29〜）
    { url: `${BASE_URL}/tools/brew`, lastModified: new Date(STATIC_UPDATED.brew), changeFrequency: "monthly", priority: 0.7 },
    // 診断の結果ページ（/tools/shindan/result/NN）は共有の入口なので noindex・サイトマップに入れない
    { url: `${BASE_URL}/tools/shindan`, lastModified: new Date(STATIC_UPDATED.shindan), changeFrequency: "monthly", priority: 0.7 },
  ];

  // 豆の詳細ページ（/beans/[slug]）
  const beanPages: MetadataRoute.Sitemap = beans.map((b) => ({
    url: `${BASE_URL}/beans/${b.slug}`,
    lastModified: latest(STATIC_UPDATED.beans, b.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // lastModified は更新日時を優先する。公開日のままだと、記事をリライトしても
  // Googleに「更新された」と伝わらず再クロールされない（2026-10-22に判明）。
  const columnPages: MetadataRoute.Sitemap = columns.map((p) => ({
    url: `${BASE_URL}/column/${p.id}`,
    lastModified: new Date(p.updatedAt ?? p.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticPages, ...beanPages, ...columnPages];
}
