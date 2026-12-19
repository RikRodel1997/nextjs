# Prisma and SQLite in this monorepo

Research for the ticket "Prisma and SQLite in this monorepo" (map: "Job application tracker"). Checked on 2026-12-19 against the npm registry, the Prisma docs and GitHub releases, the Next.js docs and the Yarn docs. Claims marked **(probe)** were also confirmed by a throwaway install on this machine (Windows 10, Node 24.21.0, Yarn 4.18.1 with `nodeLinker: node-modules`, Next.js 16.5.3 resolved from `^16.4.6`, TypeScript ~6.0). The probe was deleted afterwards.

## TL;DR

- **Use Prisma ORM 7 (7.10.1), not Prisma 8.** `prisma@latest` on npm is now `8.0.0-rc.45`, a release candidate of a ground-up rewrite with a different CLI. Pin `prisma` and `@prisma/client` to `^7`.
- **SQLite driver adapter:** `@prisma/adapter-better-sqlite3@^7` (class `PrismaBetterSqlite3`), which brings `better-sqlite3@^12.6.0` (a native module). Generator `provider = "prisma-client"` with an explicit `output`.
- **Yarn 4.18 does not run dependency build scripts by default.** Without `dependenciesMeta: { "better-sqlite3": { "built": true } }` in the root `package.json`, every query fails with `Could not locate the bindings file`. **(probe)**
- **Put the schema, migrations, generated client and `dev.db` inside the tracker app**, not in a shared `packages/db`. Only one app uses the database, and a relative `file:` URL resolves against the process's working directory, so a shared package makes the CLI and Next.js open different files. **(probe)**
- **Use the `globalThis` singleton in dev**, and restart `next dev` after `prisma generate`. The cached client keeps the old schema. **(probe)**
- **Use `prisma migrate dev`** so the history is in git. Keep `db push` for throwaway databases (for example Playwright).

## 1. Current Prisma major and the SQLite adapter

### Prisma 8 is a release candidate, and `latest` points at it

| Package | `latest` on 2026-12-19 | Notes |
| --- | --- | --- |
| `prisma` (CLI) | `8.0.0-rc.45` | `prev` tag = `7.10.1` |
| `@prisma/client` | `7.10.1` | Prisma 7 only. Prisma 8 doesn't use it |
| `@prisma/adapter-better-sqlite3` | `7.10.1` | depends on `better-sqlite3@^12.6.0` |
| `@prisma/adapter-libsql` | `7.10.1` | |
| `@prisma/orm-sqlite` (Prisma 8) | `8.0.0-rc.29` | |

Source: `npm view <pkg> dist-tags`.

- Prisma's own release-status page says: "Prisma ORM 8 is a **release candidate** … No compatibility between release candidates is promised", and "npm still installs a release candidate under `latest`" ([Release status](https://www.prisma.io/docs/orm/release-status)).
- The same page warns that `npm install prisma` now gives the Prisma 8 CLI, "which does not read `schema.prisma` and has no `generate`, `migrate dev`, or `db push` commands". To stay on 7, lock `"prisma": "^7"` and `"@prisma/client": "^7"`.
- In Prisma 8, SQLite will be **Early Access** at release 8.0 ("may have known bugs. Any release may break it"). It uses `@prisma/orm-sqlite` and Node's built-in `node:sqlite`, with no generated `PrismaClient` and a new contract and command set (`prisma contract emit`, `prisma db update`, `prisma migration plan`). Sources: [Supported databases](https://www.prisma.io/docs/orm/supported-databases), [Versioning and support](https://www.prisma.io/docs/versioning-and-support), [Coming from Prisma ORM 7](https://www.prisma.io/docs/orm/coming-from-prisma-orm-7).
- Prisma 7 gets bug and security fixes for 18 months after 8.0 ships ([Release status](https://www.prisma.io/docs/orm/release-status)). Its docs live under `/docs/orm/v7`, `/docs/v7/...` and `/docs/guides/v7/...`. The unversioned docs pages now describe Prisma 8.
- 7.10.0 (2026-08-25) added `@prisma/prisma7` and a `prisma7.config.ts` file name so 7 and 8 can sit side by side. A plain `prisma.config.ts` still works with the Prisma 7 CLI ([7.10.0 release](https://github.com/prisma/orm/releases/tag/7.10.0); [v7 SQLite quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/sqlite)).
- **Trap (probe):** after `migrate dev`, the 7.10.1 CLI prints a banner saying "Update available 7.10.1 -> 8.0.0-rc.45 … `npm i --save-dev prisma@latest`". Ignore it. `yarn upgrade-interactive --latest` and `ncu -u` (this repo's `update` and `upgrade` scripts) would also try to move `prisma` to 8. Exclude `prisma` from those scripts or pin it.

**Recommendation:** Prisma 7.10.x. It is stable, SQLite is a mature connector there, and all the Next.js, Turborepo and migration docs below apply to it. Moving to 8 later is its own decision.

### Packages (Prisma 7 + SQLite)

From the [v7 SQLite quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/sqlite):

```bash
yarn add prisma@prev @types/better-sqlite3 --dev   # in this repo, write prisma@^7 rather than @prev
yarn add @prisma/client@7 @prisma/adapter-better-sqlite3 dotenv
```

`@prisma/client@7.10.1` has peer dependencies `prisma: *` and `typescript: >=5.4.0`, so TypeScript ~6.0 is fine. The quickstart's own `tsconfig` sets `"ignoreDeprecations": "6.0"`. Supported Node versions for `prisma@7.10.1` are `^20.19 || ^22.12 || >=24.0`.

### Schema, generator and config

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "sqlite"
}
```

```ts
// prisma.config.ts (or prisma7.config.ts)
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
```

- In Prisma 7 the connection URL lives in the config file, not in `schema.prisma` ([Connection URLs](https://www.prisma.io/docs/orm/v7/reference/connection-urls)). The CLI loads `.env` only because of `import "dotenv/config"`.
- `prisma-client` is the ESM-first generator. `output` is required in practice, and you import from `<output>/client` ([v7 quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/sqlite)). 7.10.0 fixed `moduleFormat` inference to follow the nearest `package.json` `type` ([7.10.0 release](https://github.com/prisma/orm/releases/tag/7.10.0)).
- Prisma 7 has no Rust query engine. `prisma version` reports "Query Compiler: enabled", and queries go through the JS driver adapter **(probe)**.

```ts
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
```

- `PrismaBetterSqlite3` takes a second options argument, for example `{ timestampFormat: "unixepoch-ms" }`. The default, ISO 8601, is what you want for a new project ([v7 SQLite](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite)).
- SQLite does not enforce enum values at the database level ([v7 SQLite](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite)). This matters if Channel or Stage become Prisma `enum`s.
- `@prisma/adapter-libsql` (`PrismaLibSql`) is the documented alternative, aimed at Bun and Turso. It brings no benefit for a local Node app.

## 2. Using the client from Next.js server code

### Singleton for dev hot reload

Prisma's Next.js guide and troubleshooting page both cache the client on `globalThis` outside production, "to resolve issues with hot reloading" ([v7 Next.js guide](https://www.prisma.io/docs/guides/v7/frameworks/nextjs); [v7 Next.js troubleshooting](https://www.prisma.io/docs/orm/v7/more/troubleshooting/nextjs)). A version that works with SQLite **(probe)**:

```ts
// lib/prisma.ts
import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  return new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "" }),
  });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- **The cached client survives `prisma generate` (probe).** I added a column with `migrate dev` and `generate` while `next dev` was running, then edited a route to write the column. The route failed with `PrismaClientValidationError: Unknown argument 'salary'`, because the old client was still on `globalThis`. Restart `next dev` after every `prisma generate`.
- `import "server-only"` makes a Client Component that imports the client fail the build. It is optional but cheap.

### Server components, server actions, route handlers

All three work with the client imported directly. I checked each in the probe: an `async` page, an inline `"use server"` action with `revalidatePath`, and a `GET` route handler, under both `next dev` and `next build` + `next start`.

- **Static prerendering trap (probe).** A page that only awaits Prisma is treated as static, so `next build` runs the query at build time. In the probe it failed with `P2021 TableDoesNotExist` against an empty database. Call `await connection()` (from `next/server`) or another dynamic API before querying. The page then shows as `ƒ (Dynamic)` ([Next.js `connection`](https://nextjs.org/docs/app/api-reference/functions/connection)).
- **No `serverExternalPackages` entry needed.** `@prisma/client`, `prisma`, `better-sqlite3`, `sqlite3`, `libsql` and `@libsql/client` are on Next.js's built-in list of packages left out of the server bundle ([serverExternalPackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages), updated 2026-11-21). With an empty `next.config.ts`, the probe built and ran under Turbopack.
- Next.js loads the app's `.env` on its own. The Prisma CLI needs `dotenv` in the config, as above.

## 3. Where the schema and generated client go, and Turbo

### Recommendation: keep everything in the tracker app

```
apps/<tracker>/
  prisma/schema.prisma
  prisma/migrations/          # committed
  prisma.config.ts
  generated/prisma/           # gitignored, Biome-ignored
  lib/prisma.ts
  .env                        # DATABASE_URL="file:./dev.db" (gitignored)
  dev.db                      # gitignored
```

The Prisma CLI and `next dev`/`next start` both run with the app folder as the working directory (Turbo and `yarn workspace` run scripts in the package folder). So `file:./dev.db` points at the same file for both **(probe)**.

### Why not a shared `packages/db` (yet)

Prisma's [Turborepo guide](https://www.prisma.io/docs/guides/v7/deployment/turborepo) puts Prisma in a `@repo/db` package. That package holds the schema, `generated/`, and `src/client.ts` with the singleton, and is exported as a Just-in-Time `"exports": { ".": "./src/index.ts" }`. Its example uses Postgres, where the URL is absolute. With SQLite:

- **Relative URLs split the database (probe).** With `packages/db/.env` set to `file:./dev.db` and the same line copied into the app's `.env` (as the guide says to do), migrations went to `packages/db/dev.db`. Next.js created a new empty `apps/web/dev.db` and failed with `P2021`.
- **`import.meta.url` doesn't work either (probe).** Resolving the path in the package with `new URL("../dev.db", import.meta.url)` failed under Turbopack's build (`ERR_INVALID_ARG_TYPE`).
- The fixes would be an absolute path in `DATABASE_URL`, or two `.env` files with different relative paths. Neither is worth it for one consumer. Revisit if a second app needs the data.

### `prisma generate` and Turbo tasks

- Prisma 7's `migrate dev` "no longer runs `prisma generate` automatically, so run generate explicitly". The guide also says to gitignore `generated/` as a build artifact ([Turborepo guide](https://www.prisma.io/docs/guides/v7/deployment/turborepo)). `db push` doesn't run generators either ([Prototyping your schema](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/prototyping-your-schema)).
- The guide's Turbo setup: `db:generate`, `db:migrate` and `db:deploy` tasks with `"cache": false`, plus `"dependsOn": ["^db:generate"]` on `dev` and `build`. The `^` form fits a separate package. With the schema in the app itself, use the same-package form: `"dependsOn": ["db:generate"]`. Another option is an app script such as `"build": "prisma generate && next build"`. Prisma documents prepending `generate` to `build` as one of its options ([v7 Next.js troubleshooting](https://www.prisma.io/docs/orm/v7/more/troubleshooting/nextjs)).
- `check:types` (`tsc --noEmit`) also needs the generated client, so give it the same `dependsOn`.
- The guide adds `DATABASE_URL` to `globalEnv`. That matters for caching `build`, but this app uses SQLite at run time only, so it is optional.
- Add `generated/` to Biome's ignores (`biome.json` currently includes `apps/**`). This repo's own convention; not from Prisma docs.

## 4. Local migration workflow: `migrate dev` vs `db push`

Source: [Prototyping your schema](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/prototyping-your-schema).

| | `prisma migrate dev --name x` | `prisma db push` |
| --- | --- | --- |
| Migration files | writes `prisma/migrations/<ts>_x/migration.sql` | none: "does not interact with or rely on migrations" |
| Runs `generate` | no (Prisma 7) | no |
| Data loss | on drift, prompts a reset ("total data loss") | refuses without `--accept-data-loss` |
| Seeding | v7 `migrate dev`/`migrate reset` no longer run the seed. Run `prisma db seed` (configured as `migrations.seed` in the config) | same |

**Recommendation:**

- Use `migrate dev` + `generate` for the tracker's real `dev.db`. The data is the user's real job applications, so a reviewable history is the safe path. A typical loop is `yarn prisma migrate dev --name <change> && yarn prisma generate`, then restart `next dev`.
- Use `db push --accept-data-loss` (or `migrate reset --force`) only for disposable databases, such as a Playwright test database set with its own `DATABASE_URL`.
- Running `migrate dev` and `generate` while `next dev` had the database open worked on Windows, with no locking error **(probe)**.
- The Prisma 7 CLI downloads its native `schema-engine-windows.exe` lazily. It ran even though Yarn had skipped `@prisma/engines`'s postinstall **(probe)**.

## 5. Windows and native-module pitfalls

1. **Yarn 4.18 skips build scripts by default.** In Yarn's docs, `enableScripts` defaults to `false` ("Yarn will not execute the build scripts (such as `postinstall`)"). The documented per-package override is `dependenciesMeta[<pkg>].built` in the **root** manifest ([yarnrc](https://yarnpkg.com/configuration/yarnrc)). In this repo `yarn config get enableScripts` returns `false`. Install prints `YN0004: better-sqlite3 … lists build scripts, but all build scripts have been disabled`, and queries then throw `Could not locate the bindings file` **(probe)**. Fix in the root `package.json`:
   ```json
   "dependenciesMeta": { "better-sqlite3": { "built": true } }
   ```
   `prisma` and `@prisma/engines` can stay unbuilt **(probe)**.
2. **Prebuilt binaries exist.** `better-sqlite3`'s install script is `prebuild-install || node-gyp rebuild --release`. Release 12.11.1 ships `node-v137-win32-x64` (Node 24) and other Node ABIs, so no compiler is needed on Node 24. With the build allowed, the probe installed in under a second. If the Node major changes to one without a prebuild, `node-gyp` needs the Visual Studio Build Tools and Python ("Tools for Native Modules" in the Node installer). The project path must also have no spaces or special characters ([better-sqlite3 troubleshooting](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/troubleshooting.md)). The current path `C:\programming\nextjs` is fine.
3. **A missing binary isn't rebuilt by `yarn install`.** Once Yarn has recorded the package as built, deleting `build/` and running `yarn install` does nothing. Use `yarn rebuild better-sqlite3`, which is also what to do after switching Node majors **(probe)**.
4. **`better-sqlite3` 13 is out (13.2.0), but the adapter wants `^12.6.0`.** Don't add `better-sqlite3@latest` as a direct dependency. Let the adapter bring 12.x, and keep `@types/better-sqlite3` as a dev dependency per the quickstart.
5. **Node version.** The local Node is 24.21.0, which suits both `prisma@7` (`>=24.0`) and `better-sqlite3@12` (`>=22`).

## Sources

- npm registry: `npm view prisma dist-tags`, `@prisma/client`, `@prisma/adapter-better-sqlite3@7.10.1 dependencies`, `better-sqlite3 engines/scripts`, `@prisma/orm-sqlite dist-tags` (2026-12-19)
- Prisma ORM releases: [7.10.0](https://github.com/prisma/orm/releases/tag/7.10.0), [7.10.1](https://github.com/prisma/orm/releases/tag/7.10.1), [v8.0.0-rc.29](https://github.com/prisma/orm/releases/tag/v8.0.0-rc.29)
- Prisma docs: [Release status](https://www.prisma.io/docs/orm/release-status), [Supported databases (8)](https://www.prisma.io/docs/orm/supported-databases), [Coming from Prisma ORM 7](https://www.prisma.io/docs/orm/coming-from-prisma-orm-7), [Versioning and support](https://www.prisma.io/docs/versioning-and-support), [v7 SQLite quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/sqlite), [v7 SQLite](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite), [v7 Connection URLs](https://www.prisma.io/docs/orm/v7/reference/connection-urls), [v7 Next.js guide](https://www.prisma.io/docs/guides/v7/frameworks/nextjs), [v7 Next.js troubleshooting](https://www.prisma.io/docs/orm/v7/more/troubleshooting/nextjs), [v7 Turborepo guide](https://www.prisma.io/docs/guides/v7/deployment/turborepo), [v7 Prototyping your schema](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/prototyping-your-schema)
- Next.js docs: [serverExternalPackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages), [connection](https://nextjs.org/docs/app/api-reference/functions/connection)
- Yarn docs: [yarnrc settings (`enableScripts`, `dependenciesMeta`)](https://yarnpkg.com/configuration/yarnrc)
- better-sqlite3: [README](https://github.com/WiseLibs/better-sqlite3), [troubleshooting](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/troubleshooting.md), [v12.11.1 release assets](https://github.com/WiseLibs/better-sqlite3/releases/tag/v12.11.1)
