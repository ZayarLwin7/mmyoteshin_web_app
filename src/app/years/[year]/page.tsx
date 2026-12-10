import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogueView } from "@/components/site/catalogue-view";
import { CatalogueSkeleton } from "@/components/site/movie-card";
import {
  listGenresWithCounts,
  listPublishedMovies,
  listYearsWithCounts,
} from "@/db/queries/public";
import { catalogueQuerySchema, type CatalogueQuery } from "@/lib/validation/schemas";

export const revalidate = 300;

const MIN_YEAR = 1888;
const MAX_YEAR = 2200;

async function parseYear(params: Promise<{ year: string }>) {
  const { year } = await params;
  const parsed = Number.parseInt(year, 10);
  if (!Number.isInteger(parsed) || parsed < MIN_YEAR || parsed > MAX_YEAR) return null;
  return parsed;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const year = await parseYear(params);
  if (year === null) return { title: "Year not found" };

  return {
    title: `Films from ${year}`,
    description: `Films released in ${year}, with original editorial reviews and authorized distribution links.`,
    alternates: { canonical: `/years/${year}` },
  };
}

/**
 * Validation first, streaming second — same shape as `/genres/[slug]`.
 * The year parse is pure (no I/O), so an invalid year throws `notFound()`
 * before any shell streams and the 404 status is preserved; a valid year
 * streams the skeleton immediately and fills in the listing behind the
 * boundary. Previously there was no boundary at all, so clicking a year
 * tile showed nothing until every query had finished.
 */
export default async function YearPage({
  params,
  searchParams,
}: {
  params: Promise<{ year: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [year, rawFilters] = await Promise.all([parseYear(params), searchParams]);
  if (year === null) notFound();

  const filters = catalogueQuerySchema.parse(rawFilters);

  return (
    <Suspense fallback={<CatalogueSkeleton />}>
      <YearResults year={year} filters={filters} />
    </Suspense>
  );
}

async function YearResults({ year, filters }: { year: number; filters: CatalogueQuery }) {
  const [result, genres, years] = await Promise.all([
    listPublishedMovies({
      page: filters.page,
      q: filters.q ?? null,
      genreSlug: filters.genre ?? null,
      year,
      sort: filters.sort,
      // Films only — this is the films view of the year.
      contentKind: "movie",
    }),
    listGenresWithCounts("movie"),
    listYearsWithCounts("movie"),
  ]);

  return (
    <CatalogueView
      eyebrow="Release year"
      heading={`Films from ${year}`}
      result={result}
      filters={filters}
      genres={genres}
      years={years.map((entry) => entry.year)}
      basePath={`/years/${year}`}
      lockedFilterKeys={["year"]}
      emptyTitle={`Nothing from ${year} yet`}
      emptyDescription="No films from this year have been published."
    />
  );
}
