import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("has title", async ({ page }) => {
  await expect(page).toHaveTitle(/Resume/);
});

test("has non-content UI elements", async ({ page }) => {
  await expect(page.getByTestId("language-selector")).toBeVisible();
  await expect(page.getByTestId("print-button")).toBeVisible();
  await expect(page.getByTestId("resume-page")).toBeVisible();
});

test("shows the work location of each position (en)", async ({ page }) => {
  await expect(page.getByText("April 2024 – Current · Utrecht, Netherlands")).toBeVisible();
  await expect(page.getByText("January 2020 – June 2020 · Goes, Netherlands")).toBeVisible();
});

test("shows the work location of each position (nl)", async ({ page }) => {
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Nederlands" }).click();

  await expect(page.getByText("April 2024 – Huidig · Utrecht, Nederland")).toBeVisible();
  await expect(page.getByText("Januari 2020 – Juni 2020 · Goes, Nederland")).toBeVisible();
});
