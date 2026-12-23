// What the demo serves beside its pages, made from the built fonts: each crest's outline by family, the web fonts as one ZIP,
// and the codepoint table.
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { familyOutlines } from "./glyph-paths.ts";
import { zip } from "./zip.ts";

const root = new URL("../", import.meta.url);
const output = new URL("demo/public/", root);
await rm(output, { recursive: true, force: true });
await mkdir(new URL("outlines/", output), { recursive: true });

const otf = await readFile(new URL("fonts/KamonCrests.otf", root));
for (const [family, paths] of familyOutlines(otf, MANIFEST))
  await writeFile(new URL(`outlines/${family}.json`, output), JSON.stringify(paths));

const names = [
  "LICENSE",
  "NOTICE.md",
  "codepoints.json",
  "fonts/index.css",
  "fonts/ligatures.css",
  "fonts/KamonCrests.woff2",
  ...(await readdir(new URL("fonts/slices/", root))).sort().map((name) => `fonts/slices/${name}`),
];
const files = await Promise.all(names.map(async (name) => ({ name, data: await readFile(new URL(name, root)) })));
await writeFile(new URL("KamonCrests-web.zip", output), zip(files));
await copyFile(new URL("codepoints.json", root), new URL("codepoints.json", output));
