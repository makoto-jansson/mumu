// フッター（青） — 大きな「mumu」、メニュー、SNS（アイコン＋名前）、お店の情報（問い合わせ・法的表記）、コピーライト

import Link from "next/link";
import SnsLinks from "./SnsLinks";
import { NAV_ITEMS } from "./nav";
import s from "./site.module.css";

// お店の情報。決済・発送はBASEで行っているので、問い合わせ窓口と法的表記もBASEのページを正本にする。
// 2026-12-13 SEO監査: HPのどのページからもこの3つへのリンクが無かった（通販サイトの信頼性の基本）
const SHOP_INFO = [
  { href: "https://thebase.com/inquiry/mumucoffee-theshop-jp", label: "お問い合わせ" },
  { href: "https://mumucoffee.theshop.jp/law", label: "特定商取引法に基づく表記" },
  { href: "https://mumucoffee.theshop.jp/privacy", label: "プライバシーポリシー" },
] as const;

export default function SiteFooter({ ctaSpace = false }: { ctaSpace?: boolean }) {
  return (
    <footer className={`${s.footer} ${s.onBlue} ${ctaSpace ? s.footerCtaSpace : ""}`}>
      <div className={s.wrap}>
        <div className={s.footerTop}>
          <p className={s.footerMark} aria-hidden="true">
            mumu
          </p>
          <nav className={s.footerNav} aria-label="フッターメニュー">
            <ul>
              {NAV_ITEMS.map((it) => (
                <li key={it.href}>
                  <Link href={it.href}>{it.ja}</Link>
                </li>
              ))}
              <li>
                <Link href="/app">アプリ</Link>
              </li>
            </ul>
          </nav>
        </div>
        <SnsLinks className={s.footerSnsSp} />
        <div className={s.footerBottom}>
          <div>
            <ul className={s.footerLegal} aria-label="お店の情報">
              {SHOP_INFO.map((it) => (
                <li key={it.href}>
                  <a href={it.href} target="_blank" rel="noopener">
                    {it.label}
                    <span className={s.srOnly}>（新しいタブで開きます）</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className={s.copy}>© 灯台の珈琲焙煎所 mumu</p>
          </div>
          <SnsLinks className={s.footerSnsPc} />
        </div>
      </div>
    </footer>
  );
}
