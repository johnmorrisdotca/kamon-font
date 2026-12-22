import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { findCrests as findRecords } from "@johnmorrisdotca/kamon-crests/search";
import { type CrestCodepoint, codepoints } from "../src/codepoints.js";

export const catalogue = MANIFEST.flatMap((entry) => {
  const glyph = (codepoints as Readonly<Record<string, CrestCodepoint | undefined>>)[entry.id];
  if (!glyph) return [];
  return [{ ...glyph, id: entry.id, name: entry.name }];
});

const byId = new Map(catalogue.map((crest) => [crest.id, crest]));

export type Crest = (typeof catalogue)[number];
export type CopyMode = "character" | "codepoint" | "css";

export function findCrests(text: string): Crest[] {
  return findRecords({ text }).flatMap(({ id }) => byId.get(id) ?? []);
}

export function copyText(crest: Crest, mode: CopyMode): string {
  const hex = crest.codepoint.toString(16).toUpperCase();
  if (mode === "character") return crest.character;
  if (mode === "codepoint") return `U+${hex}`;
  return `.crest::before { font-family: "Kamon Crests"; content: "\\${hex}"; }`;
}
