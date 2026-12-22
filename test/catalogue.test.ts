import { expect, test } from "vitest";
import { catalogue, copyText, findCrests } from "../demo/catalogue.ts";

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
