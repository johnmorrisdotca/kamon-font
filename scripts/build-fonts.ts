import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { MANIFEST, RENAMED_IDS } from "@johnmorrisdotca/kamon-crests/manifest";
import { compress } from "wawoff2";
import { assignCodepoints, mapFile, readCodepoints, unicodeRange, validateCodepoints } from "./codepoint-map.ts";
import { type CrestOutline, FONT_FAMILY, makeFont } from "./font.ts";
import { initCanvasKit, outline } from "./outlines.ts";

const catalogue = MANIFEST.toSorted((a, b) => a.no - b.no);
const output = new URL("../fonts/", import.meta.url);
const skippedFile = new URL("../skipped.json", import.meta.url);

if (process.argv.includes("--assign")) {
  let previous = {};
  try {
    previous = await readCodepoints();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const assigned = assignCodepoints(
    previous,
    catalogue.map(({ id }) => id),
    RENAMED_IDS,
  );
  await writeFile(mapFile, `${JSON.stringify(assigned, null, 2)}\n`);
} else {
  const codepoints = await readCodepoints();
  validateCodepoints(codepoints);
  const skipped: Record<string, string> = JSON.parse(await readFile(skippedFile, "utf8"));
  const kit = await initCanvasKit();
  const crests: CrestOutline[] = [];
  const families = new Map<string, CrestOutline[]>();
  const errors: string[] = [];
  const seenSkips = new Set<string>();
  for (const { id, family } of catalogue) {
    const codepoint = codepoints[id];
    if (codepoint === undefined) throw new Error(`Unassigned crest: ${id}. Run pnpm assign:codepoints.`);

    const { default: svg }: { default: string } = await import(`@johnmorrisdotca/kamon-crests/crests/${id}`);
    let crest: CrestOutline;
    try {
      crest = { id, codepoint, path: outline(kit, svg) };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (skipped[id] === reason) seenSkips.add(id);
      else errors.push(`${id}: ${reason}`);
      continue;
    }
    crests.push(crest);
    const group = families.get(family) ?? [];
    group.push(crest);
    families.set(family, group);
  }
  for (const id of Object.keys(skipped)) {
    if (!seenSkips.has(id)) errors.push(`${id}: the recorded conversion error no longer applies`);
  }
  if (errors.length) throw new Error(`Crest conversion requires review:\n${errors.join("\n")}`);

  await mkdir(output, { recursive: true });
  const otf = makeFont(crests, true);
  const woff2 = await compress(otf);
  await writeFile(new URL("KamonCrests.otf", output), otf);
  await writeFile(new URL("KamonCrests.woff2", output), woff2);
  await writeFile(
    new URL("ligatures.css", output),
    `@font-face {\n  font-family: "${FONT_FAMILY} Names";\n  src: url("./KamonCrests.woff2") format("woff2");\n  font-display: block;\n}\n`,
  );

  const slices = new URL("slices/", output);
  await rm(slices, { recursive: true, force: true });
  await mkdir(slices);
  const css: string[] = [];
  const sizes: number[] = [];
  for (const [family, group] of [...families].sort(([a], [b]) => a.localeCompare(b, "en"))) {
    const filename = `${family}.woff2`;
    const bytes = await compress(makeFont(group, false));
    await writeFile(new URL(filename, slices), bytes);
    css.push(`@font-face {
  font-family: "${FONT_FAMILY}";
  src: url("./slices/${filename}") format("woff2");
  font-display: block;
  unicode-range: ${unicodeRange(group.map(({ codepoint }) => codepoint))};
}`);
    sizes.push(bytes.length);
  }
  await writeFile(new URL("index.css", output), `${css.join("\n\n")}\n`);
  const characters = Object.fromEntries(crests.map(({ id, codepoint }) => [id, { codepoint, character: String.fromCodePoint(codepoint) }]));
  await writeFile(new URL("../src/codepoints.json", import.meta.url), `${JSON.stringify(characters, null, 2)}\n`);

  const average = Math.round(sizes.reduce((total, size) => total + size, 0) / sizes.length);
  console.log(`${crests.length} crests, ${seenSkips.size} skipped. OTF ${otf.length} B; WOFF2 ${woff2.length} B.`);
  console.log(`${sizes.length} WOFF2 slices; largest ${Math.max(...sizes)} B; average ${average} B.`);
}
