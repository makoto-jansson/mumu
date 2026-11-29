// X（旧Twitter）のカード画像。サイト共通の twitter-image を引き継がないよう、結果の画像と同じものを出す
import { createShindanImage } from "@/lib/shindanOg";
import { RESULTS, getResult, pad2, parseNo } from "@/lib/shindan";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "コーヒー豆診断の結果";

export function generateStaticParams() {
  return RESULTS.map((r) => ({ no: pad2(r.no) }));
}

export default async function Image({ params }: { params: Promise<{ no: string }> }) {
  const no = parseNo((await params).no) ?? 1;
  return createShindanImage(getResult(no) ? no : 1, "og");
}
