// コーヒー豆診断の結果 /tools/shindan/result/01〜10（ビルド時に10枚つくる）
//
// 上から: RESULT.TXT（おすすめ＋ドット絵）→ WORLD.MAP（地図＋地域の説明＋ほかの候補）→
// TIPS.TXT と MUMU.BEAN・RECIPE.TXT → ROUTE.MAP（全ルートの木・ほかの結果は押せる）→ SHARE。
// 見た目の正本は Figma「PC｜コーヒー豆診断（結果）」138:901 /「スマホ｜…」140:2126。仕様は docs/shindan.md 4.
// 結果のページは共有されて開かれる入口なので、検索には出さない（noindex・follow）。検索の入口は /tools/shindan。

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Silkscreen } from "next/font/google";
import SiteChrome from "@/components/site/SiteChrome";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { SHOP_URL } from "@/components/home-v2/links";
import { buttonClass } from "@/components/site/ui";
import site from "@/components/site/site.module.css";
import g from "@/app/guide/guide.module.css";
import b from "@/components/brew/brew.module.css";
import { Win } from "@/components/brew/shared";
import { PixelLink } from "@/components/brew/PixelPill";
import DotArt from "@/components/shindan/DotArt";
import WorldMap from "@/components/shindan/WorldMap";
import FullTree from "@/components/shindan/FullTree";
import { RecipeBox, ShareBox } from "@/components/shindan/ResultClient";
import s from "@/components/shindan/shindan.module.css";
import { NODES, REGIONS, RESULTS, getResult, pad2, parseNo, resultPath, routeTo } from "@/lib/shindan";
import { getBeanViews, shopUrlWithUtm } from "@/lib/beans";

const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const BASE_URL = "https://www.mumucoffee-feel.com";

export const dynamicParams = false;

// 豆の絵（豆の詳細ページと同じ。浅煎り＝朝、深煎り＝夜、その他＝夕方）
const BEAN_PIC: Record<"light" | "dark" | "other", string> = {
  light: "/v2/asa-e.jpg",
  dark: "/v2/yoru-e.jpg",
  other: "/v2/yuu-e.jpg",
};
// BASEの販売状況は lib/beans 側で1時間キャッシュ
export const revalidate = 3600;

export function generateStaticParams() {
  return RESULTS.map((r) => ({ no: pad2(r.no) }));
}

type Props = { params: Promise<{ no: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const no = parseNo((await params).no);
  const r = no ? getResult(no) : undefined;
  if (!r) return {};
  const title = `コーヒー豆診断の結果「${r.title}」｜なかでも${r.country}`;
  const description = `あなたに合うのは${r.title}、なかでも${r.country}がおすすめ。${r.best.text}`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, url: `${BASE_URL}${resultPath(r.no)}` },
    alternates: { canonical: `${BASE_URL}${resultPath(r.no)}` },
  };
}

export default async function ShindanResultPage({ params }: Props) {
  const no = parseNo((await params).no);
  const r = no ? getResult(no) : undefined;
  if (!r) notFound();
  const region = REGIONS[r.region];
  const route = routeTo(r.no);
  const crumbs = route.map((st) => NODES[st.node].choices[st.choice].short).join("  >  ");

  const views = await getBeanViews();
  const bean = r.bean.slug ? views.find((v) => v.slug === r.bean.slug) : undefined;
  const beanKind = bean ? r.bean.kind : "none";
  const shareText = `コーヒー豆診断の結果は「${r.title}」。なかでも${r.country}がおすすめでした。`;
  const pick = r.country;

  return (
    <SiteChrome>
      <div className={`${pixel.variable} ${b.root} ${s.root}`}>
        <Breadcrumbs items={[{ href: "/", label: "ホーム" }, { href: "/tools/shindan", label: "コーヒー豆診断" }, { label: `結果 NO.${pad2(r.no)}` }]} />
        <header className={`${site.wrap} ${site.pageHead}`}>
          <p className={b.tag} aria-hidden="true">
            BEAN FINDER
          </p>
          <p className={site.pageHeadEn} aria-hidden="true">
            <span className={`${site.label} ${site.pageHeadLabel}`}>Tool</span>
            <span className={site.pageHeadBig}>Which beans?</span>
          </p>
          <p className={site.pageHeadTitle}>コーヒー豆診断</p>
        </header>

        <div className={`${site.wrap} ${s.body}`}>
          {/* ---------- RESULT.TXT（いちばん上: 合う豆とドット絵） ---------- */}
          <Win title={`RESULT.TXT — NO.${pad2(r.no)}`} className={s.heroWin}>
            <div className={s.hero}>
              <div className={s.heroText}>
                <p className={s.qNo}>NO.{pad2(r.no)} / 10</p>
                <p className={s.lead}>あなたに合うのは</p>
                <h1 className={s.heroTitle}>
                  {r.title.length > 8 ? (
                    <>
                      {r.title.slice(0, r.title.indexOf("の") + 1)}
                      <br className={s.spOnly} />
                      {r.title.slice(r.title.indexOf("の") + 1)}
                    </>
                  ) : (
                    r.title
                  )}
                </h1>
                <p className={s.pick}>
                  なかでも <span className={s.pickName}>{pick}</span> がおすすめ
                </p>
                <p className={s.type}>{r.type}</p>
                <ul className={s.tags}>
                  {r.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className={s.best}>
                  <p className={s.bestEn}>BEST MATCH</p>
                  <h2 className={s.bestName}>{r.best.name}</h2>
                  <p className={s.bestText}>{r.best.text}</p>
                </div>
              </div>
              <DotArt no={r.no} className={s.heroArt} title={`${r.title}のドット絵`} sparkle />
            </div>
          </Win>

          {/* ---------- WORLD.MAP（中段: 地域） ---------- */}
          <Win title="WORLD.MAP">
            <div className={s.mapHead}>
              <h2 className={s.h2}>あなたに合いそうな地域</h2>
              <p className={s.mapEn}>{region.en}</p>
            </div>
            <WorldMap countries={r.countries} label={r.mapLabel} />
            <ul className={s.mapLegend}>
              <li>
                <i className={s.keyHot} />
                合いそうな地域: {r.mapLabel}
              </li>
              <li>
                <i className={s.keyBelt} />
                コーヒーベルト（北緯25度〜南緯25度）
              </li>
              <li>
                <i className={s.keyLand} />
                ほかの陸地
              </li>
            </ul>
            <p className={s.credit}>地図のもとは Natural Earth（パブリックドメイン）。位置はおおよそです。</p>
            <div className={s.regionCols}>
              <section>
                <h3 className={s.h3}>{region.question}</h3>
                <p className={s.text}>{region.text}</p>
              </section>
              <section>
                <h3 className={s.h3}>ほかにも合いそうな産地</h3>
                <dl className={s.others}>
                  {r.others.map((o) => (
                    <div key={o.name}>
                      <dt>{o.name}</dt>
                      <dd>{o.text}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </Win>

          {/* ---------- TIPS.TXT ／ MUMU.BEAN・RECIPE.TXT ---------- */}
          <div className={s.cols}>
            <Win title="TIPS.TXT">
              <section>
                <h3 className={s.h3}>合う焙煎度</h3>
                <ol className={s.roastScale} aria-label={`合う焙煎度: ${r.roast.label}`}>
                  {["浅煎り", "中煎り", "深煎り"].map((label, i) => {
                    const on = (r.roast.marks as number[]).includes(i);
                    return (
                      <li key={label} className={on ? s.roastOn : undefined}>
                        <i />
                        <span>
                          {on ? "▲ " : ""}
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className={s.text}>{r.roast.note}</p>
              </section>
              <section className={s.rule}>
                <h3 className={s.h3}>豆を選ぶときに見る言葉</h3>
                <ul className={s.words}>
                  {r.words.map((w) => (
                    <li key={w.key}>
                      <span>{w.key}:</span> {w.value}
                    </li>
                  ))}
                </ul>
                <ul className={s.reads}>
                  {r.reads.map((rd) => (
                    <li key={rd.slug}>
                      <Link href={`/column/${rd.slug}`}>
                        {rd.label} <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </Win>

            <div className={s.side}>
              <Win title="MUMU.BEAN">
                {bean ? (
                  <>
                    <p className={s.match}>
                      <span className={s.matchBadge}>{beanKind === "perfect" ? "PERFECT MATCH" : "NEAR MATCH"}</span>
                      <span>{r.bean.note}</span>
                    </p>
                    <h3 className={s.beanName}>
                      {bean.name}（{bean.roastShort}）
                    </h3>
                    <span className={s.beanPic}>
                      <Image src={BEAN_PIC[bean.roastKind]} alt="" fill sizes="(min-width: 900px) 360px, 90vw" />
                    </span>
                    <p className={s.text}>{bean.flavor}</p>
                    <div className={s.beanActions}>
                      <PixelLink size="m" poke href={`/beans/${bean.slug}`}>
                        豆の詳細を見る
                      </PixelLink>
                      <a
                        href={shopUrlWithUtm(bean.shopUrl, { medium: "tool", campaign: "shindan", content: `result${pad2(r.no)}` })}
                        target="_blank"
                        rel="noopener"
                        className={s.shopLink}
                      >
                        ショップで見る <span aria-hidden="true">↗</span>
                        <span className={s.srOnly}>（新しいタブで開きます）</span>
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <p className={s.text}>
                      {r.bean.kind === "none" ? r.bean.note : "いまのmumuの豆には、ぴったりのものがありません。"}
                      上の「豆を選ぶときに見る言葉」を、お店で豆を選ぶときの手がかりにしてください。
                    </p>
                    <Link href="/beans" className={s.shopLink}>
                      mumuの豆の一覧を見る <span aria-hidden="true">→</span>
                    </Link>
                  </>
                )}
              </Win>
              <Win title="RECIPE.TXT">
                <RecipeBox no={r.no} roast={r.recipe.roast} strength={r.recipe.strength} />
              </Win>
            </div>
          </div>

          {/* ---------- ROUTE.MAP（下: 全ルートの木） ---------- */}
          <Win title="ROUTE.MAP">
            <div className={s.routeHead}>
              <h2 className={s.h2}>あなたのルートと、ほかの結果</h2>
              <p className={s.crumbs}>{crumbs}</p>
            </div>
            <FullTree no={r.no} />
          </Win>

          <ShareBox no={r.no} path={resultPath(r.no)} text={shareText} />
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
                傾向がわかったら、豆をえらぶ。
              </h2>
            </div>
            <div className={g.nextActions}>
              <Link href="/beans" className={buttonClass("primary", "L", g.nextBtn)}>
                珈琲豆をえらぶ <span className={site.arrow} aria-hidden="true">→</span>
              </Link>
              <a
                href={shopUrlWithUtm(SHOP_URL, { medium: "tool", campaign: "shindan", content: "band" })}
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
  );
}
