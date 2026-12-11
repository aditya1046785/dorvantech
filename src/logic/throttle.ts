import "server-only";
import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

/** Atomically increments a DB rate-limit bucket and returns true if within limit. */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs = 3_600_000,
): Promise<boolean> {
  const hash = createHash("sha256").update(key).digest("hex");
  const nextReset = new Date(Date.now() + windowMs);
  const rows = await db.$queryRaw<{ attempts: number }[]>(
    Prisma.sql`INSERT INTO "AuthThrottle" ("id", "attempts", "resetAt")
      VALUES (${hash}, 1, ${nextReset})
      ON CONFLICT ("id") DO UPDATE SET
        "attempts" = CASE WHEN "AuthThrottle"."resetAt" < NOW() THEN 1 ELSE "AuthThrottle"."attempts" + 1 END,
        "resetAt" = CASE WHEN "AuthThrottle"."resetAt" < NOW() THEN ${nextReset} ELSE "AuthThrottle"."resetAt" END
      RETURNING "attempts"`,
  );
  return rows[0].attempts <= limit;
}
