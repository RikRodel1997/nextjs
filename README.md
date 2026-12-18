# nextjs

Personal Turborepo repository with Next.js projects.

## Overview

| Path | What it is |
| --- | --- |
| `apps/resume` | Bilingual (English/Dutch) resume built with Next.js 16 as a static export (`dist/`). Print it to PDF from the browser. In development, edit mode (entered from the UI) saves changes straight to the translation files. |
| `packages/ui` | `@repo/ui`: shared shadcn/Base UI components and Tailwind globals. |
| `packages/typescript-config` | Shared `tsconfig` presets. |

Tooling: Yarn 4 workspaces, [Turborepo](https://turborepo.com), [Biome](https://biomejs.dev) for linting and formatting, Fallow for unused code and duplication, [Playwright](https://playwright.dev) for UI tests, and GitHub Actions checks on pull requests (`.github/workflows/pr.yml`).

Domain terms used in the code are defined in [`GLOSSARY.md`](GLOSSARY.md).

## Setup

Requires Node 24 and Yarn 4. Running `corepack enable` gives you the Yarn version pinned in `package.json`.

```bash
yarn install
yarn dev
```

The resume is then available at http://localhost:3000.

To run the UI tests, install the Playwright browsers first:

```bash
yarn workspace resume playwright install
```

## Scripts

Run from the repository root. Turbo runs each task in every workspace that defines it.

| Script | What it does |
| --- | --- |
| `yarn build` | Builds all workspaces (resume: type check, then `next build`). |
| `yarn dev` | Starts the dev servers (resume on port 3000). |
| `yarn lint` | Lints with Biome and applies safe fixes. |
| `yarn format` | Formats with Biome. |
| `yarn check` | Runs `biome check` in every workspace. |
| `yarn check:types` | Type checks every workspace with `tsc --noEmit`. |
| `yarn check:fallow` | Runs Fallow to find unused code, unused dependencies and duplication. |
| `yarn test:unit` | Runs unit tests (no workspace defines any yet). |
| `yarn test:ui` | Opens the Playwright UI test runner. |
| `yarn test:ui:headless` | Runs the Playwright tests headless, as CI does. |
| `yarn update` | Bumps dependency ranges in every `package.json` with npm-check-updates (interactive). |
| `yarn upgrade` | Upgrades dependencies to their latest versions with Yarn's interactive upgrader. |

To run a script in a single workspace, use `yarn workspace <name> <script>`, for example `yarn workspace resume dev`.
