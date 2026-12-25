import { readFile } from "node:fs/promises";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { Resvg } from "@resvg/resvg-js";
import opentype from "opentype.js";
import { expect, test } from "vitest";
import { ASCENDER, DRAWING_SIZE, UNITS_PER_EM } from "../scripts/outlines.ts";
import { type CrestId, codepoints } from "../src/codepoints.js";

// Hundreds of fine lines have far more edge than the other crests, so rounding points to the font grid moves more ink.
const DENSE: Record<string, number> = { "suji-iri-mitsu-domoe": 0.013, "mitsu-domoe-basho": 0.013, "kudari-kame": 0.01 };

test("the contours decoded from every desktop glyph match the published SVG", async () => {
  const size = 200;
  const drawing = (size * DRAWING_SIZE) / UNITS_PER_EM;
  const margin = (size - drawing) / 2;
  const baseline = (size * ASCENDER) / UNITS_PER_EM;
  const bytes = await readFile(new URL("../fonts/KamonCrests.otf", import.meta.url));
  const font = opentype.parse(Uint8Array.from(bytes).buffer);
  const options = { font: { loadSystemFonts: false } };
  let largestDifference = 0;
  for (const { id } of MANIFEST) {
    if (!Object.hasOwn(codepoints, id)) continue;
    const { character } = codepoints[id as CrestId];
    const svg = await readFile(new URL(import.meta.resolve(`@johnmorrisdotca/kamon-crests/svg/${id}.svg`)), "utf8");
    const original = new Resvg(svg, { ...options, fitTo: { mode: "width", value: drawing } }).render();
    expect(original.width, id).toBe(drawing);
    expect(original.height, id).toBe(drawing);

    const glyph = font.charToGlyph(character).getPath(0, baseline, size);
    const svgFromFont = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><path d="${glyph.toPathData(3)}"/></svg>`;
    const rendered = new Resvg(svgFromFont, options).render().pixels;
    const reference = original.pixels;
    let difference = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inDrawing = x >= margin && x < margin + drawing && y >= margin && y < margin + drawing;
        const referenceAlpha = inDrawing ? (reference[((y - margin) * drawing + x - margin) * 4 + 3] ?? 0) : 0;
        const glyphAlpha = rendered[(y * size + x) * 4 + 3] ?? 0;
        difference += Math.abs(referenceAlpha - glyphAlpha);
      }
    }
    const mean = difference / (255 * size * size);
    largestDifference = Math.max(largestDifference, mean);
    expect.soft(mean, id).toBeLessThan(DENSE[id] ?? 0.009);
  }
  console.log(`Largest mean alpha difference from the source SVG: ${(largestDifference * 100).toFixed(3)}%.`);
}, 30_000);

// The contours of a glyph never overlap, so a hole wound the same way as its surround is the only thing that can
// make the two fill rules disagree. Too small to move the mean difference much, it is counted pixel by pixel.
test("every desktop glyph fills the same under the nonzero and even-odd rules", async () => {
  const bytes = await readFile(new URL("../fonts/KamonCrests.otf", import.meta.url));
  const font = opentype.parse(Uint8Array.from(bytes).buffer);
  for (const [id, { character }] of Object.entries(codepoints)) {
    const data = font.charToGlyph(character).getPath(0, 320, 400).toPathData(3);
    const [nonzero, evenodd] = ["nonzero", "evenodd"].map(
      (rule) =>
        new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><path fill-rule="${rule}" d="${data}"/></svg>`, {
          font: { loadSystemFonts: false },
        }).render().pixels,
    );
    let different = 0;
    for (let index = 3; index < (nonzero?.length ?? 0); index += 4) {
      if (Math.abs((nonzero?.[index] ?? 0) - (evenodd?.[index] ?? 0)) > 128) different++;
    }
    expect.soft(different, id).toBe(0);
  }
}, 60_000);
