// What gets saved: outlines placed in CSS pixels, written as SVG or as a one-page PDF. The demo and the builder both save from here.
import { escapeHtml, TEXT_FONT } from "./choice.ts";

export interface Picture {
  width: number;
  height: number;
  /** Six hex digits, or empty for a transparent background. */
  paper: string;
  ink: string;
  title: string;
  /** Path data in a 1,000-unit square, each drawn `size` pixels wide from its top left corner. */
  glyphs: { path: string; x: number; y: number; size: number }[];
  words?: { text: string; x: number; y: number; size: number };
}

export function svgOf({ width, height, paper, ink, title, glyphs, words }: Picture): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(title)}">`,
    `<title>${escapeHtml(title)}</title>`,
    paper ? `<rect width="100%" height="100%" fill="#${paper}"/>` : "",
    `<g fill="#${ink}">`,
    ...glyphs.map(({ path, x, y, size }) => `<path transform="translate(${x} ${y}) scale(${size / 1000})" d="${path}"/>`),
    words
      ? `<text x="${words.x}" y="${words.y}" font-family="${escapeHtml(TEXT_FONT)}" font-size="${words.size}">${escapeHtml(words.text)}</text>`
      : "",
    "</g></svg>",
  ].join("");
}

const short = (value: number) => String(Math.round(value * 10000) / 10000);

/** SVG path data (M, L, Q, C and Z, absolute) as PDF path operators. A quadratic curve is the same curve written as a cubic. */
export function pdfPath(data: string): string {
  const tokens = data.match(/[MLQCZ]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const out: string[] = [];
  let at = 0;
  let command = "";
  let from = [0, 0];
  let start = [0, 0];
  const read = (count: number) => {
    const numbers = tokens.slice(at, at + count).map(Number);
    at += count;
    return numbers;
  };
  const write = (numbers: number[], operator: string) => out.push(`${numbers.map(short).join(" ")} ${operator}`);
  while (at < tokens.length) {
    if (/[MLQCZ]/.test(tokens[at] as string)) {
      command = tokens[at] as string;
      at += 1;
    }
    if (command === "Z") {
      out.push("h");
      from = start;
    } else if (command === "Q") {
      const [cx = 0, cy = 0, x = 0, y = 0] = read(4);
      const [px = 0, py = 0] = from;
      write([px + ((cx - px) * 2) / 3, py + ((cy - py) * 2) / 3, x + ((cx - x) * 2) / 3, y + ((cy - y) * 2) / 3, x, y], "c");
      from = [x, y];
    } else if (command === "C") {
      const numbers = read(6);
      write(numbers, "c");
      from = numbers.slice(4);
    } else {
      from = read(2);
      if (command === "M") start = from;
      write(from, command === "M" ? "m" : "l");
    }
  }
  return out.join("\n");
}

const colour = (hex: string) => [0, 2, 4].map((at) => short(Number.parseInt(hex.slice(at, at + 2), 16) / 255)).join(" ");
const utf16 = (text: string) =>
  `FEFF${Array.from({ length: text.length }, (_, at) => text.charCodeAt(at).toString(16).padStart(4, "0")).join("")}`;

/** One page the size of the picture, at 0.75 point to the CSS pixel. Words set in a device font are not included. */
export function pdfOf({ width, height, paper, ink, title, glyphs }: Picture): string {
  const page = [width * 0.75, height * 0.75].map(short).join(" ");
  const content = [
    `0.75 0 0 -0.75 0 ${short(height * 0.75)} cm`,
    ...(paper ? [`${colour(paper)} rg 0 0 ${short(width)} ${short(height)} re f`] : []),
    `${colour(ink)} rg`,
    ...glyphs.map(
      ({ path, x, y, size }) => `q ${short(size / 1000)} 0 0 ${short(size / 1000)} ${short(x)} ${short(y)} cm\n${pdfPath(path)}\nf Q`,
    ),
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page}] /Contents 4 0 R /Resources << >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    `<< /Title <${utf16(title)}> >>`,
  ];
  // Everything written is ASCII, so a string's length is its length in bytes.
  let file = "%PDF-1.4\n";
  const offsets = objects.map((body, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const table = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  return `${file}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${table}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${file.length}\n%%EOF\n`;
}

export function fileName(words: readonly string[], extension: string): string {
  const ascii = words
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return `kamon-font-regular-${ascii || "words"}.${extension}`;
}
