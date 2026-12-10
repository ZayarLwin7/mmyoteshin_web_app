"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Progressive-enhancement shell for a horizontal rail: the scroller itself
 * is native (`.rail` — touch, trackpad, keyboard arrows and screen readers
 * all work without JavaScript), and this wrapper only adds the frosted
 * arrow buttons on `sm` and up, where the rail actually scrolls. On phones
 * the rail is a three-column grid, so there is nothing to page through and
 * no arrows are shown.
 *
 * Arrows enable/disable from real scroll position, appear on hover/focus
 * of the rail, and page by 75% of the visible width.
 */
export function RailShell({ title, children }: { title: string; children: ReactNode }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      observer.disconnect();
    };
  }, [updateArrows]);

  function page(direction: 1 | -1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.75, behavior: "smooth" });
  }

  const arrowClasses =
    "absolute top-[36%] z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-[10px] border border-white/20 bg-black/70 text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-md transition duration-150 hover:bg-black/90 active:scale-95 disabled:pointer-events-none disabled:opacity-0 sm:grid sm:opacity-0 sm:group-hover/rail:opacity-100 sm:focus-within:opacity-100";

  return (
    <div className="group/rail relative">
      <button
        type="button"
        aria-label={`Scroll ${title} left`}
        disabled={!canScrollLeft}
        onClick={() => page(-1)}
        className={cn(arrowClasses, "left-2 lg:left-3")}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      <div
        ref={scrollerRef}
        className="rail container-page"
        tabIndex={0}
        role="group"
        aria-label={`${title} — scrollable list`}
      >
        {children}
      </div>

      <button
        type="button"
        aria-label={`Scroll ${title} right`}
        disabled={!canScrollRight}
        onClick={() => page(1)}
        className={cn(arrowClasses, "right-2 lg:right-3")}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
