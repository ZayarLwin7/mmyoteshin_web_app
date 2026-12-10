import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { MovieCard as MovieCardData } from "@/db/queries/public";

import { MovieCard } from "./movie-card";
import { RailShell } from "./rail-shell";

/**
 * Horizontal collection rail: heading row over a native scroller
 * (see `rail-shell.tsx` for the arrow-button enhancement).
 *
 * `variant="top10"` renders the ranked treatment — giant outlined numerals
 * behind each poster — used by the “Best reviewed” rail, whose order is a
 * real editorial-score ranking rather than a popularity claim.
 */
export function MovieRail({
  id,
  title,
  eyebrow,
  description,
  movies,
  viewAllHref,
  variant = "default",
}: {
  id: string;
  title: string;
  eyebrow?: string;
  description?: string;
  movies: MovieCardData[];
  viewAllHref?: string;
  variant?: "default" | "top10";
}) {
  if (movies.length === 0) return null;

  return (
    <section aria-labelledby={id} className="mt-12">
      <div className="container-page">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div className="min-w-0">
            {eyebrow ? <p className="text-eyebrow mb-1.5">{eyebrow}</p> : null}
            <h2 id={id} className="text-heading text-ink font-semibold">
              {title}
            </h2>
            {description ? (
              <p className="text-ink-muted mt-1 max-w-xl text-[13px]">{description}</p>
            ) : null}
          </div>

          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="hover:text-ink group/link inline-flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-white/70 transition-colors"
            >
              View all
              <ArrowRight
                className="size-4 transition-transform duration-150 group-hover/link:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      </div>

      <RailShell title={title}>
        {movies.map((movie, index) => (
          <div
            key={movie.id}
            className={
              variant === "top10"
                ? "w-full sm:w-[212px] lg:w-[228px]"
                : "w-full sm:w-[164px] lg:w-[188px] xl:w-[200px]"
            }
          >
            {/*
              No `priority` on rail posters — they sit below the hero, and
              preloading many of them would compete with the LCP image.
              `next/image` lazy-loads by default.
            */}
            <MovieCard
              movie={movie}
              rank={variant === "top10" ? index + 1 : undefined}
              sizes={
                variant === "top10"
                  ? "(min-width: 1024px) 170px, (min-width: 640px) 160px, 90px"
                  : "(min-width: 1024px) 200px, (min-width: 640px) 164px, 90px"
              }
            />
          </div>
        ))}
      </RailShell>
    </section>
  );
}
