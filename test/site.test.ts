import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { expect, test } from "vitest";
import { type Choice, choiceQuery, crestCss, embedCode, htmlSnippet, layout, readChoice, START } from "../demo/choice.ts";
import { filledWords, words } from "../demo/words.ts";
import { familyOutlines } from "../scripts/glyph-paths.ts";
import { zip } from "../scripts/zip.ts";

const known = (id: string) => MANIFEST.some((crest) => crest.id === id);
const full: Choice = {
  crests: ["mitsuba-aoi", "kikyo"],
  text: 'A & "B" <家>',
  place: "left",
  size: 96,
  gap: 20,
  ink: "b3261e",
  paper: "fffdf5",
};
const named = [
  { character: "\uE000", codepoint: 0xe000, label: "Three hollyhock leaves" },
  { character: "\uE001", codepoint: 0xe001, label: 'A "quoted" crest' },
];
const addresses = { cdn: "https://cdn.example/pkg@1.0.0", site: "https://site.example/" };

test("a choice survives its address, and a bad address falls back to the start", () => {
  expect(readChoice(`?${choiceQuery(full)}`, known)).toEqual(full);
  expect(readChoice("", known)).toEqual(START);
  expect(readChoice("?crests=&size=abc&gap=900&ink=red&place=up", known)).toEqual({ ...START, crests: [], gap: 100 });
  expect(readChoice("?crests=nope,kikyo&size=1", known)).toMatchObject({ crests: ["kikyo"], size: 16 });
});

test("the layout puts the words on the chosen side without overlapping the crests", () => {
  for (const place of ["left", "right", "below"] as const) {
    const made = layout({ ...full, place }, 200);
    if (!made.text) throw new Error("no text");
    for (const crest of made.crests) {
      expect(crest.x).toBeGreaterThanOrEqual(0);
      expect(crest.x + full.size).toBeLessThanOrEqual(made.width);
      if (place === "left") expect(crest.x).toBeGreaterThanOrEqual(made.text.x + 200);
      if (place === "right") expect(made.text.x).toBeGreaterThanOrEqual(crest.x + full.size);
      if (place === "below") expect(made.text.y - made.text.size).toBeGreaterThanOrEqual(full.size);
    }
  }
  expect(layout({ ...full, crests: [], text: "" }, 0)).toMatchObject({ width: 1, height: 1, text: null });
});

test("every tab's code carries the choice, with its words and names escaped", () => {
  for (const kind of ["html", "module", "react", "vue", "angular", "svelte", "iframe"] as const) {
    const code = embedCode(kind, full, named, addresses);
    expect(code, kind).toContain(kind === "iframe" ? "embed.html?crests=mitsuba-aoi,kikyo" : "Kamon Crests");
  }
  expect(embedCode("html", full, named, addresses)).toContain(`${addresses.cdn}/fonts/index.css`);
  expect(embedCode("iframe", full, named, { ...addresses, preview: true })).toContain('src="embed.html?');
  expect(htmlSnippet(full, named)).toContain("A &amp; &quot;B&quot; &lt;家&gt;");
  expect(htmlSnippet(full, named)).toContain("A &quot;quoted&quot; crest");
  expect(htmlSnippet({ ...START }, named.slice(0, 1))).not.toContain("color:");
  expect(crestCss(full)).toContain("color: #b3261e;");
});

test("the counts in the pages' words are filled from the data", () => {
  const filled = filledWords({ count: 1234, families: 56, version: "9.8.7" });
  expect(filled.en.aboutWhat).toContain("1,234");
  expect(filled.ja.aboutWhat).toContain("56");
  expect(JSON.stringify(filled)).not.toMatch(/\{(count|families|version)\}/);
  expect(Object.keys(words.ja)).toEqual(Object.keys(words.en));
});

test("each crest's outline is the font's glyph inside a 1,000-unit square", () => {
  const crests = MANIFEST.filter(({ family }) => family === "aoi");
  const paths = familyOutlines(readFileSync("fonts/KamonCrests.otf"), crests).get("aoi") ?? {};
  expect(Object.keys(paths)).toEqual(crests.map(({ id }) => id));
  for (const [id, path] of Object.entries(paths)) {
    const numbers = (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    expect(Math.min(...numbers), id).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers), id).toBeLessThanOrEqual(1000);
    expect(path.startsWith("M") && path.endsWith("Z"), id).toBe(true);
  }
});

test.skipIf(process.platform === "win32")("the web fonts' ZIP opens and holds its files unchanged", () => {
  const folder = mkdtempSync(join(tmpdir(), "kamon-zip-"));
  try {
    const data = Buffer.from("家紋\n".repeat(100));
    writeFileSync(
      join(folder, "a.zip"),
      zip([
        { name: "fonts/index.css", data },
        { name: "LICENSE", data: Buffer.from("MIT") },
      ]),
    );
    execFileSync("unzip", ["-q", "a.zip"], { cwd: folder });
    expect(readFileSync(join(folder, "fonts/index.css"))).toEqual(data);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
