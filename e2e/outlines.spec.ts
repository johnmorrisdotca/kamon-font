import { readFile } from "node:fs/promises";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { expect, test } from "@playwright/test";
import { ASCENDER, DRAWING_SIZE, UNITS_PER_EM } from "../scripts/outlines.ts";
import { type CrestId, codepoints } from "../src/codepoints.js";

test("the web font agrees pixel by pixel with one SVG from every family and a sample of other crests", async ({ page }) => {
  const ids = new Set<string>();
  const families = new Set<string>();
  for (const { family, id } of MANIFEST) {
    if (families.has(family) || !(id in codepoints)) continue;
    ids.add(id);
    families.add(family);
  }
  for (const entry of MANIFEST.filter((_, index) => index % 41 === 0)) {
    if (entry.id in codepoints) ids.add(entry.id);
  }
  // Closely spaced arcs in these crests previously lost openings in the outline union.
  for (const id of ["kinoshita-guruma", "tomoe-shichiyo", "itakura-tomoe"]) {
    if (id in codepoints) ids.add(id);
  }
  const samples = await Promise.all(
    [...ids].map(async (id) => {
      const svg = await readFile(new URL(import.meta.resolve(`@johnmorrisdotca/kamon-crests/svg/${id}.svg`)), "utf8");
      return { id, svg, character: codepoints[id as CrestId].character };
    }),
  );
  await page.goto("/?lang=en&theme=light");
  const errors = await page.evaluate(
    async ({ samples, drawingRatio, ascentRatio }) => {
      // Use enough pixels to distinguish an outline error from edge antialiasing.
      const size = 400;
      const drawing = size * drawingRatio;
      const margin = (size - drawing) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Canvas has no 2D context");
      function pixels(draw: () => void): Uint8ClampedArray {
        if (!ctx) throw new Error("Canvas has no 2D context");
        ctx.clearRect(0, 0, size, size);
        draw();
        return ctx.getImageData(0, 0, size, size).data;
      }
      function difference(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
        let delta = 0;
        for (let index = 3; index < a.length; index += 4) delta += Math.abs((a[index] ?? 0) - (b[index] ?? 0));
        return delta / (size * size * 255);
      }
      const results: { id: string; slice: number; full: number; ligature: number }[] = [];
      const sliced = `${size}px "Kamon Crests"`;
      const full = `${size}px "Kamon Crests Names"`;
      await document.fonts.load(sliced, samples.map(({ character }) => character).join(""));
      await document.fonts.load(full, "mitsuba-aoi");
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "black";
      for (const { id, svg, character } of samples) {
        const image = new Image();
        // Rasterize the SVG at its final size so the reference edges are sampled once.
        const sizedSvg = svg.replace("<svg ", `<svg width="${drawing}" height="${drawing}" `);
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sizedSvg)}`;
        await image.decode();
        const reference = pixels(() => ctx.drawImage(image, margin, margin, drawing, drawing));
        ctx.font = sliced;
        const slicePixels = pixels(() => ctx.fillText(character, 0, size * ascentRatio));
        ctx.font = full;
        const fullPixels = pixels(() => ctx.fillText(character, 0, size * ascentRatio));
        const ligaturePixels = pixels(() => ctx.fillText(id, 0, size * ascentRatio));
        results.push({
          id,
          slice: difference(reference, slicePixels),
          full: difference(reference, fullPixels),
          ligature: difference(fullPixels, ligaturePixels),
        });
      }
      return results;
    },
    { samples, drawingRatio: DRAWING_SIZE / UNITS_PER_EM, ascentRatio: ASCENDER / UNITS_PER_EM },
  );
  const htmlLength = new Set(MANIFEST.filter(({ id }) => id in codepoints).map(({ family }) => family)).size;
  expect(families.size).toBe(htmlLength);
  const largestDifference = Math.max(...errors.map(({ slice, full }) => Math.max(slice, full)));
  console.log(`Largest mean alpha difference from the source SVG: ${(largestDifference * 100).toFixed(3)}%.`);
  for (const { id, slice, full, ligature } of errors) {
    expect.soft(slice, `${id} sliced SVG difference`).toBeLessThan(0.009);
    expect.soft(full, `${id} full SVG difference`).toBeLessThan(0.009);
    expect.soft(ligature, `${id} ligature difference`).toBe(0);
  }
});
