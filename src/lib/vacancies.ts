import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { isDatabaseUnavailable } from "./database-errors";
import { publishedVacancies } from "./vacancy-public";

// With no database configured, use bundled-site mode. Dynamic callers may also
// tolerate outages or missing migrations; ISR callers must preserve failures.
export const publicVacancies = cache(async (requireAvailable = false) => {
  if (!process.env.DATABASE_URL_POOLED) return null;
  try {
    const rows = await db.vacancy.findMany({
      where: { status: { in: ["PUBLISHED", "CLOSED"] } },
      select: {
        slug: true,
        status: true,
        published: true,
        publishedRevision: true,
      },
    });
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
