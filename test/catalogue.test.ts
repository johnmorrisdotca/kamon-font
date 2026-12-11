import { expect, test } from "vitest";
import { catalogue, copyText, searchKey } from "../demo/catalogue.ts";

test("search matches English, kanji, kana and different romanisation styles", () => {
  const first = catalogue.find(({ id }) => id === "mitsuba-aoi");
  expect(first?.search).toContain(searchKey("ＭＩＴＳＵＢＡ　ＡＯＩ"));
  expect(first?.search).toContain(searchKey("ミツバアオイ"));
  expect(first?.search).toContain(searchKey("三つ葉葵"));
  expect(first?.search).toContain(searchKey("Three hollyhock leaves"));
  expect(searchKey("chō")).toBe(searchKey("cho"));
  expect(searchKey("ごさん")).not.toBe(searchKey("こさん"));
});

test("copy modes return the encoded character, hex codepoint and a CSS escape", () => {
  const first = catalogue.find(({ id }) => id === "mitsuba-aoi");
  if (!first) throw new Error("Missing mitsuba-aoi from the catalogue");
  expect(copyText(first, "character")).toBe("\uE000");
  expect(copyText(first, "codepoint")).toBe("U+E000");
  expect(copyText(first, "css")).toContain('content: "\\E000"');
});
