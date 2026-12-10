import Link from "next/link";

import { formatRuntime } from "@/lib/utils";
import type { MovieCard as MovieCardData } from "@/db/queries/public";

import { MetaRow } from "./meta-row";
import { Poster } from "./poster";
import { RatingBadge } from "./rating-badge";

/**
 * Catalogue card — poster-first, in the contemporary streaming idiom.
 *
 * The artwork carries the card: a 2:3 poster with a soft shadow, a slow
 * zoom on hover, and its two facts as scrims on the image itself (star
 * score bottom-left, certification top-left). Below it, only the title and
 * one quiet meta line — the genre string that used to sit there duplicated
 * the browse-by-genre section and made every caption three lines of noise.
 *
 * With `rank` set (the “best reviewed” rail) a giant outlined numeral sits
 * behind the poster’s bottom-left corner — the Top-10 treatment — so the
 * ordering reads before a single word does.
 *
 * The whole card is one link target: a single tab stop, no nested
 * interactive elements, and an accessible name from the title heading.
 */
export function MovieCard({
  movie,
  priority = false,
  rank,
  sizes = "(min-width: 1280px) 210px, (min-width: 768px) 25vw, 45vw",
}: {
  movie: MovieCardData;
  priority?: boolean;
  /** 1-based position in a ranked rail. Omit for ordinary cards. */
  rank?: number;
  sizes?: string;
}) {
  const runtime = formatRuntime(movie.runtimeMinutes);
  /**
   * Seasons only, for a series — “4 seasons · 156 episodes” does not fit a
   * narrow card, and the episode count belongs on the detail page.
   */
  const length =
    movie.contentKind === "series" && movie.seasonCount && movie.seasonCount > 0
      ? `${movie.seasonCount} season${movie.seasonCount === 1 ? "" : "s"}`
      : null;

  return (
    <article className="group relative">
      <Link
        href={movie.contentKind === "series" ? `/series/${movie.slug}` : `/movies/${movie.slug}`}
        className="rounded-card block transition-transform duration-150 ease-out active:scale-[0.98]"
      >
        <div className={rank ? "flex items-end" : undefined}>
          {rank ? (
            <span
              aria-hidden="true"
              className="rank-number z-0 -mr-3 mb-9 shrink-0 text-[4.25rem] select-none sm:-mr-4 sm:mb-11 sm:text-[6rem]"
            >
              {rank}
            </span>
          ) : null}

          {/* Poster frame — the zoom is clipped by this wrapper. */}
          <div className="rounded-card relative z-10 flex-1 overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition duration-300 group-hover:shadow-[0_22px_44px_rgba(0,0,0,0.65)] group-hover:ring-white/30">
            <Poster
              src={movie.posterUrl}
              alt=""
              sizes={sizes}
              priority={priority}
              fallbackLabel={movie.title}
              className="transition-transform duration-500 ease-out group-hover:scale-[1.07] group-hover:brightness-110"
            />

            {movie.contentRating ? (
              <span className="absolute top-2 left-2 rounded-md border border-white/20 bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-white backdrop-blur-sm">
                {movie.contentRating}
              </span>
            ) : null}

            {movie.contentKind === "series" ? (
              <span className="absolute right-2 bottom-2 rounded-md border border-white/20 bg-black/55 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase backdrop-blur-sm">
                Series
              </span>
            ) : null}

            <RatingBadge
              rating={movie.rating}
              scale={movie.ratingScale}
              className="absolute bottom-2 left-2"
            />
          </div>
        </div>

        <div className="mt-2.5">
          <h3 className="text-ink truncate text-[13px] leading-snug font-semibold transition-colors group-hover:text-white">
            {movie.title}
          </h3>

          <MetaRow
            className="text-ink-subtle mt-1 gap-y-0.5 text-xs [--meta-gap:0.45rem]"
            items={[
              { key: "year", content: movie.releaseYear },
              { key: "length", content: runtime ?? length },
            ]}
          />
        </div>
      </Link>
    </article>
  );
}

/** Loading placeholder that matches the card's real geometry to avoid layout shift. */
export function MovieCardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="skeleton aspect-[2/3] w-full" />
      <div className="skeleton h-4 w-4/5 rounded" />
      <div className="skeleton h-3 w-2/5 rounded" />
    </div>
  );
}

/** Grid of skeletons used by `loading.tsx` files. */
export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-9 lg:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: count }, (_, index) => (
        <MovieCardSkeleton key={index} />
      ))}
    </div>
  );
}

/**
 * Full catalogue loading state — header block plus the grid.
 *
 * Used as the `<Suspense>` fallback on the catalogue routes rather than as a
 * `loading.tsx` file: an ancestor `loading.tsx` would commit HTTP 200 before
 * a leaf `notFound()` runs, turning unknown slugs into soft 404s. A Suspense
 * boundary inside the route's own render keeps the real 404. (See git
 * history / original implementation note for the full reasoning.)
 */
export function CatalogueSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="container-page py-10">
      <div className="mb-8 space-y-3">
        <div className="skeleton h-8 w-64 rounded" />
        <div className="skeleton h-4 w-96 max-w-full rounded" />
      </div>
      <MovieGridSkeleton count={count} />
    </div>
  );
}
