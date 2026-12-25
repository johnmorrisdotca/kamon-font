// The README's pictures, taken from the built demo (`pnpm build:demo`), served from memory so that no port is opened.
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const site = fileURLToPath(new URL("../dist/demo", import.meta.url));
const images = fileURLToPath(new URL("../docs/images", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".json": "application/json",
};
const browser = await chromium.launch();

async function shot(name, path, viewport, ready) {
  const page = await browser.newPage({ viewport, colorScheme: "light" });
  await page.route("http://example.test/**", (route) => {
    const asked = new URL(route.request().url()).pathname;
    const file = join(site, asked.endsWith("/") ? `${asked}index.html` : asked);
    return existsSync(file)
      ? route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" })
      : route.fulfill({ status: 404, body: "" });
  });
  await page.goto(`http://example.test/${path}`);
  await page.locator(ready).first().waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  if (name === "thumbnail") await page.locator("kazoku-page-credits").evaluate((node) => node.remove());
  await page.screenshot({ path: join(images, `${name}.png`) });
  await page.close();
}

await shot(
  "thumbnail",
  "embed.html?crests=mitsuba-aoi,asa-no-ha,kikyo,mitsu-icho,ume-bachi&size=190&gap=14&ink=14110f&paper=fffdf5&lang=en",
  { width: 1200, height: 630 },
  "#crests",
);
await shot("demo-desk", "index.html?lang=en&theme=light", { width: 1440, height: 1000 }, ".crest-card");
await shot("demo-phone", "index.html?lang=ja&theme=light", { width: 390, height: 844 }, ".crest-card");
await browser.close();
