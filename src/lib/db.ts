import { Pool } from "pg";

let pool: Pool | undefined;

export function db() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is missing");
    pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 10000 });
  }
  return pool;
}
