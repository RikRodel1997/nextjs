# resume

A bilingual (English/Dutch) resume built with React and Next.js, exported as a static site and printed to PDF from the browser.

## Content

All resume text lives in the translation files, one per language:

- `public/locales/en/translation.json`
- `public/locales/nl/translation.json`

Both follow `translation.schema.json`, so editors that support JSON Schema validate and autocomplete them. To make the resume your own, change the text in these files, or use edit mode (see below). The profile picture is `public/images/picture.jpg`.

## Development

From the repository root, run `yarn install` once, then:

```bash
yarn workspace resume dev
```

The resume is then available at http://localhost:3000.

- **Edit mode:** switch from **View** to **Edit** in the toolbar, then click any text to change it. **Save** (or Ctrl/Cmd+S) writes the changes back to the translation file. Edit mode only exists on the dev server; production builds leave it out.
- **PDF:** click **Print** and choose "Save as PDF" in the browser's print dialog.

## Scripts

Run with `yarn workspace resume <script>`, or from this folder with `yarn <script>`.

| Script             | What it does                                           |
| ------------------ | ------------------------------------------------------ |
| `dev`              | Starts the dev server on port 3000.                    |
| `build`            | Type checks, then builds the static site into `dist/`. |
| `check`            | Lints and checks formatting with Biome.                |
| `check:fix`        | Same as `check`, applying fixes.                       |
| `check:types`      | Type checks with `tsc --noEmit`.                       |
| `test:ui`          | Opens the Playwright UI test runner.                   |
| `test:ui:headless` | Runs the Playwright tests headless.                    |

The Playwright tests start the dev server themselves. Install the browsers once with `yarn workspace resume playwright install`.
