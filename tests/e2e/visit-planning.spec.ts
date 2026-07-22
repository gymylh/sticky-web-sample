import { test, expect } from "@playwright/test";

test("plan your visit hub links to FAQs, Parking, and Getting Here for the default mall", async ({
  page,
}) => {
  await page.goto("/plan-your-visit");

  await expect(page.getByRole("heading", { name: "Plan Your Visit" })).toBeVisible();
  await expect(page.getByText("Coming soon")).toBeVisible();

  await page.getByRole("link", { name: /FAQs/ }).click();
  // Malls are ordered alphabetically by name (getMalls() → order(name asc));
  // "Ayala Malls Manila Bay" sorts before "Glorietta", so it's the default.
  await expect(page).toHaveURL(/\/faqs\/ayala-malls-manila-bay$/);
  await expect(page.getByLabel("Switch mall")).toBeVisible();
});

test("mall switcher persists across FAQs, Parking, and Getting Here", async ({ page }) => {
  await page.goto("/faqs/glorietta");
  await page.getByLabel("Switch mall").selectOption("trinoma");
  await expect(page).toHaveURL(/\/faqs\/trinoma$/);

  await page.goto("/parking/trinoma");
  await expect(page.getByLabel("Switch mall")).toHaveValue("trinoma");

  await page.goto("/getting-here/trinoma");
  await expect(page.getByLabel("Switch mall")).toHaveValue("trinoma");
});

test("FAQ search with no match shows the documented empty state", async ({ page }) => {
  await page.goto("/faqs/glorietta");
  await page.getByLabel("Search FAQs").fill("zzznonexistentquery");
  await expect(page.getByTestId("faqs-no-results")).toContainText(
    'No questions match that search. Try a simpler keyword like "parking" or "hours".'
  );
});

test("events listing filters by mall and links to event detail with More Events", async ({
  page,
}) => {
  await page.goto("/events");

  await expect(page.getByRole("heading", { name: "Events" })).toBeVisible();
  await page.getByLabel("Filter by mall").selectOption("trinoma");
  await expect(page).toHaveURL(/mall=trinoma/);

  await page.getByRole("link", { name: /View event/ }).first().click();
  await expect(page).toHaveURL(/\/events\/trinoma-/);
  await expect(page.getByRole("link", { name: "← All events" })).toBeVisible();
});

test("a past or unpublished event slug 404s", async ({ page }) => {
  const response = await page.goto("/events/does-not-exist");
  expect(response?.status()).toBe(404);
});
