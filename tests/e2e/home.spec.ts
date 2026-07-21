import { test, expect } from "@playwright/test";

test("home page loads with header and nav", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("site-header")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Find Your Mall, Plan Your Visit" })
  ).toBeVisible();

  await page.getByRole("link", { name: "Stores" }).first().click();
  await expect(page).toHaveURL(/\/stores$/);
  await expect(
    page.getByRole("heading", { name: "Stores Directory" })
  ).toBeVisible();
});
