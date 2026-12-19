import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function getDatabaseUrl(): string | null {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.NEON_DATABASE_URL,
    process.env.STORAGE_URL,
  ];
  for (const url of candidates) {
    if (url && (url.startsWith("postgres://") || url.startsWith("postgresql://"))) {
      return url;
    }
  }
  // Support custom Vercel Neon integration prefixes (e.g. MYDB_DATABASE_URL)
  for (const [key, value] of Object.entries(process.env)) {
    if (
      (key.endsWith("_DATABASE_URL") || key.endsWith("_POSTGRES_URL")) &&
      value &&
      (value.startsWith("postgres://") || value.startsWith("postgresql://"))
    ) {
      return value;
    }
  }
  return null;
}

export function isPostgresConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;
let cachedSql: NeonQueryFunction<false, false> | null = null;

export function getSqlClient(): NeonQueryFunction<false, false> {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error("No Postgres connection string found in environment.");
  }
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

export function getDb() {
  if (!isPostgresConfigured()) {
    throw new Error("No Postgres connection string found in environment.");
  }
  if (!cachedDb) {
    cachedDb = drizzle(getSqlClient(), { schema });
  }
  return cachedDb;
}
