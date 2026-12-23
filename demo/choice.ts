// One choice of crests, text, size and colours: what the address says, what the embed page draws, what the builder saves and the code
// the embed panel writes all come from here.

export interface Choice {
  crests: string[];
  text: string;
  place: Place;
  size: number;
  gap: number;
  ink: string;
  paper: string;
}

export type Place = "right" | "below" | "left";
export type Kind = "html" | "module" | "react" | "vue" | "angular" | "svelte" | "iframe";

export interface NamedCrest {
  readonly character: string;
  readonly codepoint: number;
  readonly label: string;
}

export const START: Choice = { crests: ["mitsuba-aoi"], text: "", place: "right", size: 128, gap: 10, ink: "", paper: "" };
export const MOST_CRESTS = 24;
export const SIZE = { low: 16, high: 512 } as const;
export const GAP = { low: 0, high: 100 } as const;
/** The text beside the crests is this share of a crest's height. */
export const TEXT_SHARE = 0.4;
export const TEXT_FONT = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", Georgia, serif';

const colour = (value: string | null) => (/^[0-9a-f]{6}$/i.test(value ?? "") ? (value as string).toLowerCase() : "");
function whole(value: string | null, low: number, high: number, start: number): number {
  const number = Number(value);
  return value === null || value === "" || !Number.isFinite(number) ? start : Math.min(high, Math.max(low, Math.round(number)));
}

export function readChoice(search: string, known: (id: string) => boolean): Choice {
  const query = new URLSearchParams(search);
  const asked = query.get("crests");
  const crests = asked === null ? START.crests : asked.split(",").filter(known).slice(0, MOST_CRESTS);
  const place = query.get("place");
  return {
    crests: [...crests],
    text: (query.get("text") ?? "").slice(0, 120),
    place: place === "below" || place === "left" ? place : "right",
    size: whole(query.get("size"), SIZE.low, SIZE.high, START.size),
    gap: whole(query.get("gap"), GAP.low, GAP.high, START.gap),
    ink: colour(query.get("ink")),
    paper: colour(query.get("paper")),
  };
}

export function choiceQuery(choice: Choice): string {
  const query = new URLSearchParams({ crests: choice.crests.join(",") });
  for (const key of ["text", "place", "size", "gap", "ink", "paper"] as const) {
    if (choice[key] !== START[key]) query.set(key, String(choice[key]));
  }
  return query.toString().replaceAll("%2C", ",");
}

export interface Layout {
  width: number;
  height: number;
  crests: { x: number; y: number }[];
  text: { x: number; y: number; size: number } | null;
}

/** Where each crest and the text go, in pixels. `textWidth` is the text's measured width at its drawn size. */
export function layout(choice: Choice, textWidth: number): Layout {
  const { size, place } = choice;
  const gap = Math.round((size * choice.gap) / 100);
  const count = choice.crests.length;
  const row = count === 0 ? 0 : count * size + (count - 1) * gap;
  const textSize = Math.round(size * TEXT_SHARE);
  const written = choice.text === "" ? 0 : Math.ceil(textWidth);
  const between = row > 0 && written > 0 ? Math.max(gap, Math.round(size / 8)) : 0;
  const below = place === "below" && written > 0;
  const width = below ? Math.max(row, written) : row + between + written;
  const line = written > 0 ? Math.ceil(textSize * 1.3) : 0;
  const height = below ? size + between + line : Math.max(count === 0 ? 0 : size, line);
  const start = below ? Math.round((width - row) / 2) : place === "left" && written > 0 ? written + between : 0;
  return {
    width: Math.max(1, width),
    height: Math.max(1, height),
    crests: choice.crests.map((_, index) => ({ x: start + index * (size + gap), y: 0 })),
    text:
      written === 0
        ? null
        : {
            x: below ? Math.round((width - written) / 2) : place === "left" ? 0 : row + between,
            y: below ? size + between + textSize : Math.round(height / 2 + textSize * 0.35),
            size: textSize,
          },
  };
}

export const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export const hex = (codepoint: number) => codepoint.toString(16).toUpperCase();

export function crestCss(choice: Choice): string {
  const colours = `${choice.ink ? `\n  color: #${choice.ink};` : ""}${choice.paper ? `\n  background: #${choice.paper};` : ""}`;
  return `.crest {\n  font-family: "Kamon Crests";\n  font-size: ${choice.size}px;\n  line-height: 1;${colours}\n}`;
}

const styles = (choice: Choice): [string, string][] => [
  ["font-family", "'Kamon Crests'"],
  ["font-size", `${choice.size}px`],
  ["line-height", "1"],
  ...(choice.ink ? [["color", `#${choice.ink}`] as [string, string]] : []),
  ...(choice.paper ? [["background", `#${choice.paper}`] as [string, string]] : []),
];
const inline = (choice: Choice) =>
  styles(choice)
    .map(([name, value]) => `${name}: ${value}`)
    .join("; ");
const object = (choice: Choice) =>
  `{ ${styles(choice)
    .map(([name, value]) => `${name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())}: ${JSON.stringify(value)}`)
    .join(", ")} }`;

const labelOf = (crests: readonly NamedCrest[]) => crests.map(({ label }) => label).join(", ");
const entities = (crests: readonly NamedCrest[]) => crests.map(({ codepoint }) => `&#x${hex(codepoint)};`).join("");
const escapes = (crests: readonly NamedCrest[]) => `"${crests.map(({ codepoint }) => `\\u${hex(codepoint)}`).join("")}"`;

export function htmlSnippet(choice: Choice, crests: readonly NamedCrest[]): string {
  const words = choice.text ? `\n<span>${escapeHtml(choice.text)}</span>` : "";
  const span = `<span role="img" aria-label="${escapeHtml(labelOf(crests))}" style="${inline(choice)}">${entities(crests)}</span>`;
  return choice.place === "left" && words ? `${words.trimStart()}\n${span}` : `${span}${words}`;
}

/** The code of one tab of the embed panel. `cdn` is the package's address with its version; `site` is where the embed page is. */
export function embedCode(
  kind: Kind,
  choice: Choice,
  crests: readonly NamedCrest[],
  { cdn, site, preview = false }: { cdn: string; site: string; preview?: boolean },
): string {
  const sheet = "@johnmorrisdotca/kamon-font";
  const characters = escapes(crests);
  const label = JSON.stringify(labelOf(crests));
  if (kind === "html") return `<link rel="stylesheet" href="${cdn}/fonts/index.css">\n${htmlSnippet(choice, crests)}`;
  if (kind === "iframe") {
    const address = `${preview ? "" : site}embed.html?${choiceQuery(choice)}`;
    const { width, height } = layout(choice, choice.text.length * choice.size * TEXT_SHARE);
    return `<iframe src="${escapeHtml(address)}" title="${escapeHtml(labelOf(crests))}"\n  width="${width + 32}" height="${height + 64}" loading="lazy" style="border: 0"></iframe>`;
  }
  if (kind === "module")
    return `import "${sheet}";\n\nconst crest = document.createElement("span");\ncrest.textContent = ${characters};\ncrest.setAttribute("role", "img");\ncrest.setAttribute("aria-label", ${label});\nObject.assign(crest.style, ${object(choice)});\ndocument.body.append(crest);`;
  if (kind === "react")
    return `import "${sheet}";\n\nexport function Crest() {\n  return (\n    <span role="img" aria-label={${label}} style={${object(choice)}}>\n      {${characters}}\n    </span>\n  );\n}`;
  if (kind === "vue")
    return `<script setup>\nimport "${sheet}";\nconst characters = ${characters};\nconst label = ${label};\n</script>\n\n<template>\n  <span role="img" :aria-label="label" style="${inline(choice)}">{{ characters }}</span>\n</template>`;
  if (kind === "svelte")
    return `<script>\n  import "${sheet}";\n  const characters = ${characters};\n  const label = ${label};\n</script>\n\n<span role="img" aria-label={label} style="${inline(choice)}">{characters}</span>`;
  return `// angular.json, in "styles": "node_modules/${sheet}/fonts/index.css"\nimport { Component } from "@angular/core";\n\n@Component({\n  selector: "app-crest",\n  template: \`<span role="img" [attr.aria-label]="label" style="${inline(choice)}">{{ characters }}</span>\`,\n})\nexport class CrestComponent {\n  characters = ${characters};\n  label = ${label};\n}`;
}
