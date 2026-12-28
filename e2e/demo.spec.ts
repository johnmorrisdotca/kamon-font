import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { codepoints } from "../src/codepoints.js";

const firstCrest = "mitsuba-aoi";
const firstCodepoint = codepoints[firstCrest].codepoint;
const firstHex = firstCodepoint.toString(16).toUpperCase();

async function ready(page: Page): Promise<void> {
  await page.goto("/?lang=en&theme=light#letters");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Three hollyhock leaves mitsuba-aoi" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

test("the grid searches in English, Japanese and romaji, and copies all three formats", async ({ page, context, browserName }) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await ready(page);

  const search = page.getByRole("searchbox", { name: "Search crests" });
  for (const query of ["three hollyhock leaves", "三つ葉葵", "mitsuba aoi", "ミツバアオイ"]) {
    await search.fill(query);
    await expect(page.getByRole("button", { name: "Three hollyhock leaves mitsuba-aoi" })).toBeVisible();
  }
  await search.fill("No such crest results");
  await expect(page.getByText("No matching crests.")).toBeVisible();
  await search.clear();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("#page-number")).toHaveText(`2 / ${Math.ceil(Object.keys(codepoints).length / 60)}`);
  await page.getByRole("button", { name: "Previous", exact: true }).click();

  const button = page.getByRole("button", { name: "Three hollyhock leaves mitsuba-aoi" });
  for (const [format, text] of [
    ["Character", codepoints[firstCrest].character],
    ["Codepoint", `U+${firstHex}`],
    ["CSS snippet", `.crest::before { font-family: "Kamon Crests"; content: "\\${firstHex}"; }`],
  ] as const) {
    await page.getByRole("radio", { name: format, exact: true }).check();
    await button.click();
    if (browserName === "chromium") {
      await expect(page.locator("#copy-status")).toContainText("Copied");
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
    } else {
      await expect(page.locator("#copy-status")).toContainText(format);
    }
  }
});

test("the full fonts are downloadable and the first grid page fetches only its slices", async ({ page }) => {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "font") urls.push(request.url());
  });
  await ready(page);
  expect(urls.some((url) => url.includes("/slices/aoi.woff2"))).toBe(true);
  expect(urls.length).toBeLessThan(30);
  expect(urls.some((url) => url.endsWith("/KamonCrests.woff2"))).toBe(false);
  await page.locator('[data-family-tabs] a[role="tab"][href="#download"]').click();
  for (const [name, format, signature] of [
    ["Desktop · OTF", "otf", "OTTO"],
    ["Web · WOFF2", "woff2", "wOF2"],
  ] as const) {
    const link = page.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("download", `KamonCrests.${format}`);
    const href = await link.getAttribute("href");
    if (!href) throw new Error(`Missing ${format} link`);
    const response = await page.request.get(new URL(href, page.url()).href);
    expect(response.ok()).toBe(true);
    expect((await response.body()).subarray(0, 4).toString("ascii")).toBe(signature);
  }
});

test("the grid and type tester have stable screenshots", async ({ page }) => {
  test.skip(process.platform !== "linux", "Screenshot baselines use the Linux browser image from CI.");
  await ready(page);
  await page.getByRole("searchbox", { name: "Search crests" }).fill("aoi");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.getByRole("region", { name: "Crest catalogue" })).toHaveScreenshot("crest-grid.png");
  await page.locator('[data-family-tabs] a[role="tab"][href="#type"]').click();
  const tester = page.getByRole("region", { name: "Type a crest name" });
  await page.getByRole("textbox", { name: "Crest IDs, separated by spaces" }).fill("mitsuba-aoi asa-no-ha kikyo");
  const crests = tester.getByRole("img");
  await expect(crests).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(
    await crests.evaluateAll((images) =>
      images.map((image) => {
        const text = document.createRange();
        text.selectNodeContents(image);
        const widthInEm = image.getBoundingClientRect().width / parseFloat(getComputedStyle(image).fontSize);
        return { widthInEm, lines: text.getClientRects().length };
      }),
    ),
  ).toEqual(Array.from({ length: 3 }, () => ({ widthInEm: 1, lines: 1 })));
  await expect(tester).toHaveScreenshot("type-tester.png");
});

test("English and Japanese demos have no axe violations in either theme", async ({ page }) => {
  for (const lang of ["en", "ja"]) {
    for (const theme of ["light", "dark"]) {
      await page.goto(`/?lang=${lang}&theme=${theme}#letters`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator(".crest-card").first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations, `${lang} ${theme}`).toEqual([]);
    }
  }
});

test("the Japanese UI fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/?lang=ja&theme=light#letters");
  await expect(page.getByRole("searchbox", { name: "家紋を探す" })).toBeVisible();
  await page.getByRole("searchbox", { name: "家紋を探す" }).fill("三つ葉葵");
  await expect(page.getByRole("button", { name: "三つ葉葵 mitsuba-aoi" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
