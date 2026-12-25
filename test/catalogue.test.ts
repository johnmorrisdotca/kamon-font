import { expect, test } from "vitest";
import { catalogue, copyText, findCrests, nearWords } from "../demo/catalogue.ts";

test.each(["mitsuba-aoi", "ＭＩＴＳＵＢＡ　ＡＯＩ", "ミツバアオイ", "三つ葉葵", "Three hollyhock leaves"])(
  "search finds a crest by %s",
  (text) => {
    expect(findCrests(text)[0]?.id).toBe("mitsuba-aoi");
  },
);

test.each([
  ["Bird", "fukura-suzume"],
  ["鳥", "fukura-suzume"],
  ["とり", "fukura-suzume"],
  ["avian", "fukura-suzume"],
  ["geometric shape", "mitsu-uroko"],
  ["図形", "mitsu-uroko"],
])("search finds a crest by its kind: %s", (text, id) => {
  expect(findCrests(text).map((crest) => crest.id)).toContain(id);
});

test("an empty search keeps every glyph and an unknown word finds none", () => {
  expect(findCrests("")).toEqual(catalogue);
  expect(findCrests("qzxvbletch")).toEqual([]);
});

test("copy modes return the encoded character, hex codepoint and a CSS escape", () => {
  const first = catalogue.find(({ id }) => id === "mitsuba-aoi");
  if (!first) throw new Error("Missing mitsuba-aoi from the catalogue");
  expect(copyText(first, "character")).toBe("\uE000");
  expect(copyText(first, "codepoint")).toBe("U+E000");
  expect(copyText(first, "css")).toContain('content: "\\E000"');
});

test.each(["mitsudomoe", "mitudomoe", "mitsu domoe"])("%s finds the triple comma crests however it is spelled", (text) => {
  expect(findCrests(text).map((crest) => crest.id)).toContain("hidari-mitsu-tomoe");
});

test("one sound spelled several ways finds the same crests", () => {
  for (const spellings of [
    ["kikyō", "kikyo", "kikyou", "ききょう"],
    ["tsuru", "turu"],
    ["chō", "cho", "chou"],
    ["jūmonji", "jumonji", "juumonji"],
  ]) {
    const [first, ...rest] = spellings.map((text) => new Set(findCrests(text).map((crest) => crest.id)));
    for (const found of rest) for (const id of first ?? []) expect(found, spellings.join()).toContain(id);
  }
});

test("a crest is found by its code point or its character", () => {
  const [crest] = catalogue;
  if (!crest) throw new Error("no crests");
  const hex = crest.codepoint.toString(16);
  for (const text of [`U+${hex.toUpperCase()}`, hex, crest.character]) expect(findCrests(text)).toEqual([crest]);
});

test("a slip is answered with the nearest of the crests' words", () => {
  for (const [slip, word] of [
    ["buterfly", "butterfly"],
    ["paulonia", "paulownia"],
    ["tomoye", "tomoe"],
    ["mitsu tomoy", "mitsu tomoe"],
  ] as const) {
    expect(nearWords(slip)[0], slip).toBe(word);
    expect(findCrests(word).length, word).toBeGreaterThan(0);
  }
  for (const right of ["kikyou", "mitudomoe", "crane", "kiri", "桐", "きり", "U+E000", "ki", ""])
    expect(nearWords(right), right).toEqual([]);
});
