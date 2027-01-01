import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { education } from "../src/data/education";
import { jobs } from "../src/data/experience";
import { profile } from "../src/data/profile";
import { projects } from "../src/data/projects";
import { skills } from "../src/data/skills";
import { yearsSince } from "../src/data/years";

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
  await expect(page.locator('a[href="mailto:digvijay@dnitros.dev"]').first()).toBeVisible();
});

test("years round down", () => {
  expect(yearsSince("2018-12-10", new Date("2027-12-09T12:00:00Z"))).toBe(8);
  expect(yearsSince("2018-12-10", new Date("2027-12-10T12:00:00Z"))).toBe(9);
});

test("years update in the browser", async ({ page }) => {
  for (const [now, years] of [
    ["2027-12-09T12:00:00Z", "8 years"],
    ["2027-12-10T12:00:00Z", "9 years"],
  ] as const) {
    await page.clock.setFixedTime(now);
    await page.goto("/");
    await expect(page.getByText(`DevOps engineer with ${years} in software`)).toBeVisible();
    await expect(
      page.getByRole("region", { name: "At a glance" }).getByText(years, { exact: true }),
    ).toBeVisible();
  }
});

test("hero and nameplate", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(
    page.getByText(
      /^DevOps engineer with \d+ years in software, now at Equal Experts\. I work with Kubernetes, Terraform, Helm and CI\/CD on GCP and AWS\.$/,
    ),
  ).toBeVisible();

  const nameplate = page.getByRole("region", { name: "At a glance" });
  await expect(nameplate.locator("dt")).toHaveText([
    "Role",
    "At",
    "Based in",
    "Experience",
    "Clouds",
    "Deploy time",
    "API response times",
    "Data validation time",
  ]);
  await expect(nameplate.locator("dd")).toHaveText([
    "DevOps Engineer",
    "Equal Experts",
    "New Delhi",
    /^\d+ years$/,
    "GCP, AWS",
    "weeks to 3–5 min",
    "cut by 80–85%",
    "cut by 70%",
  ]);
  for (const row of await nameplate.locator("dt, dd").all()) await expect(row).toBeVisible();
});

test("only John Lewis starts open", async ({ page }) => {
  await page.goto("/");

  const rows = page.locator("details");
  const expected = [
    ["John Lewis", "DevOps Engineer", "May 2025 – Present", "Deploys went from weeks to 3–5 minutes per environment"],
    ["SportRadar", "DevOps Engineer", "Mar 2024 – Apr 2025", "API response times cut by 80–85%"],
    ["Credem Bank", "Client Enablement", "Oct 2023 – Feb 2024", "Validation time cut by 70%, with 99% data accuracy"],
    ["John Deere", "Backend Engineer", "Oct 2021 – Sep 2023", "Owned all DevOps for a 14-person team"],
    ["AT&T", "Workflow Developer", "Jan 2021 – Oct 2021", "Redesigned support workflows to resolve incidents faster"],
    ["British Telecom", "Systems Engineer", "Dec 2018 – Dec 2020", "Ran and supported a network monitoring platform"],
  ];
  await expect(rows).toHaveCount(expected.length);
  for (const [i, texts] of expected.entries()) {
    const row = rows.nth(i);
    expect(await row.evaluate((element: HTMLDetailsElement) => element.open)).toBe(i === 0);
    for (const text of texts) {
      await expect(row.locator("summary").getByText(text, { exact: true })).toBeVisible();
    }
  }
});

test("a row opens from the keyboard", async ({ page }) => {
  await page.goto("/");

  const isOpen = (client: string) =>
    page
      .locator("details", { hasText: client })
      .evaluate((element: HTMLDetailsElement) => element.open);
  await page.locator("summary", { hasText: "SportRadar" }).focus();
  await page.keyboard.press("Enter");
  expect(await isOpen("SportRadar")).toBe(true);
  expect(await isOpen("John Lewis")).toBe(true);

  await page.keyboard.press("Space");
  expect(await isOpen("SportRadar")).toBe(false);
  expect(await isOpen("John Lewis")).toBe(true);
});

test("links are right", async ({ page }) => {
  await page.goto("/");

  const resumeLinks = page.locator('a[href="https://resume.dnitros.dev"]');
  await expect(resumeLinks).toHaveText(["Resume", "View resume"]);
  for (const link of await resumeLinks.all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener");
  }
  const emailLinks = page.locator('a[href^="mailto:"]');
  await expect(emailLinks).toHaveText(["Email me", "digvijay@dnitros.dev"]);
  for (const link of await emailLinks.all()) {
    await expect(link).toHaveAttribute("href", "mailto:digvijay@dnitros.dev");
  }
  for (const { label, url } of profile.links) {
    await expect(page.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", url);
  }

  const homelab = page.locator("article", { hasText: "homelab" });
  await expect(homelab).toContainText("Private repo");
  await expect(homelab.locator("a")).toHaveCount(0);
  for (const { name, url } of projects.slice(1)) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("href", url!);
  }

  const urls = [...profile.links, ...projects].flatMap(({ url }) => url ?? []);
  for (const url of [profile.resume, ...urls]) expect(url).toMatch(/^https:\/\//);
});

test("sections are in order", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h2")).toHaveText([
    "Experience",
    "Projects",
    "Skills",
    "Education",
    "Contact",
  ]);
});

test("copy email", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Copy email" }).click();

  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("digvijay@dnitros.dev");
  await expect(page.getByRole("button", { name: "Copy email" })).toBeVisible({ timeout: 3000 });
});

test("copy fails quietly", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("copying is blocked"));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copy email" }).click();
  await page.waitForTimeout(200);

  await expect(page.getByRole("button", { name: "Copy email" })).toBeVisible();
  await expect(page.getByRole("link", { name: "digvijay@dnitros.dev" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("phone layout", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");

  await expect(page.locator("h1")).toBeVisible();
  const nameplate = page.getByRole("region", { name: "At a glance" });
  await expect(nameplate.locator("dt:visible")).toHaveText([
    "Based in",
    "Deploy time",
    "API response times",
    "Data validation time",
  ]);
  await expect(nameplate.getByText("New Delhi")).toBeVisible();
  for (const [, value] of profile.nameplate.results) {
    const box = await page.getByText(value, { exact: true }).boundingBox();
    expect(box!.height, `"${value}" stays on one line`).toBeLessThan(40);
  }

  const targets = page.locator(
    ":is(a, button, summary):visible:not(p *):not([href='#content'])",
  );
  expect(await targets.count()).toBeGreaterThan(0);
  for (const target of await targets.all()) {
    const box = await target.boundingBox();
    expect(box!.height, await target.innerText()).toBeGreaterThanOrEqual(44);
  }
});

test("top row on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const header = page.getByRole("banner");
  await expect(header.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText([
    "Experience",
    "Projects",
    "Skills",
    "Contact",
  ]);
  for (const link of await header.getByRole("link").all()) await expect(link).toBeVisible();
  await expect(header.locator("button[popovertarget=menu]")).toBeHidden();
});

test("dnitros.dev goes to the top with a clean address", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const start of ["/", "/#contact", "/nope"]) {
    await page.goto(start);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.getByRole("banner").getByRole("link", { name: "dnitros.dev" }).click();

    await expect(page, `from ${start}`).toHaveURL("http://localhost:4321/");
    await expect.poll(() => page.evaluate(() => scrollY), `from ${start}`).toBe(0);
    await expect(page.locator("h1")).toHaveText("Digvijay Singh");
  }
});

test("headings clear the sticky row", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const header = (await page.getByRole("banner").boundingBox())!;
  for (const name of ["Experience", "Projects", "Skills", "Contact"]) {
    await page.getByRole("banner").getByRole("link", { name }).click();
    const heading = page.getByRole("heading", { level: 2, name });
    await expect(heading).toBeInViewport({ ratio: 1 });
    const box = (await heading.boundingBox())!;
    expect(box.y, name).toBeGreaterThanOrEqual(header.y + header.height);
  }
});

test("section links do not reload a page opened with a query", async ({ page }) => {
  await page.goto("/?utm_source=test");
  await page.evaluate(() => Object.assign(window, { kept: true }));
  await page.getByRole("banner").getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL("http://localhost:4321/?utm_source=test#projects");
  expect(await page.evaluate(() => Reflect.get(window, "kept"))).toBe(true);
});

test("section links work from the not found page", async ({ page }) => {
  await page.goto("/nope");
  await page.getByRole("banner").getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Projects" })).toBeInViewport();
});

test.describe("phone menu", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("phone menu opens, and closes on a link", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const header = page.getByRole("banner");
    const menu = page.locator("#menu");
    await expect(header.getByRole("button", { name: /Switch to/ })).toBeVisible();
    await expect(header.getByRole("link", { name: "Resume" })).toBeVisible();
    await expect(menu).toBeHidden();

    await header.getByRole("button", { name: "Menu" }).click();
    await expect(menu).toBeVisible();
    for (const link of await menu.getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }

    await menu.getByRole("link", { name: "Projects" }).click();
    await expect(menu).toBeHidden();
    const heading = page.getByRole("heading", { level: 2, name: "Projects" });
    await expect(heading).toBeInViewport({ ratio: 1 });
    const row = (await header.boundingBox())!;
    expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(row.y + row.height);
  });

  test("phone menu closes with Escape", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("button", { name: "Menu" });
    await button.click();
    await expect(page.locator("#menu")).toBeVisible();
    await page.keyboard.press("Escape");

    await expect(page.locator("#menu")).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("phone menu closes when the screen gets wide", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.setViewportSize({ width: 844, height: 390 });

    await expect(page.locator("#menu:popover-open")).toHaveCount(0);
    const row = (await page.getByRole("banner").boundingBox())!;
    const link = (await page.locator("#menu").getByRole("link").first().boundingBox())!;
    expect(link.y + link.height).toBeLessThanOrEqual(row.y + row.height);
  });
});

test("metadata", async ({ page, request }) => {
  await page.goto("/");

  const content = (selector: string) => page.locator(selector).getAttribute("content");
  expect(await content('meta[name="description"]')).toBe(profile.summary);
  expect(await content('meta[property="og:image"]')).toBe("https://dnitros.dev/og.png");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://dnitros.dev/",
  );
  for (const file of ["/og.png", "/favicon.svg"]) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test("styles are inside the page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all content is there without JavaScript", async ({ page }) => {
    await page.goto("/");

    const { handle, name, headline, summary, nameplate } = profile;
    await openAllRows(page);
    const text = await page.locator("body").innerText();
    for (const shown of [
      handle,
      name,
      headline,
      summary,
      ...nameplate.facts.flat(),
      ...nameplate.results.flat(),
      ...jobs.flatMap(({ employer, title, start, end, place, engagements }) => [
        `${title}, ${employer}`,
        `${start} – ${end}, ${place}`,
        ...engagements.flatMap((row) => [
          row.client,
          row.role,
          `${row.start} – ${row.end}`,
          row.result,
          ...row.bullets,
          ...row.stack,
        ]),
      ]),
      ...projects.flatMap(({ name, text, tags }) => [name, text, ...tags]),
      ...skills.flatMap(({ group, items }) => [group, ...items]),
      education.degree,
      `${education.school}, ${education.start} – ${education.end}`,
      ...profile.links.map((link) => link.label),
      profile.email,
    ]) {
      expect(text).toContain(shown);
    }
    await expect(page.locator("[data-theme-toggle]")).toBeHidden();
    await expect(page.getByText("Copy email")).toBeHidden();

    await page.setViewportSize({ width: 375, height: 800 });
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.locator("#menu").getByRole("link", { name: "Projects" })).toBeVisible();
  });
});

test("theme follows the system",async ({ page }) => {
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
  const toDark = page.getByRole("button", { name: "Switch to dark theme" });
  await expect(toDark).toHaveAttribute("title", "Switch to dark theme");
  await expect(toDark.locator("[data-icon=moon]")).toBeVisible();
  await expect(toDark.locator("[data-icon=sun]")).toBeHidden();
  await toDark.click();

  expect(await background(page)).toBe(DARK);
  const toLight = page.getByRole("button", { name: "Switch to light theme" });
  await expect(toLight).toHaveAttribute("title", "Switch to light theme");
  await expect(toLight.locator("[data-icon=sun]")).toBeVisible();
  await expect(toLight.locator("[data-icon=moon]")).toBeHidden();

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

test("security policy allows only known scripts", async ({ page }) => {
  await page.goto("/");
  const policy = await page
    .locator('meta[http-equiv="content-security-policy" i]')
    .getAttribute("content");
  const scripts = policy!.split(";").find((part) => part.trim().startsWith("script-src "))!;
  expect(scripts).toContain("'self'");
  expect(scripts).toContain("https://static.cloudflareinsights.com");
  expect(scripts).not.toContain("'unsafe-inline'");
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
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await openAllRows(page);
    for (const width of [1280, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `at ${width}px, ${colorScheme}`).toBeLessThanOrEqual(0);
    }
  }
});

test("load animation is short", async ({ page }) => {
  await page.addInitScript(() => {
    const ends: number[] = [];
    Object.assign(window, { ends });
    document.addEventListener("animationstart", ({ target }) => {
      for (const { timeline, effect } of (target as Element).getAnimations()) {
        if (timeline instanceof DocumentTimeline) ends.push(Number(effect!.getComputedTiming().endTime));
      }
    });
  });
  await page.goto("/");

  const ends = () => page.evaluate(() => Reflect.get(window, "ends") as number[]);
  await expect.poll(async () => (await ends()).length).toBe(5);
  expect(Math.max(...(await ends()))).toBeLessThanOrEqual(700);
});

test("progress line follows the scroll", async ({ page }) => {
  await page.goto("/");
  const width = () =>
    page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("header")!, "::after").scale));
  await expect.poll(width).toBe(0);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect.poll(width).toBe(1);
});

test("reduced motion", async ({ page }) => {
  const style = (selector: string, property: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
  await page.goto("/");
  expect(await style("html", "scroll-behavior")).toBe("smooth");
  expect(await style("#projects article", "transition-duration")).toBe("0.12s, 0.12s");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await style("html", "scroll-behavior")).toBe("auto");
  for (const selector of ["#projects article", ".btn"]) {
    expect(await style(selector, "transition-duration"), selector).toBe("0s");
  }
});

test("wide text spacing does not scroll sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await openAllRows(page);
  const overflow = await page.evaluate(() => {
    for (const { style } of document.querySelectorAll<HTMLElement>("body *")) {
      style.lineHeight = "1.5";
      style.letterSpacing = "0.12em";
      style.wordSpacing = "0.16em";
    }
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
});

test("text follows the browser's text size", async ({ page, context }) => {
  const sizes = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("body, h2, h3, #skills li, dd")].map((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      ),
    );
  await page.goto("/");
  const normal = await sizes();
  expect(normal[0]).toBe(17);

  const session = await context.newCDPSession(page);
  await session.send("Page.setFontSizes", { fontSizes: { standard: 24 } });
  await page.reload();
  for (const [i, size] of (await sizes()).entries()) {
    expect(size / normal[i]!).toBeGreaterThanOrEqual(1.2);
  }
});

test("side rails show as soon as there is room", async ({ page }) => {
  await page.goto("/");
  for (const [width, border] of [[1200, "0px"], [1240, "1px"]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator("main"), `at ${width}px`).toHaveCSS("border-left-width", border);
  }
});

test("prints in light colours", async ({ page }) => {
  await page.emulateMedia({ media: "print", colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("color", "rgb(20, 21, 23)");
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await expect(page.locator("body")).toHaveCSS("color", "rgb(20, 21, 23)");
});

test.describe("older browsers", () => {
  test.use({ bypassCSP: true, viewport: { width: 375, height: 800 } });

  test("page still works without light-dark and popover", async ({ page, baseURL }) => {
    await page.route(`${baseURL}/`, async (route) => {
      const response = await route.fetch();
      const html = await response.text();
      const body = html
        .replaceAll("light-dark(", "unknown-colour(")
        .replaceAll(":popover-open", ":unknown-state")
        .replace(/(<nav[^>]*?) popover(?=[\s>])/, "$1");
      expect(body).not.toMatch(/<nav[^>]* popover[\s>]/);
      await route.fulfill({ response, body });
    });
    await page.goto("/");

    await expect(page.getByRole("banner")).toHaveCSS("background-color", LIGHT);
    await expect(page.getByRole("link", { name: "Email me" })).toHaveCSS(
      "background-color",
      "rgb(191, 60, 22)",
    );
    await expect(page.locator("#menu")).toBeHidden();
    await expect(page.locator("button[popovertarget=menu]")).toBeHidden();
    await expect(page.locator("[data-theme-toggle]")).toBeHidden();

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("#menu")).toBeVisible();
  });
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
        const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(element);
        const ring = parseFloat(outlineWidth) + parseFloat(outlineOffset);
        const box = element.getBoundingClientRect();
        let clipped = false;
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          if (parent === document.body || getComputedStyle(parent).overflow === "visible") continue;
          const edge = parent.getBoundingClientRect();
          clipped ||= box.top - ring < edge.top || box.bottom + ring > edge.bottom;
          clipped ||= box.left - ring < edge.left || box.right + ring > edge.right;
        }
        return {
          tag: element.tagName,
          text: element.textContent,
          style: outlineStyle,
          width: parseFloat(outlineWidth),
          clipped,
        };
      });
      expect(outline.tag).not.toBe("BODY");
      expect(outline.style).not.toBe("none");
      expect(outline.width).toBeGreaterThanOrEqual(2);
      expect(outline.clipped, `ring around "${outline.text}" is cut off`).toBe(false);
    }
  }
});
