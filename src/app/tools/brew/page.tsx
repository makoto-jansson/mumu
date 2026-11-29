// コーヒーの分量計算 /tools/brew（2026-11-29）
//
// 器具・杯数・濃さ・焙煎度を選ぶと、粉と湯の量・湯温・挽き目・時間がわかり、そのまま手順タイマーで淹れられる。
// 比率の考え方は記事 coffee-water-ratio が担当し、このページは「自分の条件の答えを持ち帰る」担当（共食いさせない）。
// 仕様は docs/brew-tool.md、見た目の正本は Figma「PC｜分量計算 案2（ドット）」111:769 /「スマホ｜…」125:299。

import type { Metadata } from "next";
import Link from "next/link";
import { Silkscreen } from "next/font/google";
import SiteChrome from "@/components/site/SiteChrome";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { SHOP_URL } from "@/components/home-v2/links";
import { buttonClass } from "@/components/site/ui";
import site from "@/components/site/site.module.css";
import g from "@/app/guide/guide.module.css";
import BrewTool, { type ToolBean } from "@/components/brew/BrewTool";
import b from "@/components/brew/brew.module.css";
import { getBeanViews, shopUrlWithUtm } from "@/lib/beans";
import { SITE_OG_IMAGES } from "@/lib/siteOg";

// 数字と英字のラベル用のドット書体。英数字だけで軽いので、このページでだけ読み込む
const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const BASE_URL = "https://www.mumucoffee-feel.com";
const PATH = "/tools/brew";
const TITLE = "コーヒーの分量計算｜器具と杯数で粉と湯の量がわかる";
const DESCRIPTION =
  "ハンドドリップ・フレンチプレス・エアロプレスの粉と湯の量を、杯数と濃さから計算します。湯温や挽き目、焙煎度に合わせた手順タイマーつき。灯台の珈琲焙煎所mumuのいつもの淹れ方です。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // openGraph を自前で書くと共通の共有画像を引き継がないので、明示する（2026-11-29 の og:image 欠落の教訓）
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE_URL}${PATH}`, images: SITE_OG_IMAGES },
  alternates: { canonical: `${BASE_URL}${PATH}` },
};

// BASEの販売状況は lib/beans 側で1時間キャッシュ
export const revalidate = 3600;

const FAQ: { q: string; a: string }[] = [
  {
    q: "1杯分の粉は何gが目安ですか？",
    a: "mumuでは1杯に粉15gを使います。浅煎りは標準の1:16で湯240ml、深煎りのマンデリンは1:12で湯180mlのことが多いです。濃いめが好きなら比率の数字を小さく、すっきりが好きなら大きく寄せてみてください。",
  },
  {
    q: "スケールがないときは？",
    a: "付属スプーンのすり切り1杯は、およそ8〜12gのことが多いです。お使いのスプーンが何gかを一度だけ量っておくと、次からはスプーンでも味をそろえやすくなります。",
  },
  {
    q: "濃い・薄いと感じたら？",
    a: "粉の量はそのままに、湯量を20〜30mlずつ動かすのが簡単です。挽き目で直す方法は「コーヒーの濃さを調整する方法」にまとめています。",
  },
  {
    q: "2杯以上を淹れるときは？",
    a: "粉と湯は杯数分を掛けるだけです。粉が多いと湯が落ちにくくなるので、3杯以上は挽き目をひと目盛り粗くして、2分半〜3分で落としきるのが目安です。",
  },
];

export default async function BrewToolPage() {
  const views = await getBeanViews();
  const beans: ToolBean[] = views.map((v) => ({
    slug: v.slug,
    name: v.name,
    roastShort: v.roastShort,
    roast: v.roastKind === "light" ? "light" : v.roastKind === "dark" ? "dark" : "medium",
    url: shopUrlWithUtm(v.shopUrl, { medium: "tool", campaign: "brew", content: "card" }),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${BASE_URL}${PATH}#faq`,
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "分量計算", item: `${BASE_URL}${PATH}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteChrome>
        <div className={`${pixel.variable} ${b.root}`}>
          <Breadcrumbs items={[{ href: "/", label: "ホーム" }, { label: "分量計算" }]} />
          <header className={`${site.wrap} ${site.pageHead}`}>
            <p className={b.tag} aria-hidden="true">
              BREW CALCULATOR
            </p>
            <p className={site.pageHeadEn} aria-hidden="true">
              <span className={`${site.label} ${site.pageHeadLabel}`}>Tool</span>
              <span className={site.pageHeadBig}>How much?</span>
            </p>
            <h1 className={site.pageHeadTitle}>コーヒーの分量計算</h1>
            <p className={site.pageHeadLead}>器具と杯数を選ぶと、粉と湯の量がわかります。そのまま手順タイマーで淹れられます。</p>
          </header>

          <BrewTool beans={beans} />

          {/* ---------- よくある質問 ---------- */}
          <div className={`${site.wrap} ${g.body}`}>
            <section id="faq" className={g.item} aria-labelledby="faq-title">
              <h2 id="faq-title" className={g.itemTitle}>
                <span className={`${site.label} ${g.itemEn}`} aria-hidden="true">
                  FAQ
                </span>
                よくある質問
              </h2>
              <div className={g.itemBody}>
                <dl className={g.faq}>
                  {FAQ.map((f) => (
                    <div key={f.q} className={g.faqItem}>
                      <dt className={g.faqQ}>
                        <span className={g.faqMark} aria-hidden="true">
                          Q
                        </span>
                        <span>{f.q}</span>
                      </dt>
                      <dd className={g.faqA}>
                        <span className={g.faqMark} aria-hidden="true">
                          A
                        </span>
                        <span className={g.faqAnswer}>
                          {f.a.includes("コーヒーの濃さを調整する方法") ? (
                            <>
                              粉の量はそのままに、湯量を20〜30mlずつ動かすのが簡単です。挽き目で直す方法は
                              <Link href="/column/coffee-strength">コーヒーの濃さを調整する方法</Link>
                              にまとめています。比率の考え方は
                              <Link href="/column/coffee-water-ratio">コーヒーの粉と湯の比率</Link>へ。
                            </>
                          ) : (
                            f.a
                          )}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          </div>

          {/* ---------- 豆をえらぶ ---------- */}
          <section className={g.next} aria-labelledby="next-title">
            <div className={`${site.wrap} ${g.nextInner}`}>
              <div className={g.nextHead}>
                <p className={g.nextEn} aria-hidden="true">
                  <span className={`${site.label} ${g.nextLabel}`}>Beans</span>
                  <span className={g.nextBig}>The Beans</span>
                </p>
                <h2 id="next-title" className={g.nextTitle}>
                  このレシピで、mumuの豆を。
                </h2>
              </div>
              <div className={g.nextActions}>
                <Link href="/beans" className={buttonClass("primary", "L", g.nextBtn)}>
                  珈琲豆をえらぶ <span className={site.arrow} aria-hidden="true">→</span>
                </Link>
                <a
                  href={shopUrlWithUtm(SHOP_URL, { medium: "tool", campaign: "brew", content: "band" })}
                  target="_blank"
                  rel="noopener"
                  className={g.shopLink}
                >
                  ショップ（BASE）を見る <span className={site.arrow} aria-hidden="true">↗</span>
                  <span className={site.srOnly}>（新しいタブで開きます）</span>
                </a>
              </div>
            </div>
          </section>
        </div>
      </SiteChrome>
    </>
  );
}
