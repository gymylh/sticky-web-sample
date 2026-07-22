import { test, expect } from "@playwright/test";

test("careers form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Careers" }).click();
  await expect(page).toHaveURL(/\/careers$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText(
    "Thanks, we have your details."
  );
});

test("leasing form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Leasing" }).click();
  await expect(page).toHaveURL(/\/leasing$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByLabel("Brand or company *").fill("Acme Corp");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText("Thanks for your interest.");
});

test("space at one ayala form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Space at One Ayala" }).click();
  await expect(page).toHaveURL(/\/space-at-one-ayala$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByLabel("Company *").fill("Acme Corp");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText("Thanks for your interest.");
});

test("careers form blocks submission when a required field is empty", async ({ page }) => {
  await page.goto("/careers");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByRole("button", { name: "Submit" }).click();

  // Native HTML5 "required" validation blocks submission before the Server
  // Action runs, so the confirmation never appears.
  await expect(page.getByTestId("inquiry-success")).not.toBeVisible();
  await expect(page).toHaveURL(/\/careers$/);
});
