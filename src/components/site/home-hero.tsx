"use client";

import { Info, Play, Star } from "lucide-react";
import { useEffect, useState } from "react";

import { LinkButton } from "@/components/ui/button";
import { formatRuntime, formatSeriesLength } from "@/lib/utils";
import type { MovieCard as MovieCardData } from "@/db/queries/public";

import { Poster } from "./poster";

/** One featured slide: the card plus the detail-only fields a hero needs. */
export type HomeHeroSlide = {
  movie: MovieCardData;
  backdropUrl: string | null;
  synopsis: string | null;
  country: string | null;
};

/**
 * Home hero — full-bleed cinematic featured carousel.
 *
 * The old hero was a small poster pinned beside a column of text in a
 * bordered band: it read as a catalogue row, not a recommendation. This is
 * the contemporary streaming pattern instead:
 *
 *   · the featured artwork fills the viewport width edge to edge, shaded
 *     with left/bottom gradients that melt into the page canvas
 *   · title, meta, synopsis and actions sit bottom-left over the artwork
 *   · a paper-white primary action and a frosted-glass secondary
 *   · dot indicators bottom-right; slides auto-advance unless the visitor
 *     hovers/focuses the hero or prefers reduced motion
 *
 * Artwork: `backdropUrl` when the record has one, otherwise the poster
 * cropped full-bleed (the demo catalogue is posters only). Only the first
 * slide is `priority` — it is the LCP candidate; later slides lazy-load
 * behind the crossfade.
 */
export function HomeHero({ slides }: { slides: HomeHeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Lazy init: this state only gates the auto-advance timer (never rendered),
  // so reading matchMedia during the first client render is safe and avoids
  // a setState-in-effect cascade. The subscription below keeps it current.
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused || reducedMotion) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      7000,
    );
    return () => window.clearInterval(timer);
  }, [slides.length, paused, reducedMotion]);

  if (slides.length === 0) return null;

  const active = slides[Math.min(index, slides.length - 1)];
  const { movie } = active;
  const isSeries = movie.contentKind === "series";
  const detailHref = isSeries ? `/series/${movie.slug}` : `/movies/${movie.slug}`;
  const runtime = formatRuntime(movie.runtimeMinutes);
  const length = formatSeriesLength(movie.seasonCount, movie.episodeCount);
  const meta = [
    movie.releaseYear ? String(movie.releaseYear) : null,
    isSeries ? "Series" : "Movie",
    runtime ?? length,
    active.country,
    movie.contentRating,
  ].filter(Boolean) as string[];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative isolate -mt-[74px] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* ---- Artwork stack (crossfade) ----------------------------------- */}
      <div className="absolute inset-0 -z-10 bg-[#08080a]" aria-hidden="true">
        {slides.map((slide, slideIndex) => {
          const src = slide.backdropUrl ?? slide.movie.posterUrl;
          return (
            <div
              key={slide.movie.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                slideIndex === index ? "opacity-100" : "opacity-0"
              }`}
            >
              {src ? (
                <Poster
                  src={src}
                  alt=""
                  aspect="aspect-auto h-full w-full"
                  sizes="100vw"
                  priority={slideIndex === 0}
                  wideFit="cover"
                  className="h-full w-full rounded-none"
                />
              ) : (
                <div className="h-full w-full bg-[radial-gradient(70%_90%_at_75%_20%,var(--color-surface-raised),var(--color-canvas))]" />
              )}
            </div>
          );
        })}
        {/* Cinematic shading: dark on the left where the copy sits, melting
            into the canvas at the bottom edge so the section has no seam. */}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--color-canvas)_0%,transparent_34%),linear-gradient(90deg,rgba(5,5,7,0.88)_0%,rgba(5,5,7,0.45)_46%,rgba(5,5,7,0.08)_78%),linear-gradient(180deg,rgba(5,5,7,0.55)_0%,transparent_26%)]" />
      </div>

      {/* ---- Copy ---------------------------------------------------------- */}
      <div className="container-page flex min-h-[560px] flex-col justify-end pt-40 pb-12 sm:min-h-[620px] lg:min-h-[min(84dvh,740px)]">
        <div key={movie.id} className="hero-rise max-w-[660px]">
          <p className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="glass inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[13px] font-bold text-white">
              {movie.rating ? (
                <>
                  <Star className="text-star size-4 fill-current" aria-hidden="true" />
                  {movie.rating}
                  <span className="font-medium text-white/55">
                    / {movie.ratingScale.replace(/\.0$/, "")} editorial
                  </span>
                </>
              ) : (
                "Featured"
              )}
            </span>
            <span className="font-mono text-[11px] tracking-[0.16em] text-white/70 uppercase">
              {isSeries ? "Featured series" : "Featured film"}
            </span>
          </p>

          <h1
            id="hero-title"
            className="text-display font-bold text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.45)]"
          >
            {movie.title}
          </h1>

          {meta.length > 0 ? (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-white/85">
              {meta.map((item, itemIndex) => (
                <span key={`${item}-${itemIndex}`} className="inline-flex items-center gap-3">
                  {itemIndex > 0 ? (
                    <span aria-hidden="true" className="size-1 rounded-full bg-white/40" />
                  ) : null}
                  {item === "Movie" || item === "Series" ? (
                    <span className="rounded-md border border-white/35 bg-black/35 px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase">
                      {item}
                    </span>
                  ) : (
                    item
                  )}
                </span>
              ))}
            </p>
          ) : null}

          {active.synopsis ? (
            <p className="mt-4 line-clamp-2 max-w-xl text-sm leading-relaxed text-white/75 sm:line-clamp-3 sm:text-[15px]">
              {active.synopsis}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <LinkButton href={detailHref} size="lg">
              <Play className="size-[18px] fill-current" strokeWidth={0} aria-hidden="true" />
              Read the review
            </LinkButton>
            <LinkButton href={isSeries ? "/series" : "/movies"} variant="secondary" size="lg">
              <Info className="size-[18px]" aria-hidden="true" />
              Browse the catalogue
            </LinkButton>
          </div>
        </div>

        {/* ---- Dots -------------------------------------------------------- */}
        {slides.length > 1 ? (
          <div
            className="mt-10 flex items-center justify-end gap-1.5"
            role="tablist"
            aria-label="Featured slides"
          >
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.movie.id}
                type="button"
                role="tab"
                aria-selected={slideIndex === index}
                aria-label={`Show featured ${slide.movie.contentKind === "series" ? "series" : "film"} ${slideIndex + 1}: ${slide.movie.title}`}
                onClick={() => setIndex(slideIndex)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  slideIndex === index ? "w-7 bg-white" : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
