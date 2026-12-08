import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { isDatabaseUnavailable } from "./database-errors";
import { publishedVacancies } from "./vacancy-public";

// With no database configured, use bundled-site mode. Dynamic callers may also
// tolerate outages or missing migrations; ISR callers must preserve failures.
export const publicVacancies = cache(async (requireAvailable = false) => {
  if (!process.env.DATABASE_URL_POOLED) return null;
  try {
    const rows = await readVacancyRows();
    return publishedVacancies(rows);
  } catch (error) {
    // A cached page must fail regeneration on an outage so ISR preserves its
    // last successful snapshot instead of caching "no opportunities".
    // Dynamic career pages retain their existing graceful fallback.
    if (requireAvailable) throw error;
    if (
      isDatabaseUnavailable(error) ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2021")
    )
      return null;
    throw error;
  }
});

// Cache only published snapshots. Recompute deadline status on every render.
// Application entry and submission deliberately keep using live database reads.
async function readVacancyRows() {
  return db.vacancy.findMany({
    where: { status: { in: ["PUBLISHED", "CLOSED"] } },
    select: {
      slug: true,
      status: true,
      published: true,
      publishedRevision: true,
    },
  });
}
const cachedVacancyRows = unstable_cache(
  readVacancyRows,
  ["public-vacancies-v1"],
  {
    revalidate: 60,
    tags: ["public-vacancies"],
  },
);
export const browseVacancies = cache(async (requireAvailable = false) => {
  if (!process.env.DATABASE_URL_POOLED) return null;
  try {
    return publishedVacancies(await cachedVacancyRows());
  } catch (error) {
    if (requireAvailable) throw error;
    // Never cache an outage as an empty listing.
    if (
      isDatabaseUnavailable(error) ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2021")
    )
      return null;
    throw error;
  }
});
