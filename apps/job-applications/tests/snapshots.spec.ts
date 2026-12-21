import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import Database from "better-sqlite3";

const testBackups = path.resolve("data/test-backups");

function backupNow(env: Record<string, string>) {
  const run = spawnSync("yarn db:backup", {
    env: { ...process.env, ...env },
    encoding: "utf8",
    shell: true,
  });
  expect(run.status, run.stderr).toBe(0);
  return run.stdout + run.stderr;
}

function snapshotsIn(folder: string) {
  return readdirSync(folder).filter((file) => file.endsWith(".db"));
}

function expectConsistentSnapshot(file: string) {
  const snapshot = new Database(file, { readonly: true, fileMustExist: true });
  try {
    expect(snapshot.pragma("integrity_check", { simple: true })).toBe("ok");
    const tables = snapshot
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => (row as { name: string }).name);
    expect(tables).toContain("Application");
  } finally {
    snapshot.close();
  }
}

test("starting the test server snapshots into the throwaway test backups folder", async ({
  page,
}) => {
  await page.goto("/");
  const snapshots = snapshotsIn(testBackups);
  expect(snapshots.length).toBeGreaterThanOrEqual(1);
  for (const file of snapshots) expectConsistentSnapshot(path.join(testBackups, file));
});

test.describe("db:backup", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "CLI only");
  test.setTimeout(180_000);

  test("keeps the last 10 snapshots", async () => {
    const backupDir = test.info().outputPath("backups");
    for (let run = 0; run < 11; run++) {
      backupNow({ DATABASE_URL: "file:./data/test.db", BACKUP_DIR: backupDir });
    }
    const snapshots = snapshotsIn(backupDir);
    expect(snapshots).toHaveLength(10);
    for (const file of snapshots) expectConsistentSnapshot(path.join(backupDir, file));
  });

  test("falls back to a backups folder in the data folder and warns", async () => {
    const dataFolder = test.info().outputPath("data");
    mkdirSync(dataFolder, { recursive: true });
    copyFileSync("data/test.db", path.join(dataFolder, "app.db"));

    const output = backupNow({
      DATABASE_URL: `file:${path.join(dataFolder, "app.db")}`,
      BACKUP_DIR: "",
    });

    expect(output).toMatch(/BACKUP_DIR is not set/);
    const fallback = path.join(dataFolder, "backups");
    expect(snapshotsIn(fallback)).toHaveLength(1);
  });
});
