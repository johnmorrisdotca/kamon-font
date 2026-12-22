import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import metadata from "../package.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const cache = join(root, ".cache");
await mkdir(cache, { recursive: true });
const scratch = await mkdtemp(join(cache, "package-"));

function npm(args: string[], cwd: string, npmCache = "./npm-cache"): string {
  return execFileSync("npm", [...args, "--offline", "--ignore-scripts", "--cache", npmCache], {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
}

try {
  const [packed] = JSON.parse(npm(["pack", "--json", "--pack-destination", relative(root, scratch)], root, ".cache/npm-cache"));
  const files = new Set<string>(packed.files.map(({ path }: { path: string }) => path));
  for (const target of Object.values(metadata.exports).flatMap((entry) => (typeof entry === "string" ? entry : Object.values(entry)))) {
    assert(files.has(target.slice(2)), `Missing packed export ${target}`);
  }
  for (const required of ["LICENSE", "NOTICE.md", "README.md", "CHANGELOG.md"]) assert(files.has(required), `Missing ${required}`);
  assert(
    ![...files].some((file) => file.startsWith("dist/demo/") || file.startsWith("scripts/")),
    "The tarball contains the demo or build tools",
  );

  await writeFile(join(scratch, "package.json"), '{"name":"kamon-font-package-check","type":"module","private":true}\n');
  npm(["install", "--no-audit", "--no-fund", `./${packed.filename}`], scratch);
  const source = `
    import assert from "node:assert/strict";
    import { readFile } from "node:fs/promises";
    import { TAGS, codepoints, facets } from "${metadata.name}/codepoints";
    import numbers from "${metadata.name}/codepoints.json" with { type: "json" };
    import characters from "${metadata.name}/characters.json" with { type: "json" };
    const first = codepoints["mitsuba-aoi"];
    assert.equal(first.codepoint, numbers["mitsuba-aoi"]);
    assert.equal(first.character, String.fromCodePoint(first.codepoint));
    assert(first.tags.includes("plant"));
    assert(TAGS.some(({ id }) => id === "bird"));
    assert.equal(facets([first]).tags.plant, 1);
    assert.deepEqual(characters, codepoints);
    const read = (path) => readFile(new URL(import.meta.resolve(path)));
    assert.equal((await read("${metadata.name}/fonts/KamonCrests.otf")).subarray(0,4).toString(), "OTTO");
    assert.equal((await read("${metadata.name}/fonts/KamonCrests.woff2")).subarray(0,4).toString(), "wOF2");
    assert.match((await read("${metadata.name}")).toString(), /unicode-range:/);
  `;
  await writeFile(join(scratch, "node-check.mjs"), source);
  execFileSync(process.execPath, ["node-check.mjs"], { cwd: scratch, stdio: "inherit" });
  await writeFile(
    join(scratch, "check.ts"),
    `import { type CrestId, type CrestCodepoint, type CrestTag, TAGS, codepoints } from "${metadata.name}/codepoints";
import "${metadata.name}";
import "${metadata.name}/ligatures.css";
const id: CrestId = "mitsuba-aoi";
export const first: CrestCodepoint = codepoints[id];
export const bird: CrestTag | undefined = TAGS.find(({ id }) => id === "bird");
// @ts-expect-error An unknown id is outside the catalogue.
export const missing = codepoints["not-a-crest"];
`,
  );
  execFileSync(
    process.execPath,
    [
      join(root, "node_modules/typescript/bin/tsc"),
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--noUncheckedSideEffectImports",
      "--module",
      "nodenext",
      "--target",
      "es2024",
      "check.ts",
    ],
    { cwd: scratch, stdio: "inherit" },
  );

  await writeFile(join(scratch, "index.html"), '<!doctype html><script type="module" src="./browser.ts"></script>\n');
  await writeFile(join(scratch, "browser.ts"), `import "${metadata.name}";\nimport "${metadata.name}/ligatures.css";\n`);
  await build({
    configFile: false,
    root: scratch,
    base: "./",
    logLevel: "error",
    build: { assetsInlineLimit: 0, minify: false },
  });
  const assets = join(scratch, "dist/assets");
  const built = await readdir(assets);
  const css = built.find((file) => file.endsWith(".css"));
  assert(css, "A consumer build dropped the font CSS");
  const cssText = await readFile(join(assets, css), "utf8");
  const expected = [...files].filter((file) => file.endsWith(".woff2")).length;
  const referenced = [...cssText.matchAll(/url\(["']?\.\/([^"'()]+\.woff2)["']?\)/g)];
  assert.equal(referenced.length, expected, "Bundled CSS must reference every web font");
  for (const [, path] of referenced) assert(path && built.includes(path), `Bundled CSS references a missing font ${path}`);
  console.log(`Packed and installed ${packed.filename}. The exported types, desktop font, CSS and ${expected} web fonts passed.`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
