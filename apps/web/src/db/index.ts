import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// One pool per server process. In dev, hot reload re-runs this file, so the pool is kept on globalThis.
const globalForDb = globalThis as unknown as { __nopeloPool?: Pool };

function createPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  // Render's internal URL needs no TLS; its external URL does. Use ?sslmode=require in the URL when needed.
  return new Pool({ connectionString: url, max: 10 });
}

const pool = globalForDb.__nopeloPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.__nopeloPool = pool;

export const db = drizzle(pool, { schema });
