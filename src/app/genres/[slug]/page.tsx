import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogueView } from "@/components/site/catalogue-view";
import { CatalogueSkeleton } from "@/components/site/movie-card";
import {
  getGenreBySlug,
  listGenresWithCounts,
  listPublishedMovies,
  listYearsWithCounts,
} from "@/db/queries/public";
import { catalogueQuerySchema, type CatalogueQuery } from "@/lib/validation/schemas";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const genre = await getGenreBySlug(slug);
  if (!genre) return { title: "Genre not found" };

  return {
    title: `${genre.name} films`,
    description:
      genre.description ?? `Films in the ${genre.name} genre, with original editorial reviews.`,
    alternates: { canonical: `/genres/${genre.slug}` },
  };
}

/**
 * Validation first, streaming second — both the 404 and the instant skeleton.
 *
 * The earlier version had no `<Suspense>` at all: clicks on a genre tile
 * showed *nothing* until every query had finished (the old page for a dead
 * second or more), because a soft navigation has no pending UI without a
 * boundary. But wrapping the whole page in Suspense breaks the 404 — the
 * fallback streams first, HTTP 200 is committed, and `notFound()` arrives
 * too late (verified against `next start`: `/genres/no-such-genre` answered
 * 200 with the not-found body).
 *
 * This shape gets both. The genre lookup and `notFound()` happen in the
 * page component *before* the boundary is returned, so an unknown slug
 * throws before a single byte of shell is streamed and the status stays a
 * true 404. For a known genre, the listing queries move into the child
 * inside `<Suspense>`: the shell and skeleton stream immediately after the
 * one indexed validation lookup, and the grid fills in when data lands.
 * `getGenreBySlug` is `cache()`-memoised, so `generateMetadata` and this
 * page share the single lookup per request.
 */
export default async function GenrePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, rawFilters] = await Promise.all([params, searchParams]);

  const filters = catalogueQuerySchema.parse(rawFilters);
  const genre = await getGenreBySlug(slug);

  if (!genre) notFound();

  return (
    <Suspense fallback={<CatalogueSkeleton />}>
      <GenreResults genre={genre} slug={slug} filters={filters} />
    </Suspense>
  );
}

async function GenreResults({
  genre,
  slug,
  filters,
}: {
  genre: NonNullable<Awaited<ReturnType<typeof getGenreBySlug>>>;
  slug: string;
  filters: CatalogueQuery;
}) {
  const [result, genres, years] = await Promise.all([
    listPublishedMovies({
      page: filters.page,
      q: filters.q ?? null,
      genreSlug: slug,
      year: filters.year ?? null,
      sort: filters.sort,
      // Films only — this is the films view of the genre.
      contentKind: "movie",
    }),
    listGenresWithCounts("movie"),
    listYearsWithCounts("movie"),
  ]);

  return (
    <CatalogueView
      eyebrow="Genre"
      heading={genre.name}
      description={genre.description ?? undefined}
      result={result}
      filters={filters}
      genres={genres}
      years={years.map((entry) => entry.year)}
      basePath={`/genres/${genre.slug}`}
      // The genre is fixed by the route, so it is not offered as an editable filter.
      lockedFilterKeys={["genre"]}
      emptyTitle={`No ${genre.name} films yet`}
      emptyDescription="Nothing has been published in this genre yet."
    />
  );
}
