import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const KEEP = 10;
const SNAPSHOT_NAME = /^snapshot-.+\.db$/;

function databaseFile() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set; nothing to snapshot.");
  return path.resolve(process.env.DATABASE_URL.replace(/^file:/, ""));
}

function backupFolder(database: string) {
  if (process.env.BACKUP_DIR) return path.resolve(process.env.BACKUP_DIR);
  const fallback = path.join(path.dirname(database), "backups");
  console.warn(`BACKUP_DIR is not set; snapshots go to ${fallback}`);
  return fallback;
}

function pruneOldSnapshots(folder: string) {
  const snapshots = readdirSync(folder)
    .filter((file) => SNAPSHOT_NAME.test(file))
    .sort();
  for (const file of snapshots.slice(0, -KEEP)) rmSync(path.join(folder, file));
}

export async function takeSnapshot() {
  const database = databaseFile();
  if (!existsSync(database)) {
    console.log(`No database at ${database} yet; nothing to snapshot.`);
    return;
  }
  const folder = backupFolder(database);
  mkdirSync(folder, { recursive: true });
  const target = path.join(folder, `snapshot-${new Date().toISOString().replace(/:/g, "-")}.db`);
  // An interrupted backup must not count as one of the kept snapshots.
  const partial = `${target}.partial`;

  const source = new Database(database, { readonly: true, fileMustExist: true });
  try {
    await source.backup(partial);
  } finally {
    source.close();
  }
  renameSync(partial, target);
  pruneOldSnapshots(folder);
  console.log(`Snapshot written to ${target}`);
}
