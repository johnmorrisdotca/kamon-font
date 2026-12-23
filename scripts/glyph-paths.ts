// The outlines of the font's own glyphs, as SVG path data in a 1,000-unit square, grouped by crest family.
import opentype from "opentype.js";
import { ASCENDER, UNITS_PER_EM } from "./outlines.ts";

export function familyOutlines(otf: Uint8Array, crests: readonly { id: string; family: string }[]): Map<string, Record<string, string>> {
  const font = opentype.parse(Uint8Array.from(otf).buffer);
  const glyphs = new Map<string, opentype.Glyph>();
  for (let index = 0; index < font.glyphs.length; index++) {
    const glyph = font.glyphs.get(index);
    if (glyph.name) glyphs.set(glyph.name, glyph);
  }
  const families = new Map<string, Record<string, string>>();
  for (const { id, family } of crests) {
    const glyph = glyphs.get(id);
    if (!glyph) continue;
    const paths = families.get(family) ?? {};
    // The published declarations describe opentype.js 1, whose toPathData took only a number.
    const path = glyph.getPath(0, ASCENDER, UNITS_PER_EM) as unknown as {
      toPathData: (options: { decimalPlaces: number; flipY: boolean; optimize: boolean }) => string;
    };
    // The glyph's contours are closed, but the drawn path leaves the closing commands out.
    paths[id] = `${path.toPathData({ decimalPlaces: 1, flipY: false, optimize: false }).replace(/(?!^)M/g, "ZM")}Z`;
    families.set(family, paths);
  }
  return families;
}
