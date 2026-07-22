// tests/e2e/articles-search.spec.ts
import { test, expect } from "@playwright/test";

test("articles hub lists articles and links to article detail with related guides", async ({
  page,
}) => {
  await page.goto("/articles");

  await expect(page.getByRole("heading", { name: "Articles" })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "A Guide to Dining and Shopping Deals at Ayala Malls",
    })
  ).toBeVisible();

  // Assumes "Where Can I Park at Glorietta?" is not the most-recently-published
  // (featured) article — if seed data changes so it becomes featured, this
  // locator needs updating since the featured article isn't inside an <li>.
  const parkingCard = page
    .getByRole("listitem")
    .filter({ hasText: "Where Can I Park at Glorietta?" });
  await expect(
    parkingCard.getByRole("heading", { name: "Where Can I Park at Glorietta?" })
  ).toBeVisible();
  await parkingCard.getByRole("link", { name: /Read the guide/ }).click();
  await expect(page).toHaveURL(/\/articles\/parking-at-glorietta$/);
  await expect(
    page.getByRole("heading", { name: "Where Can I Park at Glorietta?" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "← All articles" })).toBeVisible();
});

test("searching from the home hero returns grouped results", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Ask a question about Ayala Malls").fill("Glorietta");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page).toHaveURL(/\/search\?q=Glorietta/);
  await expect(page.getByRole("heading", { name: "Malls" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Glorietta", exact: true })
  ).toBeVisible();
});

test("a no-match search shows the documented empty state", async ({ page }) => {
  await page.goto("/search?q=zzzznonexistentquery");

  await expect(page.getByTestId("search-empty-state")).toBeVisible();
});

test("an unpublished or unknown article slug 404s", async ({ page }) => {
  const response = await page.goto("/articles/does-not-exist");
  expect(response?.status()).toBe(404);
});
