"use client";

// アプリ専用BottomNav
// ホーム / My cup / ルーティン の3タブ
// 青×白：白い帯に青い線。いまいるタブは青く塗る（アイコンと文字は白）

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stopZyunnbi } from "@/lib/playSound";
import a from "@/components/app/ui/app.module.css";
import { PixelIcon } from "@/components/app/ui/parts";

// アイコンはドット絵（12×12マス・1マス2px）。色は文字色（currentColor）なので、いまのタブは白で出る
const ART_HOME = [
  ".....##.....",
  "....####....",
  "...##..##...",
  "..##....##..",
  ".##......##.",
  "##........##",
  ".#........#.",
  ".#..####..#.",
  ".#..#..#..#.",
  ".#..#..#..#.",
  ".#..#..#..#.",
  ".####..####.",
];
const ART_CUP = [
  "...#..#.....",
  "..#..#......",
  "...#..#.....",
  "............",
  "#########...",
  "#.......####",
  "#.......#..#",
  "#.......#..#",
  "#.......####",
  "#.......#...",
  ".#.....#....",
  "..#####.....",
];
const ART_CALENDAR = [
  "..#......#..",
  "############",
  "#.#......#.#",
  "############",
  "#..........#",
  "#.##.##.##.#",
  "#.##.##.##.#",
  "#..........#",
  "#.##.##....#",
  "#.##.##....#",
  "#..........#",
  "############",
];

const navItems = [
  { href: "/app", label: "ホーム", icon: <PixelIcon art={ART_HOME} /> },
  { href: "/app/dashboard", label: "My cup", icon: <PixelIcon art={ART_CUP} /> },
  { href: "/app/routine", label: "ルーティン", icon: <PixelIcon art={ART_CALENDAR} /> },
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
