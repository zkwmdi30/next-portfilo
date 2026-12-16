import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { caseStudies } from "../src/content/case-studies";
import { personalProjects } from "../src/content/personal-projects";

const paths = [
  "/",
  "/resume",
  ...caseStudies.map(({ slug }) => `/work/${slug}`),
  ...personalProjects.map(({ slug }) => `/personal/${slug}`),
];

test("responsive layouts, accessible names and structured data", async ({ page, isMobile }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const widths = isMobile ? [320, 360, 375, 430, 600] : [760, 768, 820, 1024, 1440];
  for (const path of paths) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect.soft(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      if (width === 320) {
        const results = await new AxeBuilder({ page }).analyze();
        expect.soft(results.violations, path).toEqual([]);
      }
    }
    if (path === "/resume") continue;
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    expect(schema["@type"]).toBe(path === "/" ? "ProfilePage" : "Article");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(schema.url).toBe(new URL(canonical!).href);
    if (schema.image) {
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", schema.image);
    }
  }
});

test("menu stays usable in landscape and closes when focus leaves", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.setViewportSize({ width: 690, height: 320 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  await toggle.click();
  const contact = page.locator(".nav-contact");
  await contact.focus();
  await expect(contact).toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("personal project originals load only on demand", async ({ page }) => {
  const originals: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/images/personal/")) originals.push(path);
  });
  await page.goto("/personal/lart-marketing");
  const thumbnail = page.locator("button.personal-screen img");
  await thumbnail.scrollIntoViewIfNeeded();
  await thumbnail.evaluate((el) => (el as HTMLImageElement).decode());
  expect(originals).toEqual([]);
  await thumbnail.click();
  await page.getByRole("dialog").getByRole("img").evaluate((el) => (el as HTMLImageElement).decode());
  expect(originals).toEqual(["/images/personal/lart-instagram.png"]);
});
