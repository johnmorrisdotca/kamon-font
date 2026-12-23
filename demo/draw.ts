// The builder's picture: an SVG of the font's own outlines, fetched one crest family at a time.
import { type Choice, escapeHtml, layout, type NamedCrest, TEXT_FONT, TEXT_SHARE } from "./choice.ts";

const families = new Map<string, Promise<Record<string, string>>>();

export function outlines(family: string): Promise<Record<string, string>> {
  let wanted = families.get(family);
  if (!wanted) {
    wanted = fetch(`outlines/${family}.json`).then((response) => {
      if (!response.ok) throw new Error(`No outlines for ${family}`);
      return response.json() as Promise<Record<string, string>>;
    });
    wanted.catch(() => families.delete(family));
    families.set(family, wanted);
  }
  return wanted;
}

function textWidth(text: string, size: number): number {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return text.length * size;
  context.font = `${size}px ${TEXT_FONT}`;
  return context.measureText(text).width;
}

export async function drawSvg(
  choice: Choice,
  named: readonly NamedCrest[],
  crests: readonly { id: string; family: string }[],
): Promise<string> {
  const paths = await Promise.all(crests.map(async ({ id, family }) => (await outlines(family))[id] ?? ""));
  const place = layout(choice, textWidth(choice.text, Math.round(choice.size * TEXT_SHARE)));
  const ink = choice.ink ? `#${choice.ink}` : "#000000";
  const label = [...named.map((crest) => crest.label), choice.text].filter(Boolean).join(", ");
  const scale = choice.size / 1000;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${place.width}" height="${place.height}" viewBox="0 0 ${place.width} ${place.height}" role="img" aria-label="${escapeHtml(label)}">`,
    choice.paper ? `<rect width="100%" height="100%" fill="#${choice.paper}"/>` : "",
    `<g fill="${ink}">`,
    ...paths.map((path, index) => {
      const at = place.crests[index] ?? { x: 0, y: 0 };
      return `<path transform="translate(${at.x} ${at.y}) scale(${scale})" d="${path}"/>`;
    }),
    place.text
      ? `<text x="${place.text.x}" y="${place.text.y}" font-family="${escapeHtml(TEXT_FONT)}" font-size="${place.text.size}">${escapeHtml(choice.text)}</text>`
      : "",
    "</g></svg>",
  ].join("");
}
