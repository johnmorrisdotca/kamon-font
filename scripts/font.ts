import opentype, { type Glyph, type Path } from "opentype.js";
import { ASCENDER, DESCENDER, UNITS_PER_EM } from "./outlines.ts";

export const FONT_FAMILY = "Kamon Crests";
const CREATED = Date.UTC(2026, 11, 11) / 1000;

export interface CrestOutline {
  id: string;
  codepoint: number;
  path: Path;
}

function glyph(name: string, advanceWidth: number, unicode?: number, path = new opentype.Path()): Glyph {
  return new opentype.Glyph({ name, unicode, advanceWidth, path, leftSideBearing: Math.floor(path.getBoundingBox().x1) });
}

export function makeFont(crests: readonly CrestOutline[], ligatures: boolean): Uint8Array {
  const glyphs = [glyph(".notdef", UNITS_PER_EM), glyph("space", 300, 32)];
  const alphabet = ligatures ? [...new Set(crests.flatMap(({ id }) => [...id]))].sort() : [];
  const indexes = new Map(alphabet.map((letter, index) => [letter, glyphs.length + index]));
  for (const letter of alphabet) {
    const unicode = letter.codePointAt(0);
    if (unicode === undefined) throw new Error("Empty ligature component");
    glyphs.push(glyph(`uni${unicode.toString(16).toUpperCase().padStart(4, "0")}`, 300, unicode));
  }
  for (const { id, codepoint, path } of crests) glyphs.push(glyph(id, UNITS_PER_EM, codepoint, path));
  const font = new opentype.Font({
    familyName: FONT_FAMILY,
    styleName: "Regular",
    fullName: FONT_FAMILY,
    postScriptName: "KamonCrests-Regular",
    manufacturer: "John Morris",
    designer: "John Morris",
    license: "MIT",
    licenseURL: "https://opensource.org/license/mit",
    version: "Version 0.1.0",
    unitsPerEm: UNITS_PER_EM,
    ascender: ASCENDER,
    descender: DESCENDER,
    createdTimestamp: CREATED,
    glyphs,
  });

  const firstCrest = glyphs.length - crests.length;
  if (ligatures) {
    // The published declarations omit the runtime ligature methods.
    const substitution = font.substitution as unknown as {
      addLigature: (feature: string, mapping: { sub: number[]; by: number }, script: string) => void;
    };
    // A crest id can be a prefix of another. Try the longer names first.
    const substitutions = crests.map(({ id }, index) => ({ id, by: firstCrest + index }));
    substitutions.sort((a, b) => b.id.length - a.id.length);
    for (const { id, by } of substitutions) {
      const sub = [...id].map((character) => {
        const index = indexes.get(character);
        if (index === undefined) throw new Error(`No glyph for ligature component ${character}`);
        return index;
      });
      substitution.addLigature("liga", { sub, by }, "DFLT");
    }
  }
  return new Uint8Array(font.toArrayBuffer());
}
