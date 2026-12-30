import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const LIGHT = "rgb(244, 242, 236)";
const DARK = "rgb(20, 21, 19)";

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

const openAllRows = (page: Page) =>
  page.evaluate(() => document.querySelectorAll("details").forEach((row) => (row.open = true)));

test("page shows who this is", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Digvijay Singh, DevOps Engineer");
  await expect(page.locator("h1")).toHaveText(["Digvijay Singh"]);
  await expect(
    page.getByText("I used to build backend services. Now I run the platforms they run on."),
  ).toBeVisible();
  await expect(page.locator('a[href="mailto:digvijay@dnitros.dev"]')).toBeVisible();
});

test("theme follows the system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await background(page)).toBe(LIGHT);

  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  expect(await background(page)).toBe(DARK);
});

test("toggle overrides the system and survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();

  expect(await background(page)).toBe(DARK);
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();

  await page.reload();
  expect(await background(page)).toBe(DARK);
});

test("a saved theme applies before the body exists", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("theme", "dark"));
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      observer.disconnect();
      Object.assign(window, { themeAtBody: document.documentElement.dataset.theme });
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();

  expect(await page.evaluate(() => Reflect.get(window, "themeAtBody"))).toBe("dark");
});

test("toggle works when storage is blocked", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("storage is blocked");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();

  expect(await background(page)).toBe(DARK);
  expect(errors).toEqual([]);
});

test("an unknown saved theme is ignored", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("theme", "purple"));
  await page.reload();

  expect(await background(page)).toBe(LIGHT);
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
});

test("label follows a system change", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  await page.emulateMedia({ colorScheme: "dark" });

  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
  expect(await background(page)).toBe(DARK);
});

test("not found page", async ({ page }) => {
  const response = await page.goto("/nope");

  expect(response?.status()).toBe(404);
  await expect(page.locator('main a[href="/"]')).toBeVisible();
});

test("no blocked or third-party requests", async ({ page }) => {
  const blocked: string[] = [];
  const hosts = new Set<string>();
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) blocked.push(message.text());
  });
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Switch to/ }).click();

  expect(blocked).toEqual([]);
  expect([...hosts]).toEqual(["localhost:4321"]);
});

for (const width of [1280, 375]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`no accessibility violations at ${width}px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await openAllRows(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(violations).toEqual([]);
    });
  }
}

test("never scrolls sideways", async ({ page }) => {
  await page.goto("/");
  await openAllRows(page);
  for (const width of [1280, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test("skip link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("focus is visible in both themes", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const count = await page.locator("a:visible, button:visible, summary:visible").count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await page.keyboard.press("Tab");
      const outline = await page.evaluate(() => {
        const element = document.activeElement!;
        const { outlineStyle, outlineWidth } = getComputedStyle(element);
        return { tag: element.tagName, style: outlineStyle, width: parseFloat(outlineWidth) };
      });
      expect(outline.tag).not.toBe("BODY");
      expect(outline.style).not.toBe("none");
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  }
});
