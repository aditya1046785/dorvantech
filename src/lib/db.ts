import "server-only";
import { PrismaClient } from "@prisma/client";
import { runtimeDatabaseUrl } from "./database-config";

const datasourceUrl = runtimeDatabaseUrl(process.env.DATABASE_URL_POOLED);
const connectionKey = `${datasourceUrl ?? "default"}|transactions-v1`;
const globalDb = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaConnectionKey?: string;
};
const cached =
  globalDb.prismaConnectionKey === connectionKey ? globalDb.prisma : undefined;

// Hot reload preserves globalThis. Retire a client using old connection settings
// rather than silently retaining the old pool after an environment/code change.
if (globalDb.prisma && !cached) {
  void globalDb.prisma.$disconnect().catch(() => {});
}
export const db =
  cached ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    // A cold hosted connection plus several atomic writes can exceed Prisma's
    // five-second default. Keep a bounded budget instead of aborting valid saves.
    transactionOptions: { maxWait: 10000, timeout: 20000 },
  });
// Production route bundles can evaluate this module independently. Share one
// bounded pool per process instead of opening fresh pools for each route.
globalDb.prisma = db;
globalDb.prismaConnectionKey = connectionKey;
