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
