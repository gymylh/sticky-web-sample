// tests/e2e/core-directories.spec.ts
import { test, expect } from "@playwright/test";

test("malls directory lists malls and links to a mall page", async ({
  page,
}) => {
  await page.goto("/malls");

  await expect(
    page.getByRole("heading", { name: "Malls Directory" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Glorietta/ })).toBeVisible();

  await page.getByRole("link", { name: /Glorietta/ }).click();
  await expect(page).toHaveURL(/\/malls\/glorietta$/);
  await expect(
    page.getByRole("heading", { name: "Glorietta", exact: true })
  ).toBeVisible();
});

test("stores directory filters by category and updates the URL", async ({
  page,
}) => {
  await page.goto("/stores");

  await expect(
    page.getByRole("heading", { name: "Stores Directory" })
  ).toBeVisible();

  await page.getByLabel("Filter by category").selectOption("Dining");
  await expect(page).toHaveURL(/category=Dining/);
});
