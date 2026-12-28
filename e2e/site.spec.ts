// The pages at a desk's and a phone's width, in both languages and both themes. No test here compares a stored picture.
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PAGES = {
  demo: "/?",
  builder: "/builder.html?crests=mitsuba-aoi,kikyo&text=%E5%B1%B1%E7%94%B0&",
  embed: "/embed.html?crests=mitsuba-aoi,kikyo&text=Yamada&",
};
const WIDTHS = [1440, 390];

async function open(page: Page, address: string): Promise<void> {
  await page.goto(address);
  const credits = address.startsWith("/embed.html") ? "kazoku-page-credits" : "footer.fam-foot";
  await expect(page.locator(credits)).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

for (const width of WIDTHS) {
  test(`every page fits and has no axe violations at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const [name, address] of Object.entries(PAGES)) {
      for (const lang of ["en", "ja"]) {
        for (const theme of ["light", "dark"]) {
          await open(page, `${address}lang=${lang}&theme=${theme}`);
          await expect(page.locator("html")).toHaveAttribute("lang", lang);
          if (name === "builder") await expect(page.locator("#preview svg path")).toHaveCount(2);
          expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name} ${lang}`).toBeLessThanOrEqual(width);
          await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.then(() => undefined))));
          const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
          expect(violations, `${name} ${lang} ${theme}`).toEqual([]);
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test("a crest chosen in the catalogue is shown large, in the chosen colours", async ({ page }) => {
  await open(page, "/?lang=en&theme=light");
  await expect(page.getByTestId("download-otf")).toHaveAttribute("download", "KamonCrests.otf");
  const zip = await page.request.get(new URL((await page.getByTestId("download-web").getAttribute("href")) ?? "", page.url()).href);
  expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");
  await page.locator('[data-family-tabs] a[role="tab"][href="#letters"]').click();
  await page.getByRole("button", { name: "Hemp leaf asa-no-ha", exact: true }).click();
  await page.locator('[data-family-tabs] a[role="tab"][href="#type"]').click();
  const crest = page.getByTestId("stage-crest");
  await expect(crest).toHaveAttribute("aria-label", "Hemp leaf");
  await page.getByRole("group", { name: "Background" }).getByRole("button", { name: "Navy" }).click();
  await expect(crest).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(crest).not.toHaveCSS("color", "rgb(255, 255, 255)");
});

test("the embed panel writes code for every way a page is made", async ({ page }) => {
  await open(page, "/?lang=en&theme=light");
  await page.locator('[data-family-tabs] a[role="tab"][href="#download"]').click();
  const panel = page.locator("kazoku-embed-panel");
  for (const [tab, holds] of [
    ["HTML", "cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@"],
    ["ES module", 'import "@johnmorrisdotca/kamon-font"'],
    ["React", "export function Crest"],
    ["Vue", "<template>"],
    ["Angular", "@Component"],
    ["Svelte", "aria-label={label}"],
    ["iframe", "embed.html?crests=mitsuba-aoi"],
  ] as const) {
    await panel.getByRole("tab", { name: tab, exact: true }).click();
    await expect(panel.locator("[part=code]")).toContainText(holds);
  }
});

test("the embed page draws what its address says", async ({ page }) => {
  await open(page, "/embed.html?crests=mitsuba-aoi,kikyo&text=Yamada&size=64&ink=b3261e&lang=ja");
  await expect(page.locator("#crests")).toHaveAttribute("aria-label", "三つ葉葵、桔梗");
  await expect(page.locator("#crests")).toHaveCSS("font-size", "64px");
  await expect(page.locator("#row")).toHaveCSS("color", "rgb(179, 38, 30)");
  await expect(page.locator("#words")).toHaveText("Yamada");
});

test("the builder saves the outlines it shows, loading only the families in the row", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await open(page, "/builder.html?lang=en&theme=light");
  await expect(page.locator("#preview svg path")).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search crests" }).fill("bellflower");
  await page.locator("#add-grid button").first().click();
  await page.getByRole("textbox", { name: "Words beside the crests" }).fill("A & B");
  await page.getByRole("group", { name: "Words go" }).getByRole("button", { name: "Below" }).click();
  await expect(page.locator("#preview svg path")).toHaveCount(2);
  await expect(page).toHaveURL(/crests=mitsuba-aoi,[a-z-]+&text=A\+%26\+B&place=below/);

  const [svg] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save SVG" }).click()]);
  const saved = await readFile((await svg.path()) ?? "", "utf8");
  expect(saved).toContain("A &amp; B</text>");
  expect(saved.match(/<path /g)).toHaveLength(2);
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save PNG" }).click()]);
  expect((await readFile((await png.path()) ?? "")).subarray(1, 4).toString()).toBe("PNG");

  expect(asked.filter((path) => path.endsWith("KamonCrests.woff2"))).toEqual([]);
  expect(asked.filter((path) => path.includes("/outlines/")).length).toBeLessThanOrEqual(2);
});

test("a saved outline fills the same pixels as the font's glyph", async ({ page }) => {
  await open(page, "/builder.html?lang=en&theme=light&crests=mitsuba-aoi&size=400");
  await expect(page.locator("#preview svg path")).toHaveCount(1);
  const difference = await page.evaluate(async () => {
    const svg = document.querySelector("#preview svg")?.outerHTML ?? "";
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();
    await document.fonts.load('400px "Kamon Crests"', "\uE000");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 400;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("no canvas");
    context.drawImage(image, 0, 0);
    const outline = context.getImageData(0, 0, 400, 400).data;
    context.clearRect(0, 0, 400, 400);
    context.font = '400px "Kamon Crests"';
    context.fillText("\uE000", 0, 320);
    const glyph = context.getImageData(0, 0, 400, 400).data;
    let delta = 0;
    for (let index = 3; index < outline.length; index += 4) delta += Math.abs((outline[index] ?? 0) - (glyph[index] ?? 0));
    return delta / (400 * 400 * 255);
  });
  expect(difference).toBeLessThan(0.009);
});

async function saved(page: Page, region: string, format: "PNG" | "SVG" | "PDF"): Promise<{ name: string; data: Buffer }> {
  const button = page.getByRole("region", { name: region }).getByRole("button", { name: `Save ${format}` });
  const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
  return { name: download.suggestedFilename(), data: await readFile((await download.path()) ?? "") };
}

/** The share of a PNG's pixels that are not transparent, and its size. */
const inked = (page: Page, data: Buffer) =>
  page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context?.drawImage(image, 0, 0);
    const pixels = context?.getImageData(0, 0, image.width, image.height).data ?? new Uint8ClampedArray();
    let count = 0;
    for (let index = 3; index < pixels.length; index += 4) if (pixels[index]) count++;
    return { width: image.width, height: image.height, share: count / (image.width * image.height) };
  }, data.toString("base64"));

test("typed crests are saved from the demo as PNG, SVG and PDF, on dark paper and on none", async ({ page }) => {
  await open(page, "/?lang=en&theme=light");
  const tester = page.getByRole("region", { name: "Type a crest name" });
  await expect(tester.getByRole("button", { name: "Save PDF" })).toBeDisabled();
  await tester.getByRole("textbox").fill("mitsuba-aoi kikyo nothing");

  const svg = await saved(page, "Type a crest name", "SVG");
  expect(svg.name).toBe("kamon-font-regular-mitsuba-aoi-kikyo.svg");
  expect(svg.data.toString().match(/<path /g)).toHaveLength(2);
  expect(svg.data.toString()).toContain('fill="#fffdf5"');
  await expect(tester.locator(".save-status")).toContainText("left out: nothing");

  await tester.getByRole("button", { name: "Dark" }).click();
  expect((await saved(page, "Type a crest name", "SVG")).data.toString()).toContain('fill="#101d29"');

  await tester.getByRole("button", { name: "None" }).click();
  const png = await inked(page, (await saved(page, "Type a crest name", "PNG")).data);
  expect(png.height).toBeGreaterThanOrEqual(112);
  expect(png.share).toBeGreaterThan(0.05);
  expect(png.share).toBeLessThan(0.95);

  const pdf = (await saved(page, "Type a crest name", "PDF")).data.toString("latin1");
  expect(pdf.startsWith("%PDF-1.4")).toBe(true);
  expect(pdf.match(/\nf Q/g)).toHaveLength(2);
  expect(pdf).not.toContain(" re f");
  expect(pdf).toMatch(/\/MediaBox \[0 0 [\d.]+ 42\]/);
});

test("the crest shown large is saved at its size, in Japanese on a phone too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/?lang=ja&theme=dark");
  const button = page.locator("#stage-save").getByRole("button", { name: "PDF を保存" });
  const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
  expect((await readFile((await download.path()) ?? "")).toString("latin1")).toContain("/MediaBox [0 0 168 168]");
  await expect(page.locator("#stage-save .save-status")).toHaveText("保存しました");
});

test("the builder saves a PDF and says that typed words are not in it", async ({ page }) => {
  await open(page, "/builder.html?lang=en&theme=light&crests=mitsuba-aoi,kikyo&text=Yamada");
  await expect(page.locator("#preview svg path")).toHaveCount(2);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Save PDF" }).click()]);
  expect((await readFile((await download.path()) ?? "")).toString("latin1").match(/\nf Q/g)).toHaveLength(2);
  await expect(page.locator("#save-status")).toContainText("not your words");
});
