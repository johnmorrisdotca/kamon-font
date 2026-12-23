// Every example in examples/, run against the package as npm packs it from this checkout, and every code block of the guides and the README
// held to those files. The CDN's addresses are answered from the packed files and pages are served from memory, so nothing comes from the
// network and no port is opened. `pnpm test:usage`.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, relative } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { acquireBrowserLock } from "@johnmorrisdotca/kazoku-ui/testing";
import { chromium } from "@playwright/test";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import vue from "@vitejs/plugin-vue";
import { build as esbuild } from "esbuild";
import { build as vite } from "vite";
import webpack from "webpack";

const root = fileURLToPath(new URL("..", import.meta.url));
const usage = join(root, ".usage");
const examples = join(usage, "examples");
const installed = join(usage, "node_modules", "@johnmorrisdotca", "kamon-font");
const require = createRequire(import.meta.url);
const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const filesUnder = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((one) => one.isFile())
    .map((one) => join(one.parentPath, one.name));
const must = (ok, say) => {
  if (!ok) throw new Error(say);
};

const failures = [];
const step = async (name, run) => {
  try {
    const note = await run();
    console.log(`ok   ${name}${note ? `: ${note}` : ""}`);
  } catch (error) {
    failures.push(`${name}: ${error.stack ?? error}`);
    console.log(`FAIL ${name}`);
  }
};

// The package, packed from this checkout and unpacked beside a copy of the examples.
rmSync(usage, { recursive: true, force: true });
mkdirSync(installed, { recursive: true });
const [packed] = JSON.parse(
  execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", usage], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
  }),
);
execFileSync("tar", ["-xzf", join(usage, packed.filename), "-C", installed, "--strip-components=1"]);
cpSync(join(root, "examples"), examples, { recursive: true });
const { version } = JSON.parse(read(join(installed, "package.json")));
const cdn = `https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@${version}/`;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".json": "application/json",
};
const from = (folder, path) => {
  const file = join(folder, path.endsWith("/") ? `${path}index.html` : path);
  return existsSync(file)
    ? {
        body: readFileSync(file),
        contentType: TYPES[extname(file)] ?? "application/octet-stream",
        headers: { "access-control-allow-origin": "*" },
      }
    : { status: 404, body: "" };
};
const pathOf = (route) => decodeURIComponent(new URL(route.request().url()).pathname);

await acquireBrowserLock();
const browser = await chromium.launch();

/** Open a page from `folder`, run `look` on it, and fail on any page error or failed request. */
const opened = async (folder, path, look, routes = []) => {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  try {
    await page.route("http://example.test/**", (route) => route.fulfill(from(folder, pathOf(route))));
    await page.route(`${cdn}**`, (route) => route.fulfill(from(installed, route.request().url().slice(cdn.length))));
    for (const [pattern, handler] of routes) await page.route(pattern, handler);
    await page.goto(`http://example.test/${path}`);
    await look(page);
    must(errors.length === 0, `the page reported errors:\n${errors.join("\n")}`);
  } finally {
    await page.close();
  }
};

/** A crest of `family` is drawn: its font was fetched because the page uses it, and the text is one em wide, or one for each crest. */
const drawn =
  (selector = "[role=img]", family = "Kamon Crests") =>
  async (page) => {
    await page.waitForFunction(
      (wanted) => [...document.fonts].some((face) => face.family.replaceAll('"', "") === wanted && face.status === "loaded"),
      family,
      { timeout: 15_000 },
    );
    const width = await page
      .locator(selector)
      .first()
      .evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().width / Number.parseFloat(getComputedStyle(node).fontSize);
      });
    must(Math.abs(width - 1) < 0.02, `the crest is ${width} em wide, so the font did not draw it`);
  };

const viteBuild = async (name, plugins = []) => {
  const folder = join(examples, name);
  await vite({
    root: folder,
    base: "./",
    configFile: false,
    logLevel: "error",
    plugins,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await opened(join(folder, "dist"), "index.html", drawn());
};

const esbuildBuild = async (name, entries) => {
  const folder = join(examples, name);
  writeFileSync(join(folder, "tsconfig.json"), JSON.stringify({ compilerOptions: { experimentalDecorators: true } }));
  for (const [out, entry] of Object.entries(entries)) {
    await esbuild({
      entryPoints: [join(folder, entry)],
      outfile: join(folder, out),
      bundle: true,
      format: "esm",
      loader: { ".woff2": "file" },
      tsconfig: join(folder, "tsconfig.json"),
      logLevel: "silent",
    });
  }
  await opened(folder, "index.html", drawn());
};

const tsc = (files, options = {}) => {
  const config = join(examples, "tsconfig.json");
  const compilerOptions = {
    target: "ES2024",
    lib: ["es2024", "dom"],
    module: "esnext",
    moduleResolution: "bundler",
    strict: true,
    noEmit: true,
    types: [],
    resolveJsonModule: true,
    noUncheckedSideEffectImports: true,
    ...options,
  };
  writeFileSync(config, JSON.stringify({ compilerOptions, files }));
  try {
    execFileSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", config], { cwd: usage, encoding: "utf8" });
  } catch (error) {
    throw new Error(error.stdout);
  }
};

await step("a script tag and a link tag from a CDN", () => opened(join(examples, "cdn"), "index.html", drawn()));
await step("files on your own server", () => {
  const folder = join(examples, "self-host");
  cpSync(join(installed, "fonts"), join(folder, "fonts"), { recursive: true });
  return opened(folder, "index.html", drawn());
});
await step("ligatures", () => opened(join(examples, "ligatures"), "index.html", drawn("[role=img]", "Kamon Crests Names")));
await step("ES module, bundled with esbuild", () => esbuildBuild("esm", { "bundle.js": "main.js" }));
await step("ES module in Node", () => {
  const out = execFileSync(process.execPath, [join(examples, "esm", "codepoints.mjs")], { cwd: usage, encoding: "utf8" }).trim();
  must(out === "mitsuba-aoi is U+E000", `unexpected output: ${out}`);
});
await step("TypeScript", () =>
  tsc([join(examples, "typescript", "index.ts"), join(examples, "search", "search.ts")], { skipLibCheck: true }),
);
await step("search by motif", async () => {
  const out = join(examples, "search", "search.mjs");
  await esbuild({
    entryPoints: [join(examples, "search", "search.ts")],
    outfile: out,
    bundle: true,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  const { birds } = await import(new URL(`file://${out}`).href);
  must(birds.length > 0 && birds.every((character) => [...character].length === 1), "the search found no crest");
  return `${birds.length} crests`;
});
await step("Vite", () => viteBuild("vite"));
await step("React", () => viteBuild("react"));
await step("Vue", () => viteBuild("vue", [vue()]));
await step("Svelte", () => viteBuild("svelte", [svelte({ configFile: false })]));
await step("Angular", async () => {
  tsc([join(examples, "angular", "main.ts")], { experimentalDecorators: true, skipLibCheck: true });
  await esbuildBuild("angular", { "bundle.js": "main.ts", "bundle.css": "styles.css" });
});
await step("webpack", async () => {
  const folder = join(examples, "webpack");
  const config = (await import(new URL(`file://${join(folder, "webpack.config.mjs")}`).href)).default;
  await new Promise((done, fail) =>
    webpack({ ...config, context: folder }, (error, stats) =>
      error ? fail(error) : stats.hasErrors() ? fail(new Error(stats.toString("errors-only"))) : done(),
    ),
  );
  await opened(folder, "index.html", drawn());
});
await step("iframe", async () => {
  const [, source] = /src="([^"]+)"/.exec(read(join(examples, "iframe", "index.html")));
  const address = new URL(source);
  const site = "https://johnmorrisdotca.github.io/kamon-font/";
  must(`${address.origin}${address.pathname}` === `${site}embed.html`, `wrong address: ${source}`);
  const built = join(root, "dist", "demo");
  if (!existsSync(join(built, "embed.html"))) return "address checked only: run pnpm build:demo to draw the page";
  const embed = (route) => route.fulfill(from(built, pathOf(route).slice("/kamon-font/".length)));
  await opened(
    join(examples, "iframe"),
    "index.html",
    async (page) => {
      const inner = page.frameLocator("iframe");
      await inner.locator("#crests").waitFor();
      await drawn("#crests")(inner.owner().page().frames()[1]);
    },
    [[`${site}**`, embed]],
  );
});
await step("shell commands parse", () => {
  const scripts = filesUnder(examples).filter((file) => file.endsWith(".sh"));
  for (const file of scripts) execFileSync("bash", ["-n", file]);
  return `${scripts.length} files, not run`;
});
await browser.close();

// Each fenced block is the text of an example, each Japanese guide carries the same blocks as its English one, and no example is left out.
await step("every code block in the guides and the README", () => {
  const sources = filesUnder(join(root, "examples")).map((file) => ({ file, text: `\n${read(file)}` }));
  const used = new Set();
  const blocksOf = (file) => [...read(file).matchAll(/^```[^\n]*\n([\s\S]*?)^```$/gm)].map((match) => match[1]);
  const guides = join(root, "docs", "guides");
  const names = readdirSync(guides).filter((name) => name.endsWith(".md"));
  let count = 0;
  const held = (name, block) => {
    const found = sources.filter((source) => source.text.includes(`\n${block}`));
    must(found.length > 0, `${name} has a block that is in no example:\n${block}`);
    for (const source of found) used.add(source.file);
    count += 1;
  };
  for (const name of names) {
    const english = blocksOf(join(guides, name));
    must(
      JSON.stringify(english) === JSON.stringify(blocksOf(join(guides, "ja", name))),
      `docs/guides/ja/${name} does not carry the same code blocks as the English`,
    );
    for (const block of english) held(`docs/guides/${name}`, block);
  }
  for (const block of blocksOf(join(root, "README.md"))) held("README.md", block);
  // The plain pages that only host an example's script need no place in a guide.
  const unused = sources
    .map((source) => relative(root, source.file))
    .filter((file) => !used.has(join(root, file)) && !/(esm|react|vue|svelte|angular)[\\/]index\.html$/.test(file));
  must(unused.length === 0, `no guide shows ${unused.join(", ")}`);
  return `${count} blocks in ${names.length} guides and the README`;
});

if (failures.length > 0) {
  console.error(`\n${failures.join("\n\n")}`);
  process.exit(1);
}
