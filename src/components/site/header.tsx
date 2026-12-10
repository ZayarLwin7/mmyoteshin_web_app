"use client";

import {
  CalendarDays,
  Clapperboard,
  Info,
  LayoutGrid,
  Menu,
  Play,
  Search,
  Tv,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Site header — a floating glass pill, in the contemporary streaming idiom.
 *
 * The previous design was a full-width bordered bar with text-only links,
 * which is the pre-2020 site-header pattern. This version keeps the exact
 * same behaviour and accessibility contract (desktop nav, mobile disclosure
 * with Escape-to-close and focus return, plain-GET search that works without
 * JavaScript) and changes only the presentation:
 *
 *   · one rounded-full frosted-glass pill, floating over the page
 *   · icon-plus-label tabs, with the active route on a paper-white disc
 *   · search as a quiet glass input that widens on focus
 */

const NAV_LINKS = [
  { href: "/movies", label: "Films", icon: Clapperboard },
  { href: "/series", label: "Series", icon: Tv },
  { href: "/genres", label: "Genres", icon: LayoutGrid },
  { href: "/years", label: "Years", icon: CalendarDays },
  { href: "/about", label: "About", icon: Info },
] as const;

export function SiteHeader({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  /**
   * Which route the menu was opened on, rather than a plain boolean.
   *
   * The menu must close when the visitor navigates. Recording *where* it was
   * opened makes that structural: `menuOpen` is derived from the current
   * pathname, so a navigation closes it during the same render with no effect
   * and no second pass.
   */
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const menuOpen = menuOpenFor === pathname;
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close on Escape, and return focus to the control that opened it.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpenFor(null);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky inset-x-0 top-3 z-40 px-3 sm:px-5">
      <div className="glass mx-auto flex h-[58px] w-full max-w-[1240px] items-center gap-1.5 rounded-full border border-white/15 px-2 shadow-[0_14px_38px_rgba(0,0,0,0.38)]">
        {/* ---- Brand ---------------------------------------------------- */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 rounded-full pr-2 pl-1.5"
          aria-label={`${siteName} — home`}
        >
          <span className="bg-accent text-accent-ink grid size-8 shrink-0 place-items-center rounded-[9px] transition-transform duration-150 group-active:scale-95">
            <Play className="size-4 fill-current" strokeWidth={0} aria-hidden="true" />
          </span>
          <span className="font-display truncate text-[17px] font-bold tracking-[-0.04em] text-white">
            {siteName}
          </span>
        </Link>

        {/* ---- Desktop tabs ---------------------------------------------- */}
        <nav aria-label="Primary" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition duration-150 active:scale-[0.96]",
                      active
                        ? "bg-ink text-ink-inverse"
                        : "text-white/75 hover:bg-white/10 hover:text-white active:bg-white/20",
                    )}
                  >
                    <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {/* ---- Desktop search ------------------------------------------- */}
          <form
            action="/search"
            method="get"
            role="search"
            className="relative hidden transition-all duration-300 focus-within:w-60 md:block lg:w-44"
          >
            <label htmlFor="site-search" className="sr-only">
              Search films
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/45"
              aria-hidden="true"
            />
            <input
              id="site-search"
              name="q"
              type="search"
              placeholder="Search films…"
              autoComplete="off"
              className="text-ink h-10 w-full rounded-full border border-white/12 bg-white/6 pr-4 pl-10 text-sm transition-colors placeholder:text-white/40 focus:border-white/35 focus:bg-white/10 focus-visible:outline-none"
            />
          </form>

          {/* ---- Mobile toggle -------------------------------------------- */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpenFor(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/8 text-white transition duration-150 active:scale-95 lg:hidden"
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* ---- Mobile panel ------------------------------------------------- */}
      <div
        id={menuId}
        hidden={!menuOpen}
        className="glass mx-auto mt-2 w-full max-w-[1240px] rounded-[22px] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.45)] lg:hidden"
      >
        <nav aria-label="Mobile" className="p-2.5">
          <ul className="flex flex-col gap-0.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-[15px] font-semibold transition duration-150 active:scale-[0.99]",
                      active
                        ? "bg-ink text-ink-inverse"
                        : "text-white/80 hover:bg-white/10 hover:text-white active:bg-white/20",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <form action="/search" method="get" role="search" className="relative mt-2.5 lg:hidden">
            <label htmlFor="mobile-search" className="sr-only">
              Search films
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-white/45"
              aria-hidden="true"
            />
            <input
              id="mobile-search"
              name="q"
              type="search"
              placeholder="Search films…"
              autoComplete="off"
              className="text-ink h-12 w-full rounded-full border border-white/12 bg-white/8 pr-4 pl-11 text-base placeholder:text-white/40 focus-visible:outline-none"
            />
          </form>
        </nav>
      </div>
    </header>
  );
}
