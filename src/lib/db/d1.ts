import "server-only";

import type { SQLInputValue, StatementSync } from "node:sqlite";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch?(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

interface CloudflareEnv {
  DB: D1Database;
}

let localDb: D1Database | null = null;
let localDbInitError: Error | null = null;

class LocalPreparedStatement implements D1PreparedStatement {
  private stmt: StatementSync;
  private values: SQLInputValue[];

  constructor(stmt: LocalPreparedStatement["stmt"], values: unknown[] = []) {
    this.stmt = stmt;
    this.values = values as SQLInputValue[];
  }

  bind(...values: unknown[]) {
    return new LocalPreparedStatement(this.stmt, values);
  }

  async first<T = unknown>() {
    const row = this.stmt.get(...this.values);
    return (row ?? null) as T | null;
  }

  async all<T = unknown>() {
    const rows = this.stmt.all(...this.values);
    return { results: (rows ?? []) as T[] };
  }

  async run() {
    return this.runSync();
  }

  runSync() {
    const info = this.stmt.run(...this.values);
    return { meta: { changes: Number(info.changes) } };
  }
}

async function getLocalD1Database(): Promise<D1Database | null> {
  if (localDb || localDbInitError) {
    return localDb;
  }

  try {
    const fs = await import("node:fs");
    const path = await import("node:path");

    // Node-only development path. Keep node:sqlite out of the Worker module graph.
    const sqlite = process.getBuiltinModule("node:sqlite");
    if (!sqlite) throw new Error("Local D1 requires Node.js 24 or newer");

    const dbPath =
      process.env.LOCAL_D1_PATH ||
      path.join(process.cwd(), ".wrangler", "local-d1.sqlite");
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });

    const db = new sqlite.DatabaseSync(dbPath);
    try {
      db.exec("PRAGMA journal_mode = WAL;");
    } catch {
      // Non-fatal: some SQLite builds may not support this pragma.
    }

    const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");
    db.exec(schema);

    localDb = {
      prepare: (query: string) => new LocalPreparedStatement(db.prepare(query)),
      async batch(statements) {
        // D1 batches are atomic. Keep this connection synchronous until commit
        // so another dev request cannot join a partially written batch.
        db.exec("BEGIN");
        try {
          const results = statements.map((statement) => {
            if (!(statement instanceof LocalPreparedStatement)) {
              throw new TypeError("Expected a local SQLite statement");
            }
            return statement.runSync();
          });
          db.exec("COMMIT");
          return results;
        } catch (error) {
          if (db.isTransaction) db.exec("ROLLBACK");
          throw error;
        }
      },
    };

    return localDb;
  } catch (error) {
    localDbInitError = error instanceof Error ? error : new Error("Failed to initialize local D1");
    console.warn("Local D1 fallback unavailable:", localDbInitError.message);
    return null;
  }
}

export async function getD1Database(): Promise<D1Database | null> {
  const isDev = typeof process !== "undefined" && process.env?.NODE_ENV === "development";
  if (isDev && process.env.NEXT_DEV_USE_LOCAL_D1 === "1") {
    return getLocalD1Database();
  }

  try {
    const context = await getCloudflareContext({ async: true });
    const env = (context as unknown as { env: CloudflareEnv }).env;
    if (env?.DB) {
      return env.DB;
    }
  } catch {
    // Context not available (likely local dev without Wrangler).
  }

  if (!isDev) {
    return null;
  }

  return getLocalD1Database();
}
