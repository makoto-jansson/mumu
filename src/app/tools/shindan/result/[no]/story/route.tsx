// ストーリーズ用の縦長画像（1080×1920）。結果のページの「ストーリーズ用の画像を保存」から取りに来る。
// ビルド時に10枚つくる。中身は lib/shindanOg.tsx
import { createShindanImage } from "@/lib/shindanOg";
import { RESULTS, pad2, parseNo } from "@/lib/shindan";

export const dynamicParams = false;

export function generateStaticParams() {
  return RESULTS.map((r) => ({ no: pad2(r.no) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ no: string }> }) {
  const no = parseNo((await params).no);
  if (!no) return new Response("Not Found", { status: 404 });
  return createShindanImage(no, "story");
}
