// コーヒー豆診断へのおすすめカード（トップの読みものの下・はじめての方へのQ&Aの下）。
// 診断と同じ「古いパソコンの窓」の見た目。右の小窓では、10通りの結果のドット絵がコマ送りで入れ替わる。
// ボタンはときどき2回ポチッと沈む（poke）。「動きを減らす」設定では、絵は1枚目で止まる。

import { Silkscreen } from "next/font/google";
import site from "@/components/site/site.module.css";
import b from "@/components/brew/brew.module.css";
import { Win } from "@/components/brew/shared";
import { PixelLink } from "@/components/brew/PixelPill";
import { RESULTS, pad2 } from "@/lib/shindan";
import DotArt from "./DotArt";
import p from "./promo.module.css";

// 英字ラベル用のドット書体（このカードが出るページでも読み込む）
const pixel = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

export default function ShindanPromo({ id = "shindan-promo", className }: { id?: string; className?: string }) {
  return (
    <section className={`${pixel.variable} ${b.root} ${p.section} ${className ?? ""}`} aria-labelledby={id}>
      <div className={site.wrap}>
        <Win title="SHINDAN.EXE">
          <div className={p.inner}>
            <div className={p.text}>
              <p className={p.tag} aria-hidden="true">
                BEAN FINDER
              </p>
              <h2 id={id} className={p.title}>
                あなたに合う
                <br className={p.brSp} />
                コーヒー豆は？
              </h2>
              <p className={p.lead}>
                好きな果物やお菓子を選ぶだけ、2〜3問の分かれ道。合う産地と焙煎度、豆を選ぶときに見る言葉がわかります。
              </p>
              <PixelLink size="l" poke href="/tools/shindan" className={p.btn}>
                コーヒー豆診断をはじめる →
              </PixelLink>
            </div>
            <div className={p.stage} aria-hidden="true">
              <div className={p.slides}>
                {RESULTS.map((r, i) => (
                  <div key={r.no} className={p.slide} style={{ animationDelay: `${i * 1.6}s` }}>
                    <DotArt no={r.no} className={p.art} />
                    <span className={p.caption}>
                      NO.{pad2(r.no)} {r.title}
                    </span>
                  </div>
                ))}
              </div>
              <span className={p.count}>10 RESULTS</span>
            </div>
          </div>
        </Win>
      </div>
    </section>
  );
}
