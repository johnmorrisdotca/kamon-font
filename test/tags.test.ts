import { expect, test } from "vitest";
import { catalogue, findCrests, searchKey } from "../demo/catalogue.ts";
import { TAGS, codepoints, facets } from "../src/codepoints.js";
import characters from "../src/codepoints.json" with { type: "json" };

test("the bilingual vocabulary is unique, complete and has valid parent chains", () => {
  const byId = new Map(TAGS.map((tag) => [tag.id, tag]));
  expect(byId.size).toBe(TAGS.length);
  for (const { id, en, ja, reading, parent, search } of TAGS) {
    expect(id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
    expect(en.trim()).not.toBe("");
    expect(ja).toMatch(/[\p{Script=Han}\p{Script=Hiragana}]/u);
    expect(reading).toMatch(/^[\p{Script=Hiragana}ー]+$/u);
    for (const terms of [search.en, search.ja]) {
      expect(terms.length).toBeGreaterThan(0);
      expect(terms.every((term) => term.trim().length > 0)).toBe(true);
    }
    const seen = new Set([id]);
    for (let ancestor = parent; ancestor !== undefined; ancestor = byId.get(ancestor)?.parent) {
      expect(byId.has(ancestor)).toBe(true);
      expect(seen.has(ancestor)).toBe(false);
      seen.add(ancestor);
    }
  }
});

test("every glyph has sorted, inherited tags and every tag counts available glyphs", () => {
  const byId = new Map(TAGS.map((tag) => [tag.id, tag]));
  expect(codepoints).toEqual(characters);
  expect(catalogue.map(({ id }) => id).sort()).toEqual(Object.keys(codepoints).sort());
  for (const crest of catalogue) {
    expect(crest.tags.length, crest.id).toBeGreaterThan(0);
    expect(crest.tags, crest.id).toEqual([...new Set(crest.tags)].sort());
    for (const id of crest.tags) {
      const tag = byId.get(id);
      expect(tag, id).toBeDefined();
      if (tag?.parent) expect(crest.tags).toContain(tag.parent);
    }
  }
  const counts = facets().tags;
  for (const { id } of TAGS) {
    const matching = findCrests({ tag: id });
    expect(matching.length, id).toBeGreaterThan(0);
    expect(counts[id], id).toBe(matching.length);
  }
});

test.each([
  ["Bird", "fukura-suzume"],
  ["鳥", "fukura-suzume"],
  ["とり", "fukura-suzume"],
  ["トリ", "fukura-suzume"],
  ["avian", "fukura-suzume"],
  ["geometric shape", "mitsu-uroko"],
  ["geometric-shape", "mitsu-uroko"],
  ["geometry", "mitsu-uroko"],
  ["図形", "mitsu-uroko"],
  ["ずけい", "mitsu-uroko"],
])("finds a representative glyph for %s", (text, id) => {
  expect(findCrests({ text }).map((crest) => crest.id)).toContain(id);
});

test("exact crest names and IDs lead, and tag matches put base forms first", () => {
  for (const text of ["mitsuba-aoi", "Three hollyhock leaves"]) {
    expect(findCrests({ text })[0]?.id).toBe("mitsuba-aoi");
  }
  const birds = findCrests({ text: "avian" });
  expect(birds.every(({ search }) => !search.includes(searchKey("avian")))).toBe(true);
  const firstVariant = birds.findIndex(({ variantKind }) => variantKind !== "base");
  expect(firstVariant).toBeGreaterThan(0);
  expect(birds.slice(firstVariant).some(({ variantKind }) => variantKind === "base")).toBe(false);
});

test("combines text with any selected tag and counts each matching glyph once", () => {
  const birds = findCrests({ text: "Bird", tag: ["animal", "bird"] });
  expect(birds).toEqual(findCrests({ text: "Bird", tag: "bird" }));
  expect(facets(birds).tags).toMatchObject({ animal: birds.length, bird: birds.length });
  expect(findCrests({ text: "Bird", tag: "grain" })).toEqual([]);
  expect(findCrests({ text: "qzxvbletch" })).toEqual([]);
  expect(findCrests({ tag: [] })).toEqual([]);
  expect(findCrests({ text: "   " })).toBe(catalogue);
});
