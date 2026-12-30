import { expect, test } from "@playwright/test";

test("page shows who this is", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Digvijay Singh, DevOps Engineer");
  await expect(page.locator("h1")).toHaveText(["Digvijay Singh"]);
  await expect(
    page.getByText("I used to build backend services. Now I run the platforms they run on."),
  ).toBeVisible();
  await expect(page.locator('a[href="mailto:digvijay@dnitros.dev"]')).toBeVisible();
});
