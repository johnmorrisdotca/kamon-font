// The crests a page needs by id, with no search code: the embed page and the builder share it with the catalogue.
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { type CrestCodepoint, codepoints } from "../src/codepoints.js";

export const catalogue = MANIFEST.flatMap((entry) => {
  const glyph = (codepoints as Readonly<Record<string, CrestCodepoint | undefined>>)[entry.id];
  if (!glyph) return [];
  return [{ ...glyph, id: entry.id, name: entry.name, family: entry.family }];
});

export type Crest = (typeof catalogue)[number];

export const byId: ReadonlyMap<string, Crest> = new Map(catalogue.map((crest) => [crest.id, crest]));
