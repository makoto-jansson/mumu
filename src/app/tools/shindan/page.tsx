// コーヒー豆診断 /tools/shindan（2026-11-29）
//
// 分かれ道を選んで進むと、好きなコーヒーの傾向（地域・焙煎度・精製・味の言葉）と、合う豆・淹れ方がわかる。
// 質問は2〜3問。答えるたびに自分の道がドットで伸び、10通りの結果（/tools/shindan/result/01〜10）のどれかに着く。
// 仕様は docs/shindan.md、見た目の正本は Figma「PC｜コーヒー豆診断（質問中）」137:857 /「スマホ｜…」140:329。

import type { Metadata } from "next";
import Link from "next/link";
import { Silkscreen } from "next/font/google";
import SiteChrome from "@/components/site/SiteChrome";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import site from "@/components/site/site.module.css";
import g from "@/app/guide/guide.module.css";
import b from "@/components/brew/brew.module.css";
import Quiz from "@/components/shindan/Quiz";
import DotArt from "@/components/shindan/DotArt";
import s from "@/components/shindan/shindan.module.css";
import { RESULTS, pad2, resultPath } from "@/lib/shindan";
import { SITE_OG_IMAGES } from "@/lib/siteOg";

const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const BASE_URL = "https://www.mumucoffee-feel.com";
const PATH = "/tools/shindan";
const TITLE = "コーヒー豆診断｜好きな味から、合う産地と焙煎度がわかる";
const DESCRIPTION =
  "2〜3問の分かれ道を選ぶだけで、あなたが好きなコーヒーの傾向がわかります。合う産地・焙煎度・精製と、豆を選ぶときに見る言葉、そのまま使える淹れ方まで。灯台の珈琲焙煎所mumuのコーヒー豆診断です。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE_URL}${PATH}`, images: SITE_OG_IMAGES },
  alternates: { canonical: `${BASE_URL}${PATH}` },
};

const FAQ: { q: string; a: string }[] = [
  {
    q: "どんなことがわかりますか？",
    a: "好きなコーヒーの傾向を、豆を選ぶときに使える言葉で出します。合いそうな地域と国、焙煎度、精製方法、袋のラベルで探す味の言葉です。結果は10通りあります。",
  },
  {
    q: "コーヒーに詳しくなくても大丈夫？",
    a: "大丈夫です。質問は「好きな果物」や「好きなお菓子」のような身近な言葉で選べるようにしています。結果を見ると、次に豆を選ぶときの言葉がわかります。",
  },
  {
    q: "結果の豆は、mumuで買えますか？",
    a: "いまmumuで扱っている豆は2種類（エチオピア シダモの浅煎りと、インドネシア マンデリンの深煎り）です。結果ごとに、ぴったり・近い・いまは無い、を正直にお伝えしています。",
  },
];

export default function ShindanPage() {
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
          { "@type": "ListItem", position: 2, name: "コーヒー豆診断", item: `${BASE_URL}${PATH}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteChrome>
        <div className={`${pixel.variable} ${b.root} ${s.root}`}>
          <Breadcrumbs items={[{ href: "/", label: "ホーム" }, { label: "コーヒー豆診断" }]} />
          <header className={`${site.wrap} ${site.pageHead}`}>
            <p className={b.tag} aria-hidden="true">
              BEAN FINDER
            </p>
            <p className={site.pageHeadEn} aria-hidden="true">
              <span className={`${site.label} ${site.pageHeadLabel}`}>Tool</span>
              <span className={site.pageHeadBig}>Which beans?</span>
            </p>
            <h1 className={site.pageHeadTitle}>コーヒー豆診断</h1>
            <p className={site.pageHeadLead}>
              分かれ道を選んで進むと、あなたが好きなコーヒーの傾向がわかります。産地・焙煎度・精製の言葉で、次の豆選びに使えます。
            </p>
          </header>

          <div className={`${site.wrap} ${s.body}`}>
            <Quiz />
          </div>

          {/* ---------- 10通りの結果（先に見たい人・検索から来た人のために） ---------- */}
          <div className={`${site.wrap} ${g.body}`}>
            <section className={g.item} aria-labelledby="all-title">
              <h2 id="all-title" className={g.itemTitle}>
                <span className={`${site.label} ${g.itemEn}`} aria-hidden="true">
                  Results
                </span>
                10通りの結果
              </h2>
              <div className={g.itemBody}>
                <ul className={s.allList}>
                  {RESULTS.map((r) => (
                    <li key={r.no}>
                      <Link href={resultPath(r.no)} className={s.allItem}>
                        <DotArt no={r.no} className={s.allArt} />
                        <span>
                          <span className={s.cardNo}>NO.{pad2(r.no)}</span>
                          <span className={s.allTitle}>{r.title}</span>
                          <span className={s.allSub}>なかでも{r.country}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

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
                        <span className={g.faqAnswer}>{f.a}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          </div>
        </div>
      </SiteChrome>
    </>
  );
}
