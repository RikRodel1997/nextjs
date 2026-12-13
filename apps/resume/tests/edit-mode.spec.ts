import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";

test.skip(({ isMobile }) => isMobile, "edit mode is desktop-only");

const sheet = (page: Page) => page.getByTestId("resume-page");
const panel = (page: Page) => page.getByTestId("edit-panel");

async function enterEditMode(page: Page) {
  const edit = page.getByRole("button", { name: "Edit" });
  await edit.click();
  await expect(edit).toHaveAttribute("aria-pressed", "true");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(sheet(page)).toBeVisible();
});

test("starts in view mode, where links work and nothing opens the edit panel", async ({ page }) => {
  await expect(page.getByRole("button", { name: "View" })).toHaveAttribute("aria-pressed", "true");

  const popup = page.waitForEvent("popup");
  await sheet(page).getByText("GitHub").click();
  await (await popup).close();
  await expect(panel(page)).toBeHidden();
});

test("edit mode is kept in the URL", async ({ page }) => {
  await enterEditMode(page);
  await expect(page).toHaveURL(/[?&]edit/);

  await page.reload();
  await expect(page.getByRole("button", { name: "Edit" })).toHaveAttribute("aria-pressed", "true");
});

test("clicking text opens it in English and Dutch, and edits show on the page", async ({
  page,
}) => {
  await enterEditMode(page);
  await sheet(page)
    .getByText(/^Energetic software developer/)
    .click();

  await expect(panel(page).getByRole("heading", { name: "summary.summary" })).toBeVisible();
  const [english, dutch] = await panel(page).getByRole("textbox").all();
  await expect(dutch).toHaveValue(/^Gedreven softwareontwikkelaar/);

  await english.fill("Edited summary.");
  await expect(sheet(page).getByText("Edited summary.")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
});

test("each part of a date line opens its own field", async ({ page }) => {
  await enterEditMode(page);
  await sheet(page).getByText("Utrecht, Netherlands").first().click();

  await expect(panel(page).getByRole("heading")).toHaveText([
    "Edit text",
    "experiences.positions.0.location",
  ]);
});

test("a company shared by several positions opens every position's company", async ({ page }) => {
  await enterEditMode(page);
  await sheet(page).getByText("Brink's Solutions Netherlands B.V.", { exact: true }).click();

  await expect(panel(page).locator("h3")).toHaveText([
    "experiences.positions.0.company",
    "experiences.positions.1.company",
  ]);
});

test("links don't navigate in edit mode", async ({ page }) => {
  await enterEditMode(page);
  let popups = 0;
  page.on("popup", () => popups++);

  await sheet(page).getByText("GitHub").click();
  await expect(panel(page).locator("h3")).toHaveText([
    "contact.links.0.label",
    "contact.links.0.url",
  ]);
  expect(popups).toBe(0);
});

test.describe("saving", () => {
  // Each test writes the real file and restores it afterwards, so they must not overlap.
  test.describe.configure({ mode: "serial" });

  const file = path.join(import.meta.dirname, "..", "public", "locales", "nl", "translation.json");
  let original: string | undefined;

  test.beforeEach(async ({ isMobile: _ }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "writes to disk");
    original = await readFile(file, "utf8");
  });

  test.afterEach(async () => {
    if (original !== undefined) await writeFile(file, original, "utf8");
  });

  test("Save writes the edited translation file", async ({ page }) => {
    await enterEditMode(page);
    await sheet(page).getByText("Hobbies", { exact: true }).click();
    await panel(page).getByRole("textbox").nth(1).fill("Hobby's (bewerkt)");

    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved")).toBeVisible();

    const saved = JSON.parse(await readFile(file, "utf8"));
    expect(saved.hobbies.label).toBe("Hobby's (bewerkt)");
    expect(saved.$schema).toBe(JSON.parse(original ?? "{}").$schema);
  });

  test("Ctrl+S saves while text is selected", async ({ page }) => {
    await enterEditMode(page);
    await sheet(page).getByText("Hobbies", { exact: true }).click();
    const dutch = panel(page).getByRole("textbox").nth(1);
    await dutch.fill("Hobby's (sneltoets)");

    await dutch.press("ControlOrMeta+s");
    await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

    const saved = JSON.parse(await readFile(file, "utf8"));
    expect(saved.hobbies.label).toBe("Hobby's (sneltoets)");
  });
});
