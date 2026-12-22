import opentype, { type Path } from "opentype.js";
import { expect, test } from "vitest";
import { makeFont } from "../scripts/font.ts";
import { initCanvasKit, outline } from "../scripts/outlines.ts";

const kit = await initCanvasKit();
const svg = (body: string, root = "") => `<svg viewBox="0 0 200 200" ${root}>${body}</svg>`;

function contains(path: Path, x: number, y: number): boolean {
  const reconstructed = kit.Path.MakeFromSVGString(path.toPathData(0));
  if (!reconstructed) throw new Error("Malformed generated contour");
  try {
    return reconstructed.contains(x, y);
  } finally {
    reconstructed.delete();
  }
}

test("overlap becomes a continuous boundary and an even-odd opening stays clear", () => {
  const path = outline(
    kit,
    svg(`<path fill-rule="evenodd" d="M20 20H180V180H20Z M60 60H140V140H60Z"/><rect x="100" y="85" width="90" height="30"/>`),
  );
  expect(path.commands.filter(({ type }) => type === "M")).toHaveLength(2);
  expect(path.commands.filter(({ type }) => type === "Z")).toHaveLength(2);
  expect(contains(path, 180, 300)).toBe(true);
  expect(contains(path, 400, 300)).toBe(false);
  expect(contains(path, 600, 300)).toBe(true);
});

test("an inherited round stroke becomes a closed outline with the right bounds", () => {
  const path = outline(
    kit,
    svg(`<g stroke="black" stroke-width="20"><line x1="20" y1="100" x2="180" y2="100"/></g>`, 'fill="none" stroke-linecap="round"'),
  );
  expect(path.getBoundingBox()).toMatchObject({ x1: 95, x2: 905, y1: 255, y2: 345 });
  expect(path.commands.at(-1)).toEqual({ type: "Z" });
  expect(contains(path, 99, 300)).toBe(true);
  expect(contains(path, 99, 260)).toBe(false);
});

test("an open arc closes for filling and keeps its open ends when stroked", () => {
  const path = outline(kit, svg('<path d="M50 100A50 50 0 0 1 150 100" stroke="black" stroke-width="10"/>'));
  expect(contains(path, 500, 400)).toBe(true);
  expect(contains(path, 500, 540)).toBe(true);
  expect(contains(path, 500, 290)).toBe(false);
});

test("a hole that touches the shape around it only at its points keeps one point clear of it", () => {
  const corners = "M100 4l27.71 48h-55.42zM183.14 52l-27.71 48-27.72-48zM183.14 148h-55.43l27.72-48z";
  const others = "M100 196l-27.71-48h55.42zM16.86 148l27.71-48 27.72 48zM16.86 52h55.43l-27.72 48z";
  const path = outline(kit, svg(`<path d="${corners}${others}"/>`));
  expect(path.commands.filter(({ type }) => type === "M")).toHaveLength(2);
  expect(path.commands.filter(({ type }) => type === "L")).toHaveLength(19);
  expect(contains(path, 500, 300)).toBe(false);
});

test("a round hole that touches its surround at every point gains one on a curve", () => {
  const hole = "M100 40A60 60 0 0 1 100 160A60 60 0 0 1 100 40Z";
  const path = outline(kit, svg(`<path fill-rule="evenodd" d="M40 40H160V160H40Z${hole}"/>`));
  const contours = path.toPathData(0).split("Z").filter(Boolean);
  expect(contours).toHaveLength(2);
  expect(contains(path, 500, 300)).toBe(false);
  expect(contains(path, 250, 540)).toBe(true);
});

test("basic SVG geometry and curves survive font serialization", () => {
  const path = outline(
    kit,
    svg(`<circle cx="40" cy="40" r="20"/><ellipse cx="100" cy="100" rx="20" ry="40"/><rect x="140" y="130" width="40" height="40" rx="8"/>
      <polygon points="10,130 35,140 30,170"/><polyline points="55,110 62,140 72,110" fill="none" stroke="black" stroke-width="5"/>`),
  );
  expect(path.commands.filter(({ type }) => type === "M")).toHaveLength(5);
  const bytes = makeFont([{ id: "crest-id", codepoint: 0xe000, path }], false);
  const font = opentype.parse(Uint8Array.from(bytes).buffer);
  expect(font.charToGlyph("\uE000").path.commands).toEqual(path.commands);
});

test("unsupported or empty drawings have explicit conversion errors", () => {
  expect(() => outline(kit, svg("<image />"))).toThrow("Unsupported SVG element");
  expect(() => outline(kit, svg('<path transform="scale(2)" d="M0 0H10V10Z"/>'))).toThrow("Unsupported SVG attribute");
  expect(() => outline(kit, svg('<path fill="#fff" d="M0 0H10V10Z"/>'))).toThrow("Unsupported monochrome SVG paint");
  expect(() => outline(kit, svg('<polygon points="10,10 11"/>'))).toThrow("Malformed SVG polygon points");
  expect(() => outline(kit, svg('<path fill-rule="bad" d="M0 0H10V10Z"/>'))).toThrow("Unsupported fill rule");
  expect(() => outline(kit, '<svg viewBox="0 0 200 100"/>')).toThrow("square SVG viewBox");
  expect(() => outline(kit, svg(""))).toThrow("no filled outline");
});
