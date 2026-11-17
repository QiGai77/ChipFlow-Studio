"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { ChipLogo } from "./ChipLogo";
import { CommandPalette } from "./CommandPalette";
import { MAIN_NAV } from "./nav";
import { usePaletteStore } from "@/stores/paletteStore";
import s from "./AppHeader.module.css";

type Props = {
  /** float: transparent header over the hero (home). bar: glass bar (every other page). */
  variant?: "float" | "bar";
  /** How the nav behaves on narrow screens. wrap: tabs drop to a scrollable second row.
   *  scroll: tabs stay inline and scroll, brand text hides. drawer: tabs hide, `leading` (a burger) shows. */
  mobile?: "wrap" | "scroll" | "drawer";
  /** Shown only in drawer mode on narrow screens, before the brand (usually a burger button). */
  leading?: React.ReactNode;
  /** Extra element before the search pill (e.g. the Flow mode badge). */
  extra?: React.ReactNode;
  className?: string;
};

/** The one global header: chip logo + name, main nav with route-based active state, ⌘K search, avatar. */
export function AppHeader({ variant = "bar", mobile = "wrap", leading, extra, className }: Props) {
  const pathname = usePathname() ?? "/";
  const openPalette = usePaletteStore((st) => st.setOpen);

  return (
    <>
      <header className={[s.head, s[variant], s[mobile], className].filter(Boolean).join(" ")}>
        {leading ? <span className={s.leading}>{leading}</span> : null}
        <Link href="/" className={s.brand} aria-label="ChipFlow Studio home">
          <ChipLogo />
          <span className={s.brandText}>ChipFlow Studio</span>
        </Link>
        <nav className={s.tabs} aria-label="Main">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={s.tab}
              aria-current={item.match(pathname) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {extra}
        <button type="button" className={s.search} aria-label="Search (⌘K)" onClick={() => openPalette(true)}>
          <Search size={16} aria-hidden="true" />
          <span>Search</span>
          <kbd>⌘K</kbd>
        </button>
        <div className={s.avatar} role="img" aria-label="Account: Qi">
          Q
        </div>
      </header>
      <CommandPalette />
    </>
  );
}
