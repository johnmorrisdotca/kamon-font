import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function open(page: Page, lang = "en"): Promise<void> {
  await page.goto(`/?lang=${lang}&theme=light#letters`);
  await expect(page.locator(".crest-card").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}
const card = (page: Page, id: string) => page.locator(".crest-card").filter({ has: page.getByText(id, { exact: true }) });

test("a crest is found by its sound, its name, its kanji or its code point", async ({ page }) => {
  await open(page);
  const cases = {
    mitudomoe: "hidari-mitsu-tomoe",
    "mitsu domoe": "hidari-mitsu-tomoe",
    kikyō: "kikyo",
    kikyou: "kikyo",
    桐: "gosan-no-kiri",
    paulownia: "gosan-no-kiri",
    turu: "tsuru-no-maru",
    crane: "tsuru-no-maru",
    chou: "agehacho",
    "U+E000": "mitsuba-aoi",
  };
  for (const [query, id] of Object.entries(cases)) {
    await page.locator("#search").fill(query);
    await expect(card(page, id), query).toBeVisible();
    await expect(page.getByTestId("near"), query).toBeHidden();
  }
});

test("a slip is answered with the nearest words, and choosing one searches for it", async ({ page }) => {
  await open(page);
  for (const [query, meant] of Object.entries({ buterfly: "butterfly", paulonia: "paulownia", tomoye: "tomoe" })) {
    await page.locator("#search").fill(query);
    await expect(page.getByTestId("near").getByRole("button").first(), query).toHaveText(meant);
  }
  await page.locator("#search").fill("buterfly");
  await page.getByTestId("near").getByRole("button", { name: "butterfly", exact: true }).click();
  await expect(page.locator("#search")).toHaveValue("butterfly");
  await expect(page.getByTestId("near")).toBeHidden();
  await expect(card(page, "agehacho")).toBeVisible();
});

test("the grid's crests grow with their size", async ({ page }) => {
  await open(page);
  const glyph = page.locator(".crest-glyph").first();
  const before = await glyph.boundingBox();
  await page.locator("#cell-size").fill("160");
  await expect(glyph).toHaveCSS("font-size", "160px");
  expect((await glyph.boundingBox())?.height).toBeGreaterThan((before?.height ?? 0) * 2);
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("any two crests are compared, left and right", async ({ page }) => {
  await open(page);
  const pick = async (id: string) => {
    await page.locator("#search").fill(id);
    await card(page, id).click();
  };
  const left = page.getByTestId("compare-left").locator("code");
  const right = page.getByTestId("compare-right").locator("code");
  await pick("kikyo");
  await page.getByRole("button", { name: "Compare two" }).click();
  await pick("agehacho");
  await expect(left).toHaveText("kikyo");
  await expect(right).toHaveText("agehacho");
  await page.getByRole("button", { name: "Left", exact: true }).click();
  await pick("tsuru-no-maru");
  await expect(left).toHaveText("tsuru-no-maru");
  await expect(right).toHaveText("agehacho");
  await page.getByRole("button", { name: "One", exact: true }).click();
  await expect(page.getByTestId("compare")).toBeHidden();
});

for (const [button, home] of [
  ["full-crests", ".catalogue"],
  ["full-type", ".intro-grid > .tester"],
] as const) {
  test(`${button}: the part fills the window with its controls, opens at its top and goes back`, async ({ page }) => {
    await open(page);
    await page.locator('[data-family-tabs] a[role="tab"][href="#type"]').click();
    await page.locator("#names").fill("mitsuba-aoi kikyo");
    if (button === "full-crests") await page.locator('[data-family-tabs] a[role="tab"][href="#letters"]').click();
    await page.getByTestId(button).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect([box?.width, box?.height]).toEqual([page.viewportSize()?.width, page.viewportSize()?.height]);
    expect(await page.locator("#full-body").evaluate((body) => body.scrollTop)).toBe(0);
    await expect(dialog.locator(button === "full-crests" ? "#search" : "#names")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include("#full").analyze();
    expect(violations.map((one) => one.id)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.locator(home)).toBeVisible();
    await expect(page.getByTestId(button)).toBeFocused();
    await page.getByTestId(button).click();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();
  });
}

test("each system shows its own install steps, the visitor's own first", async ({ browser, page }) => {
  await open(page);
  await page.locator('[data-family-tabs] a[role="tab"][href="#download"]').click();
  for (const [system, words] of [
    ["Mac", "Font Book"],
    ["Windows", "Right-click"],
    ["Linux", "fc-cache"],
  ] as const) {
    await page.getByRole("button", { name: system, exact: true }).click();
    await expect(page.getByTestId("steps")).toContainText(words, { useInnerText: true });
    await expect(page.locator("[data-system]:visible")).toHaveCount(1);
  }
  for (const [userAgent, system] of [
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "Mac"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Windows"],
    ["Mozilla/5.0 (X11; Linux x86_64)", "Linux"],
  ] as const) {
    const context = await browser.newContext({ userAgent });
    const own = await context.newPage();
    await open(own);
    await own.locator('[data-family-tabs] a[role="tab"][href="#download"]').click();
    await expect(own.getByRole("button", { name: system, exact: true })).toHaveAttribute("aria-pressed", "true");
    await context.close();
  }
});

test("the new controls speak Japanese, pass axe in the dark theme and fit a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/?lang=ja&theme=dark#letters");
  await page.locator("#search").fill("buterfly");
  await expect(page.getByTestId("near")).toContainText("もしかして");
  await page.getByRole("button", { name: "2点を比べる" }).click();
  await expect(page.getByTestId("compare")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations).toEqual([]);
  await page.getByRole("button", { name: "全画面で見る" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
