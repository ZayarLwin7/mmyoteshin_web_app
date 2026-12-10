import type { Metadata } from "next";

import { AdSlot } from "@/components/site/ad-slot";
import { EmptyState } from "@/components/ui/feedback";
import { HomeHero } from "@/components/site/home-hero";
import { LinkButton } from "@/components/ui/button";
import { MovieRail } from "@/components/site/movie-rail";
import {
  listCuratedMovies,
  listFeaturedMovies,
  listGenresWithCounts,
  listHeroArtwork,
  listRecentlyPublished,
  listTopRatedMovies,
} from "@/db/queries/public";
import { publicEnv } from "@/lib/env";
import { absoluteUrl } from "@/lib/utils";
import Link from "next/link";

export const metadata: Metadata = {
  title: `${publicEnv.siteName} — Film discovery and editorial reviews`,
  description: publicEnv.siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${publicEnv.siteName} — Film discovery and editorial reviews`,
    description: publicEnv.siteDescription,
    url: absoluteUrl("/"),
  },
};

/**
 * Home page.
 *
 * Sections are built from real queries; when the catalogue is empty the page
 * shows an honest empty state and the seeded sample data (which is all drafts)
 * is never exposed.
 *
 * `revalidate` gives ISR: the page is rebuilt at most every five minutes, and
 * publishing a film revalidates it immediately via `revalidatePath`.
 */
export const revalidate = 300;

export default async function HomePage() {
  const [featured, latest, latestSeries, curated, topRated, genres] = await Promise.all([
    listFeaturedMovies(5),
    listRecentlyPublished(12),
    listRecentlyPublished(12, "series"),
    listCuratedMovies(12),
    listTopRatedMovies(12),
    listGenresWithCounts(),
  ]);

  /**
   * Hero slides: the featured records when editors have marked any,
   * otherwise the single most recent film/series. Each slide is enriched
   * with the detail-only fields the full-bleed hero needs (backdrop,
   * synopsis, country) via ONE batched query for all candidate slugs —
   * fetching the full detail payload per slide cost twenty round trips.
   */
  const heroCandidates =
    featured.length > 0
      ? featured
      : latest[0]
        ? [latest[0]]
        : latestSeries[0]
          ? [latestSeries[0]]
          : [];
  const heroArtwork = await listHeroArtwork(heroCandidates.map((movie) => movie.slug));
  const artworkBySlug = new Map(heroArtwork.map((artwork) => [artwork.slug, artwork]));
  const heroSlides = heroCandidates.map((movie) => {
    const artwork = artworkBySlug.get(movie.slug);
    return {
      movie,
      backdropUrl: artwork?.backdropUrl ?? null,
      synopsis: artwork?.synopsis ?? null,
      country: artwork?.country ?? null,
    };
  });
  const populatedGenres = genres.filter((genre) => genre.movieCount > 0);

  // Neither section has anything live yet. Series count too: the site may be
  // part-published, and claiming "nothing has been published" while a series
  // rail is visible two paragraphs down would simply be wrong.
  if (heroSlides.length === 0 && latestSeries.length === 0) {
    return (
      <div className="container-page py-24">
        <EmptyState
          title="The catalogue is being prepared"
          description="No films or series have been published yet. Once the editorial team publishes the first reviews they will appear here."
          action={<LinkButton href="/about">Read about our editorial standards</LinkButton>}
        />
      </div>
    );
  }

  return (
    <>
      <HomeHero slides={heroSlides} />

      <div className="container-page">
        <AdSlot format="leaderboard" />
      </div>

      {/*
        "Latest films", not "Latest reviews".

        The rail is fed by `listRecentlyPublished(12)`, which is scoped to
        `content_kind = 'movie'` — it has never contained a series. Calling it
        "Latest reviews" described the *editorial artefact* rather than the
        catalogue, and sitting directly above a rail labelled "Newly published /
        Latest series" it read as one long section about reviews, with series
        apparently filed under it. Both rails now name their own kind.
      */}
      <MovieRail
        id="rail-latest"
        eyebrow="Newly published"
        title="Latest films"
        description="The most recent film reviews added to the catalogue."
        movies={latest}
        viewAllHref="/movies"
      />

      {curated.length > 0 ? (
        <MovieRail
          id="rail-curated"
          eyebrow="Editor's picks"
          title="Chosen by our editors"
          description="Films the editorial team has singled out. Ordering is a human decision, not an algorithm."
          movies={curated}
        />
      ) : null}

      <MovieRail
        id="rail-top-rated"
        eyebrow="Highest rated"
        title="Best reviewed"
        description="Ranked by our editorial score, out of 10. Never an aggregate of user votes or of a third-party service."
        movies={topRated}
        variant="top10"
      />

      {/*
        Only rendered when a series is actually published. An empty rail with a
        "View all" link to an empty section is worse than no rail at all, and
        `listRecentlyPublished(12, "series")` is scoped so this stays quiet
        until the series section has content.
      */}
      {latestSeries.length > 0 ? (
        <MovieRail
          id="rail-latest-series"
          eyebrow="Newly published series"
          title="Latest series"
          description="The most recent series reviews added to the catalogue."
          movies={latestSeries}
          viewAllHref="/series"
        />
      ) : null}

      {populatedGenres.length > 0 ? (
        <section aria-labelledby="browse-genres" className="container-page mt-16">
          <p className="text-eyebrow mb-1.5">Genres</p>
          <h2 id="browse-genres" className="text-heading text-ink mb-5 font-semibold">
            Browse by genre
          </h2>

          <ul className="flex flex-wrap gap-2">
            {populatedGenres.map((genre) => (
              <li key={genre.id}>
                <Link
                  href={`/genres/${genre.slug}`}
                  className="text-ink-muted hover:text-ink inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2.5 text-[13px] font-semibold transition duration-150 ease-out hover:border-white/30 hover:bg-white/12 active:scale-[0.98]"
                >
                  {genre.name}
                  <span className="text-ink-subtle font-mono text-[11px] tabular-nums">
                    {genre.movieCount}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-page mt-16 pb-4">
        <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[linear-gradient(120deg,var(--color-surface-raised),var(--color-surface))] px-6 py-12 text-center sm:px-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(55%_120%_at_50%_0%,color-mix(in_oklab,var(--color-accent)_10%,transparent),transparent_70%)]"
          />
          <div className="relative">
            <p className="text-eyebrow mb-3">How we work</p>
            <h2 className="text-title text-ink font-semibold">
              Every link has a recorded authorization basis
            </h2>
            <p className="text-ink-muted mx-auto mt-4 max-w-2xl text-sm leading-relaxed">
              We only link to distributions we are permitted to link to, and each one is reviewed
              before it appears. If you believe something here is wrong, tell us and we will look at
              it.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              <LinkButton href="/about">Editorial standards</LinkButton>
              <LinkButton href="/copyright" variant="secondary">
                Report a problem
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
