# job-applications

A local-only, single-user job-application tracker built with Next.js, Prisma 7 and SQLite. The vocabulary (Application, Channel, Stage, Stage change) follows the Job applications section of the root `GLOSSARY.md`.

## Setup

From the repository root:

```bash
yarn install
cp apps/job-applications/.env.example apps/job-applications/.env
yarn db:migrate
yarn dev
```

The tracker is then available at http://localhost:3001, next to the resume on http://localhost:3000.

The database is the SQLite file at `DATABASE_URL` (by default `data/dev.db` in this folder, which is gitignored). Restart `next dev` after `yarn db:generate`, because the cached Prisma client keeps the old schema.

## Scripts

Run with `yarn workspace job-applications <script>`, or from this folder with `yarn <script>`.

| Script             | What it does                                                                          |
| ------------------ | ------------------------------------------------------------------------------------- |
| `dev`              | Starts the dev server on port 3001.                                                   |
| `build`            | Builds the app for production.                                                        |
| `db:generate`      | Generates the Prisma client into `generated/` (gitignored).                           |
| `db:backup`        | Takes a snapshot of the database now.                                                 |
| `db:migrate`       | Takes a snapshot, then creates and applies migrations with `prisma migrate dev`.      |
| `test:ui:headless` | Runs the Playwright tests against a throwaway database (`data/test.db`) on port 3002. |

## Snapshots

Every server start, `yarn db:backup` and `yarn db:migrate` write a consistent snapshot of the database to `BACKUP_DIR`, named `snapshot-<UTC timestamp>.db`. The last 10 are kept. If `BACKUP_DIR` is unset or empty, snapshots go to a `backups` folder next to the database file (`data/backups` by default) and a warning is logged. Point `BACKUP_DIR` at a folder outside the repository, such as a synced drive, so a snapshot survives losing this folder.

The Playwright server writes its snapshots to `data/test-backups`, which each test run deletes first, so tests never touch real snapshots.

### Restore a snapshot

1. Stop the app (`Ctrl+C` in the terminal running `yarn dev`).
2. From this folder, copy the snapshot over the database file, for example:

   ```bash
   cp data/backups/snapshot-2026-12-20T07-40-29.622Z.db data/dev.db
   ```

   Use the folder from `BACKUP_DIR` if set, and the file from `DATABASE_URL` if you changed it.
3. Start the app again with `yarn dev`.

Keep `prisma` and `@prisma/client` on `^7`: `latest` on npm is a Prisma 8 release candidate without `generate` or `migrate dev`. Ignore the CLI's upgrade banner.
