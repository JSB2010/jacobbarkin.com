import { DatabaseSync } from "node:sqlite";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Both the export and the SQLite files can contain private contact submissions.
process.umask(0o077);
const dbName = process.env.D1_DATABASE_NAME || "jacobbarkin-db";
const exportPath =
  process.env.D1_EXPORT_PATH ||
  path.join(process.cwd(), ".wrangler", "remote-d1.sql");
const dbPath =
  process.env.LOCAL_D1_PATH ||
  path.join(process.cwd(), ".wrangler", "local-d1.sqlite");
const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
if (path.resolve(exportPath) === path.resolve(dbPath)) {
  throw new Error("D1_EXPORT_PATH and LOCAL_D1_PATH must be different files.");
}
fs.mkdirSync(path.dirname(exportPath), { recursive: true });
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const previousExport = fs.lstatSync(exportPath, { throwIfNoEntry: false });
if (previousExport && (!previousExport.isFile() || previousExport.nlink !== 1)) {
  throw new Error("D1_EXPORT_PATH must be a regular file without links.");
}

// Only read from private staging directories. Never open the configured output
// for writing or import from it. Both destinations may be on different volumes.
const stagingDir = fs.mkdtempSync(path.join(path.dirname(dbPath), ".d1-import-"));
const stagedPath = path.join(stagingDir, "local.sqlite");
let exportDir;
try {
  exportDir = fs.mkdtempSync(path.join(path.dirname(exportPath), ".d1-export-"));
  const stagedExport = path.join(exportDir, "snapshot.sql");
  const result = spawnSync(
    "bunx",
    ["wrangler", "d1", "export", dbName, "--remote", "--output", stagedExport, "--no-schema"],
    { stdio: "inherit" }
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("D1 export failed. The local snapshot was not changed.");

  const db = new DatabaseSync(stagedPath);
  try {
    db.exec(fs.readFileSync(schemaPath, "utf8"));
    db.exec(fs.readFileSync(stagedExport, "utf8"));
    if (db.isTransaction) throw new Error("Incomplete SQL transaction in D1 export.");
  } finally {
    db.close();
  }

  const hasJournal = () => ["-wal", "-shm", "-journal"].some((suffix) => fs.existsSync(dbPath + suffix));
  if (hasJournal()) {
    // Let SQLite recover a journal left by an interrupted development server.
    if (fs.existsSync(dbPath)) {
      const previous = new DatabaseSync(dbPath);
      try {
        previous.prepare("SELECT count(*) FROM sqlite_schema").get();
      } finally {
        previous.close();
      }
    }
    if (hasJournal()) throw new Error("Close local database connections before refreshing D1.");
  }
  fs.renameSync(stagedExport, exportPath);
  fs.renameSync(stagedPath, dbPath);
} finally {
  fs.rmSync(stagingDir, { recursive: true, force: true });
  if (exportDir) fs.rmSync(exportDir, { recursive: true, force: true });
}

console.log(`Local D1 snapshot created at ${dbPath}`);
