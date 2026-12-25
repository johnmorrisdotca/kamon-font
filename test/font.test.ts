import { readdir, readFile, stat } from "node:fs/promises";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { Blob, Face, Buffer as ShapeBuffer, Font as ShapeFont, shape } from "harfbuzzjs";
import opentype, { type Font, type PathCommand } from "opentype.js";
import { beforeAll, expect, test } from "vitest";
import { decompress } from "wawoff2";
import { FONT_FAMILY } from "../scripts/font.ts";
import { ASCENDER, DESCENDER, UNITS_PER_EM } from "../scripts/outlines.ts";
import skips from "../skipped.json" with { type: "json" };
import { type CrestId, codepoints } from "../src/codepoints.js";

const fonts = new URL("../fonts/", import.meta.url);
const skipped: Record<string, string> = skips;
const crests = MANIFEST.filter(({ id }) => !Object.hasOwn(skipped, id));
const latin = new Set(crests.flatMap(({ id }) => [...id]));

let desktop: Font;
let web: Font;
let bytes: Uint8Array;

function openFont(input: Uint8Array): Font {
  return opentype.parse(Uint8Array.from(input).buffer);
}

beforeAll(async () => {
  bytes = await readFile(new URL("KamonCrests.otf", fonts));
  desktop = openFont(bytes);
  web = openFont(await decompress(await readFile(new URL("KamonCrests.woff2", fonts))));
});

type Point = [number, number];
const cross = ([ax, ay]: Point, [bx, by]: Point) => ax * by - ay * bx;

function contourAreas(commands: readonly PathCommand[]): number[] {
  const areas: number[] = [];
  let first: Point | undefined;
  let current: Point = [0, 0];
  let area = 0;
  for (const command of commands) {
    if (command.type === "M") {
      if (first) throw new Error("The previous contour is open");
      first = [command.x, command.y];
      current = first;
    } else if (command.type === "Z") {
      if (!first) throw new Error("A contour closed without opening");
      areas.push(area + 10 * cross(current, first));
      area = 0;
      first = undefined;
    } else {
      if (!first) throw new Error("Outline edge without a start");
      const end: Point = [command.x, command.y];
      if (command.type === "C") {
        const a: Point = [command.x1, command.y1];
        const b: Point = [command.x2, command.y2];
        area +=
          6 * cross(current, a) + 3 * cross(current, b) + cross(current, end) + 3 * cross(a, b) + 3 * cross(a, end) + 6 * cross(b, end);
      } else if (command.type === "L") area += 10 * cross(current, end);
      else throw new Error("Unexpected non-cubic CFF curve");
      current = end;
    }
  }
  if (first) throw new Error("The last contour is open");
  return areas;
}

test("both full fonts open, cover the pinned manifest, and expose the expected metrics and names", () => {
  expect(Object.keys(codepoints)).toHaveLength(crests.length);
  for (const [id, reason] of Object.entries(skipped)) {
    expect(MANIFEST.some((entry) => entry.id === id)).toBe(true);
    expect(reason.trim(), id).not.toBe("");
    expect(Object.hasOwn(codepoints, id)).toBe(false);
  }

  for (const font of [desktop, web]) {
    expect(font.getEnglishName("fontFamily")).toBe(FONT_FAMILY);
    expect(font.getEnglishName("postScriptName")).toBe("KamonCrests-Regular");
    expect(font.unitsPerEm).toBe(UNITS_PER_EM);
    expect(font.ascender).toBe(ASCENDER);
    expect(font.descender).toBe(DESCENDER);
    expect(font.glyphs.length).toBe(crests.length + latin.size + 2);
    expect(font.glyphs.get(0).name).toBe(".notdef");
    for (const { id } of crests) {
      const { character, codepoint } = codepoints[id as CrestId];
      const glyph = font.charToGlyph(character);
      expect(glyph.name, id).toBe(id);
      expect(glyph.unicode, id).toBe(codepoint);
      expect(glyph.advanceWidth, id).toBe(UNITS_PER_EM);
      expect(glyph.leftSideBearing, id).toBe(Math.floor(glyph.getBoundingBox().x1));
    }
    for (const character of latin) {
      expect(font.charToGlyph(character).path.commands, character).toEqual([]);
    }
  }
});

test("each crest has closed nonzero contours within the em box", () => {
  for (const { id } of crests) {
    const glyph = desktop.charToGlyph(codepoints[id as CrestId].character);
    const areas = contourAreas(glyph.path.commands);
    expect(areas.length, id).toBeGreaterThan(0);
    expect(
      areas.every((area) => area !== 0),
      id,
    ).toBe(true);
    expect(
      areas.reduce((total, area) => total + area, 0),
      id,
    ).toBeGreaterThan(0);
    const bounds = glyph.getBoundingBox();
    expect(bounds.x1, id).toBeGreaterThanOrEqual(0);
    expect(bounds.x2, id).toBeLessThanOrEqual(UNITS_PER_EM);
    expect(bounds.y1, id).toBeGreaterThanOrEqual(DESCENDER);
    expect(bounds.y2, id).toBeLessThanOrEqual(ASCENDER);
  }
});

function contourPoints(commands: readonly PathCommand[]): { onCurve: Point[]; boundary: [Point, Point][] }[] {
  const contours: { onCurve: Point[]; boundary: [Point, Point][] }[] = [];
  let onCurve: Point[] = [];
  let boundary: [Point, Point][] = [];
  let current: Point = [0, 0];
  for (const command of commands) {
    if (command.type === "Z") {
      boundary.push([current, onCurve[0] ?? current]);
      contours.push({ onCurve, boundary });
      onCurve = [];
      boundary = [];
      continue;
    }
    const end: Point = [command.x, command.y];
    if (command.type === "C") {
      const from = current;
      const at = (t: number): Point => {
        const u = 1 - t;
        const mix = (axis: 0 | 1, a: number, b: number) => u ** 3 * from[axis] + 3 * u * u * t * a + 3 * u * t * t * b + t ** 3 * end[axis];
        return [mix(0, command.x1, command.x2), mix(1, command.y1, command.y2)];
      };
      for (let step = 0; step < 16; step++) boundary.push([at(step / 16), at((step + 1) / 16)]);
    } else if (command.type === "L") boundary.push([current, end]);
    onCurve.push(end);
    current = end;
  }
  return contours;
}

function segmentDistance([x, y]: Point, [[ax, ay], [bx, by]]: [Point, Point]): number {
  const dx = bx - ax;
  const dy = by - ay;
  const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - along * dx, y - ay - along * dy);
}

const area = (boundary: readonly [Point, Point][]) => Math.abs(boundary.reduce((sum, [a, b]) => sum + cross(a, b), 0)) / 2;

// CoreText, so Safari and every Mac app, reads each contour's nesting from its on-curve points and fills a hole
// whose points all touch the contour around it. The renderers on the other systems do not show this.
test("every contour has an on-curve point clear of the other contours", () => {
  for (const { id } of crests) {
    const contours = contourPoints(desktop.charToGlyph(codepoints[id as CrestId].character).path.commands);
    const touching = contours.filter(
      ({ onCurve, boundary: own }, index) =>
        // Slivers under 20 square units are left over from the union and too small to see either way.
        area(own) >= 20 &&
        !onCurve.some((point) =>
          contours.every(({ boundary }, other) => other === index || boundary.every((segment) => segmentDistance(point, segment) > 1)),
        ),
    );
    expect.soft(touching.length, id).toBe(0);
  }
}, 60_000);

test("the real shaping engine resolves every crest ID to its encoded glyph", () => {
  const font = new ShapeFont(new Face(new Blob(bytes), 0));
  for (const { id } of crests) {
    const buffer = new ShapeBuffer();
    buffer.addText(id);
    buffer.guessSegmentProperties();
    shape(font, buffer);
    const glyph = desktop.charToGlyph(codepoints[id as CrestId].character);
    expect(
      buffer.getGlyphInfos().map(({ codepoint }) => codepoint),
      id,
    ).toEqual([glyph.index]);
    expect(
      buffer.getGlyphPositions().map(({ xAdvance }) => xAdvance),
      id,
    ).toEqual([UNITS_PER_EM]);
  }
});

test("the slice CSS covers each glyph once and each slice contains exactly its family", async () => {
  const css = await readFile(new URL("index.css", fonts), "utf8");
  const filenames = await readdir(new URL("slices/", fonts));
  const byFamily = Map.groupBy(crests, ({ family }) => family);
  expect(filenames.toSorted()).toEqual([...byFamily.keys()].map((family) => `${family}.woff2`).toSorted());
  const mapped: number[] = [];
  const faces = [...css.matchAll(/src: url\("\.\/slices\/([^"]+)"\).*?unicode-range: ([^;]+);/gs)];
  expect(faces).toHaveLength(byFamily.size);
  for (const [, filename, ranges] of faces) {
    if (!filename || !ranges) throw new Error("Missing slice filename or CSS range");
    const slice = openFont(await decompress(await readFile(new URL(`slices/${filename}`, fonts))));
    const family = byFamily.get(filename.replace(/\.woff2$/, ""));
    if (!family) throw new Error(`Unexpected font slice ${filename}`);
    const expected = family.map(({ id }) => codepoints[id as CrestId].codepoint).toSorted((a, b) => a - b);
    const actual = ranges.split(", ").flatMap((range) => {
      const [first, last = first] = range.slice(2).split("-");
      const start = Number.parseInt(first ?? "", 16);
      const end = Number.parseInt(last ?? "", 16);
      return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
    });
    expect(actual, filename).toEqual(expected);
    expect(slice.glyphs.length, filename).toBe(expected.length + 2);
    expect(
      actual.map((point) => slice.charToGlyph(String.fromCodePoint(point)).unicode),
      filename,
    ).toEqual(expected);
    mapped.push(...actual);
  }
  expect(new Set(mapped).size).toBe(crests.length);
  expect((await stat(new URL("KamonCrests.woff2", fonts))).size).toBeLessThanOrEqual(1_500_000);
});
