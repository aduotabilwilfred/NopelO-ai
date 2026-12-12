import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;

// One pool per server process. In dev, hot reload re-runs this file, so it is kept on globalThis.
// The connection is created on first use, so `next build` works without a database.
const globalForDb = globalThis as unknown as { __nopeloDb?: Db };

export function getDb(): Db {
  if (globalForDb.__nopeloDb) return globalForDb.__nopeloDb;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  // Render's internal URL needs no TLS; its external URL does. Use ?sslmode=require in the URL when needed.
  const db = drizzle(new Pool({ connectionString: url, max: 10 }), { schema });
  globalForDb.__nopeloDb = db;
  return db;
}
