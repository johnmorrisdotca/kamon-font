import CanvasKitModule, { type CanvasKit, type CanvasKitInitOptions, type Path as SkPath } from "canvaskit-wasm";
import opentype, { type Path } from "opentype.js";
import { SaxesParser } from "saxes";

// The Node entry is the initializer itself. Its CommonJS declaration describes a default property.
export const initCanvasKit = CanvasKitModule as unknown as (options?: CanvasKitInitOptions) => Promise<CanvasKit>;

export const UNITS_PER_EM = 1000;
export const ASCENDER = 800;
export const DESCENDER = -200;
export const DRAWING_SIZE = 900;

const paintAttributes = new Set(["fill", "fill-rule", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit"]);
const geometryAttributes: Record<string, readonly string[]> = {
  svg: ["xmlns", "viewBox"],
  g: [],
  path: ["d"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  rect: ["x", "y", "width", "height", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  polyline: ["points"],
  polygon: ["points"],
};

function number(value: string | undefined, fallback = 0): number {
  const parsed = value === undefined ? fallback : Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`Invalid SVG number: ${value}`);
  return parsed;
}

function shape(kit: CanvasKit, tag: string, attrs: Record<string, string>): SkPath | null {
  if (tag === "path") {
    if (!attrs.d) throw new Error("SVG path has no data");
    return kit.Path.MakeFromSVGString(attrs.d);
  }

  const builder = new kit.PathBuilder();
  try {
    const n = (key: string) => number(attrs[key]);
    switch (tag) {
      case "circle":
        builder.addCircle(n("cx"), n("cy"), n("r"));
        break;
      case "ellipse":
        builder.addOval(kit.LTRBRect(n("cx") - n("rx"), n("cy") - n("ry"), n("cx") + n("rx"), n("cy") + n("ry")));
        break;
      case "rect": {
        const rect = kit.XYWHRect(n("x"), n("y"), n("width"), n("height"));
        const rx = Math.min(number(attrs.rx ?? attrs.ry), n("width") / 2);
        const ry = Math.min(number(attrs.ry ?? attrs.rx), n("height") / 2);
        if (rx && ry) builder.addRRect(kit.RRectXY(rect, rx, ry));
        else builder.addRect(rect);
        break;
      }
      case "line":
        builder.moveTo(n("x1"), n("y1")).lineTo(n("x2"), n("y2"));
        break;
      case "polyline":
      case "polygon": {
        const points =
          attrs.points
            ?.trim()
            .split(/[\s,]+/)
            .map((point) => number(point)) ?? [];
        if (points.length < 4 || points.length % 2 !== 0) throw new Error("Malformed SVG polygon points");
        if (tag === "polygon") builder.addPolygon(points, true);
        else {
          const [x = 0, y = 0, ...rest] = points;
          builder.moveTo(x, y);
          for (let index = 0; index < rest.length; index += 2) builder.lineTo(rest[index] ?? 0, rest[index + 1] ?? 0);
        }
        break;
      }
    }
    return builder.detach();
  } finally {
    builder.delete();
  }
}

function visiblePaint(value: string): boolean {
  if (value === "none") return false;
  if (["currentColor", "black", "#000", "#000000"].includes(value)) return true;
  throw new Error(`Unsupported monochrome SVG paint: ${value}`);
}

/** Converts the pinned SVG vocabulary into one monochrome outline in font coordinates. */
export function outline(kit: CanvasKit, svg: string): Path {
  const parser = new SaxesParser();
  const styles: Record<string, string>[] = [];
  let merged = new kit.Path();
  let viewBox: [x: number, y: number, size: number] | undefined;

  function union(path: SkPath): void {
    if (path.isEmpty()) return;
    const result = kit.Path.MakeFromOp(merged, path, kit.PathOp.Union);
    if (!result) throw new Error("Could not combine SVG shapes");
    merged.delete();
    merged = result;
  }

  parser.on("doctype", () => {
    throw new Error("Unexpected SVG document type");
  });
  parser.on("opentag", ({ name, attributes }) => {
    if (!Object.hasOwn(geometryAttributes, name)) throw new Error(`Unsupported SVG element: ${name}`);
    for (const attr of Object.keys(attributes)) {
      if (!geometryAttributes[name]?.includes(attr) && !paintAttributes.has(attr)) throw new Error(`Unsupported SVG attribute: ${attr}`);
    }
    const style = { ...styles.at(-1) };
    for (const [key, value] of Object.entries(attributes)) {
      if (paintAttributes.has(key)) style[key] = value;
    }
    styles.push(style);

    if (name === "svg") {
      if (styles.length !== 1) throw new Error("Unexpected nested SVG");
      const dimensions =
        attributes.viewBox
          ?.trim()
          .split(/[\s,]+/)
          .map((value) => number(value)) ?? [];
      const [x, y, width, height] = dimensions;
      if (x === undefined || y === undefined || width === undefined || width <= 0 || width !== height || dimensions.length !== 4) {
        throw new Error("The crest does not have a square SVG viewBox");
      }
      viewBox = [x, y, width];
      return;
    }
    if (!viewBox) throw new Error("The crest does not have a square SVG viewBox");
    if (name === "g") return;

    const path = shape(kit, name, attributes);
    if (!path) throw new Error("Could not parse SVG shape");
    try {
      if (visiblePaint(style.fill ?? "black") && name !== "line") {
        const rule = style["fill-rule"] ?? "nonzero";
        if (rule !== "nonzero" && rule !== "evenodd") throw new Error(`Unsupported fill rule: ${rule}`);
        path.setFillType(rule === "evenodd" ? kit.FillType.EvenOdd : kit.FillType.Winding);
        if (attributes.d && /[Aa]/.test(attributes.d)) {
          // Close SVG fill contours and approximate their rational arcs before
          // PathOps, which can lose openings where conics nearly coincide.
          const cubic = cubicFill(kit, path, viewBox[2] / (2 * DRAWING_SIZE));
          try {
            union(cubic);
          } finally {
            cubic.delete();
          }
        } else {
          union(path);
        }
      }

      const width = number(style["stroke-width"], 1);
      if (visiblePaint(style.stroke ?? "none") && width > 0) {
        const cap = { butt: kit.StrokeCap.Butt, round: kit.StrokeCap.Round, square: kit.StrokeCap.Square }[
          (style["stroke-linecap"] ?? "butt") as "butt" | "round" | "square"
        ];
        const join = { miter: kit.StrokeJoin.Miter, round: kit.StrokeJoin.Round, bevel: kit.StrokeJoin.Bevel }[
          (style["stroke-linejoin"] ?? "miter") as "miter" | "round" | "bevel"
        ];
        if (!cap || !join) throw new Error("Unsupported SVG stroke cap or join");
        const stroke = path.makeStroked({ width, cap, join, miter_limit: number(style["stroke-miterlimit"], 4), precision: 3 });
        if (!stroke) throw new Error("Could not expand SVG stroke");
        try {
          union(stroke);
        } finally {
          stroke.delete();
        }
      }
    } finally {
      path.delete();
    }
  });
  parser.on("closetag", () => {
    styles.pop();
  });

  try {
    parser.write(svg).close();
    if (!viewBox) throw new Error("The crest does not have a square SVG viewBox");
    const [x, y, width] = viewBox;
    if (merged.isEmpty()) throw new Error("The crest has no filled outline");

    const builder = new kit.PathBuilder(merged);
    builder.setFillType(merged.getFillType());
    const scale = DRAWING_SIZE / width;
    const margin = (UNITS_PER_EM - DRAWING_SIZE) / 2;
    let transformed: SkPath;
    try {
      builder.transform(scale, 0, margin - x * scale, 0, -scale, ASCENDER - margin + y * scale, 0, 0, 1);
      transformed = builder.detach();
    } finally {
      builder.delete();
    }

    try {
      return toFontPath(kit, transformed);
    } finally {
      transformed.delete();
    }
  } finally {
    merged.delete();
  }
}

type Point = [number, number];
type Edge = { start: Point; end: Point; controls?: [Point, Point] };

const cross = ([ax, ay]: Point, [bx, by]: Point): number => ax * by - ay * bx;
const round = ([x, y]: Point): Point => [Math.round(x), Math.round(y)];

function cubicArea(start: Point, [a, b]: [Point, Point], end: Point): number {
  // Ten times the integral of x dy − y dx along a cubic Bézier.
  return 6 * cross(start, a) + 3 * cross(start, b) + cross(start, end) + 3 * cross(a, b) + 3 * cross(a, end) + 6 * cross(b, end);
}

function orient(ink: SkPath, edges: readonly Edge[]): boolean | undefined {
  // Probe long edges first: beside a tiny one, both probes can cross a neighbouring boundary and reverse the answer.
  const span = ({ start, end }: Edge) => Math.hypot(end[0] - start[0], end[1] - start[1]);
  for (const { start, end, controls } of edges.toSorted((a, b) => span(b) - span(a))) {
    const a = controls?.[0] ?? start;
    const b = controls?.[1] ?? end;
    const x = (start[0] + 3 * a[0] + 3 * b[0] + end[0]) / 8;
    const y = (start[1] + 3 * a[1] + 3 * b[1] + end[1]) / 8;
    const tangentX = end[0] + b[0] - a[0] - start[0];
    const tangentY = end[1] + b[1] - a[1] - start[1];
    const length = Math.hypot(tangentX, tangentY);
    if (length < 0.02) continue;
    for (const distance of [0.02, 0.005, 0.08, 0.25]) {
      const dx = (-tangentY / length) * distance;
      const dy = (tangentX / length) * distance;
      const left = ink.contains(x + dx, y + dy);
      const right = ink.contains(x - dx, y - dy);
      if (left !== right) return left;
    }
  }
  return undefined;
}

// Twenty times the signed area of the contour as the font stores it.
function contourArea(edges: readonly Edge[]): number {
  const first = edges[0];
  const last = edges.at(-1);
  if (!first || !last) return 0;
  return (
    edges.reduce(
      (sum, { start, end, controls }) =>
        sum +
        (controls ? cubicArea(round(start), [round(controls[0]), round(controls[1])], round(end)) : 10 * cross(round(start), round(end))),
      0,
    ) +
    10 * cross(round(last.end), round(first.start))
  );
}

function addContour(path: Path, ink: SkPath, edges: Edge[]): void {
  const first = edges[0];
  const last = edges.at(-1);
  if (!first || !last) return;
  const area = contourArea(edges);
  if (area === 0) return;

  // Type 2 outlines keep ink to the left in the font's y-up coordinates.
  // Probe both sides of a boundary rather than guessing from nested bounds.
  const inkOnLeft = orient(ink, edges);
  if (inkOnLeft === undefined) throw new Error("Could not establish the winding of a contour");

  path.moveTo(...round(inkOnLeft ? first.start : last.end));
  for (const { start, end, controls } of inkOnLeft ? edges : edges.reverse()) {
    const destination = round(inkOnLeft ? end : start);
    if (controls) {
      const [a, b] = controls;
      path.curveTo(...round(inkOnLeft ? a : b), ...round(inkOnLeft ? b : a), ...destination);
    } else {
      path.lineTo(...destination);
    }
  }
  path.close();
}

function interpolate(start: Point, end: Point, fraction: number): Point {
  return [start[0] + fraction * (end[0] - start[0]), start[1] + fraction * (end[1] - start[1])];
}

function addConic(edges: Edge[], start: Point, control: Point, end: Point, weight: number, tolerance: number): void {
  if (weight <= 0) throw new Error("Invalid SVG conic weight");

  // Match the conic's endpoints, tangents and midpoint. Split high-curvature
  // conics in homogeneous coordinates before approximating them with a cubic.
  const leg = Math.max(Math.hypot(control[0] - start[0], control[1] - start[1]), Math.hypot(control[0] - end[0], control[1] - end[1]));
  if (leg * (1 - weight) ** 2 > tolerance) {
    const fraction = weight / (1 + weight);
    const left = interpolate(start, control, fraction);
    const right = interpolate(end, control, fraction);
    const middle = interpolate(left, right, 0.5);
    const halfWeight = Math.sqrt((1 + weight) / 2);
    addConic(edges, start, left, middle, halfWeight, tolerance);
    addConic(edges, middle, right, end, halfWeight, tolerance);
    return;
  }
  const fraction = (4 * weight) / (3 * (1 + weight));
  edges.push({ start, end, controls: [interpolate(start, control, fraction), interpolate(end, control, fraction)] });
}

function* cubicContours(kit: CanvasKit, ink: SkPath, conicTolerance: number): Generator<Edge[]> {
  const commands = ink.toCmds();
  let index = 0;
  let edges: Edge[] = [];
  let point: Point = [0, 0];
  const next = () => {
    const value = commands[index++];
    if (value === undefined || !Number.isFinite(value)) throw new Error("Missing outline coordinate");
    return value;
  };
  const readPoint = (): Point => [next(), next()];
  while (index < commands.length) {
    const verb = next();
    switch (verb) {
      case kit.MOVE_VERB:
        if (edges.length) yield edges;
        edges = [];
        point = readPoint();
        break;
      case kit.LINE_VERB: {
        const end = readPoint();
        edges.push({ start: point, end });
        point = end;
        break;
      }
      case kit.QUAD_VERB: {
        const [x, y] = readPoint();
        const end = readPoint();
        edges.push({
          start: point,
          end,
          controls: [
            [(point[0] + 2 * x) / 3, (point[1] + 2 * y) / 3],
            [(end[0] + 2 * x) / 3, (end[1] + 2 * y) / 3],
          ],
        });
        point = end;
        break;
      }
      case kit.CONIC_VERB: {
        const control = readPoint();
        const end = readPoint();
        addConic(edges, point, control, end, next(), conicTolerance);
        point = end;
        break;
      }
      case kit.CUBIC_VERB: {
        const controls: [Point, Point] = [readPoint(), readPoint()];
        const end = readPoint();
        edges.push({ start: point, end, controls });
        point = end;
        break;
      }
      case kit.CLOSE_VERB:
        if (edges.length) yield edges;
        edges = [];
        break;
      default:
        throw new Error(`Unsupported outline verb: ${verb}`);
    }
  }
  if (edges.length) yield edges;
}

function cubicFill(kit: CanvasKit, original: SkPath, conicTolerance: number): SkPath {
  const builder = new kit.PathBuilder();
  try {
    builder.setFillType(original.getFillType());
    for (const edges of cubicContours(kit, original, conicTolerance)) {
      const first = edges[0];
      if (!first) continue;
      builder.moveTo(...first.start);
      for (const { end, controls } of edges) {
        if (controls) builder.cubicTo(...controls[0], ...controls[1], ...end);
        else builder.lineTo(...end);
      }
      builder.close();
    }
    return builder.detach();
  } finally {
    builder.delete();
  }
}

function segmentDistance([x, y]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const dx = bx - ax;
  const dy = by - ay;
  const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - along * dx, y - ay - along * dy);
}

function split({ start, end, controls }: Edge): [Edge, Edge] {
  if (!controls) {
    const middle = interpolate(start, end, 0.5);
    return [
      { start, end: middle },
      { start: middle, end },
    ];
  }
  const a = interpolate(start, controls[0], 0.5);
  const between = interpolate(controls[0], controls[1], 0.5);
  const d = interpolate(controls[1], end, 0.5);
  const b = interpolate(a, between, 0.5);
  const c = interpolate(between, d, 0.5);
  const middle = interpolate(b, c, 0.5);
  return [
    { start, end: middle, controls: [a, b] },
    { start: middle, end, controls: [c, d] },
  ];
}

function flatten({ start, end, controls }: Edge): [Point, Point][] {
  if (!controls) return [[round(start), round(end)]];
  const [a, b] = [round(controls[0]), round(controls[1])];
  const at = (t: number): Point => {
    const ab = interpolate(a, b, t);
    return interpolate(interpolate(interpolate(round(start), a, t), ab, t), interpolate(ab, interpolate(b, round(end), t), t), t);
  };
  return Array.from({ length: 16 }, (_, index) => [at(index / 16), at((index + 1) / 16)]);
}

// CoreText takes a contour's direction from its nesting, not from the font, and reads the nesting off its
// on-curve points. A hole whose points all touch the contour around it is filled, so give it one that does not.
function markNesting(contours: Edge[][]): void {
  const boundaries = contours.map((edges) => edges.flatMap(flatten));
  contours.forEach((edges, contour) => {
    const clear = (point: Point) =>
      boundaries.every((segments, other) => other === contour || segments.every(([a, b]) => segmentDistance(round(point), a, b) > 1));
    if (edges.some(({ start }) => clear(start))) return;
    for (const [index, edge] of edges.entries()) {
      const halves = split(edge);
      if (clear(halves[0].end)) {
        edges.splice(index, 1, ...halves);
        return;
      }
    }
  });
}

function toFontPath(kit: CanvasKit, ink: SkPath): Path {
  const path = new opentype.Path();
  const contours = [...cubicContours(kit, ink, 80)].filter((edges) => contourArea(edges) !== 0);
  markNesting(contours);
  for (const edges of contours) addContour(path, ink, edges);
  if (!path.commands.length) throw new Error("The crest has no outline at font resolution");
  return path;
}
