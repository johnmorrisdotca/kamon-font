import { expect, test } from "vitest";
import { fileName, type Picture, pdfOf, pdfPath, svgOf } from "../demo/picture.ts";

const picture: Picture = {
  width: 200,
  height: 100,
  paper: "",
  ink: "14110f",
  title: "家紋 <A>",
  glyphs: [
    { path: "M0 0L1000 0Q1000 1000 0 1000Z", x: 0, y: 0, size: 100 },
    { path: "M0 0C1 2 3 4 5 6Z", x: 100, y: 0, size: 100 },
  ],
};

test("a quadratic curve becomes the same curve as a cubic one", () => {
  expect(pdfPath("M0 0Q30 60 90-3Z")).toBe("0 0 m\n20 40 50 39 90 -3 c\nh");
});

test("a PDF is one page the size of the picture, with its paths, its title and a true table of offsets", () => {
  const file = pdfOf(picture);
  expect(file.startsWith("%PDF-1.4\n")).toBe(true);
  expect(file).toContain("/MediaBox [0 0 150 75]");
  expect(file.match(/\nf Q/g)).toHaveLength(2);
  expect(file).not.toContain(" re f");
  expect(file).toContain("/Title <FEFF5bb67d0b0020003c0041003e>");
  const offsets = [...file.matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]));
  expect(offsets.map((offset) => file.slice(offset, offset + 7))).toEqual(["1 0 obj", "2 0 obj", "3 0 obj", "4 0 obj", "5 0 obj"]);
  expect(file.slice(Number(/startxref\n(\d+)/.exec(file)?.[1]), undefined).startsWith("xref")).toBe(true);
  expect(pdfOf({ ...picture, paper: "101d29" })).toContain(" rg 0 0 200 100 re f");
});

test("an SVG carries its words as its title, and a background only when there is paper", () => {
  expect(svgOf(picture)).toContain("<title>家紋 &lt;A&gt;</title>");
  expect(svgOf(picture)).not.toContain("<rect");
  expect(svgOf({ ...picture, paper: "fffdf5" })).toContain('fill="#fffdf5"');
});

test("a file is named for the font, the weight and the words", () => {
  expect(fileName(["mitsuba-aoi", "kikyo"], "pdf")).toBe("kamon-font-regular-mitsuba-aoi-kikyo.pdf");
  expect(fileName(["家紋"], "png")).toBe("kamon-font-regular-words.png");
});
