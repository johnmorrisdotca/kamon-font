// The font's own outlines, fetched one crest family at a time, and the builder's picture made from them.
import { type Choice, layout, type NamedCrest, TEXT_FONT, TEXT_SHARE } from "./choice.ts";
import type { Picture } from "./picture.ts";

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

export async function pictureOf(
  choice: Choice,
  named: readonly NamedCrest[],
  crests: readonly { id: string; family: string }[],
): Promise<Picture> {
  const paths = await Promise.all(crests.map(async ({ id, family }) => (await outlines(family))[id] ?? ""));
  const place = layout(choice, textWidth(choice.text, Math.round(choice.size * TEXT_SHARE)));
  return {
    width: place.width,
    height: place.height,
    paper: choice.paper,
    ink: choice.ink || (choice.paper ? "000000" : "14110f"),
    title: [...named.map((crest) => crest.label), choice.text].filter(Boolean).join(", "),
    glyphs: paths.map((path, index) => ({ path, ...(place.crests[index] ?? { x: 0, y: 0 }), size: choice.size })),
    ...(place.text ? { words: { text: choice.text, ...place.text } } : {}),
  };
}
