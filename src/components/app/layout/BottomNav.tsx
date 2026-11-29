"use client";

// アプリ専用BottomNav
// ホーム / My cup / ルーティン の3タブ
// 青×白：白い帯に青い線。いまいるタブは青く塗る（アイコンと文字は白）

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stopZyunnbi } from "@/lib/playSound";
import a from "@/components/app/ui/app.module.css";

// アイコンは currentColor で描く（塗りの切り替えは親の文字色で）
const navItems = [
  {
    href: "/app",
    label: "ホーム",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 12L12 4L21 12V21H15V16H9V21H3V12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="miter"
        />
      </svg>
    ),
  },
  {
    href: "/app/dashboard",
    label: "My cup",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M18 9H21V14H18" stroke="currentColor" strokeWidth="2" />
        <rect x="3" y="8" width="15" height="13" stroke="currentColor" strokeWidth="2" />
        <path d="M7 2V5M11 2V5" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    href: "/app/routine",
    label: "ルーティン",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" stroke="currentColor" strokeWidth="2" />
        <path d="M16 2V7M8 2V7M3 10H21" stroke="currentColor" strokeWidth="2" />
        <path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2zM7 17h2v2H7zM11 17h2v2h-2z" fill="currentColor" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className={a.nav} aria-label="アプリのメニュー">
      <div className={a.navInner}>
        {navItems.map((item) => {
          // /app はトップだけ完全一致、それ以外は前方一致
          const isActive =
            item.href === "/app"
              ? pathname === "/app"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={stopZyunnbi}
              aria-current={isActive ? "page" : undefined}
              className={`${a.navItem} ${isActive ? a.navOn : ""}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
