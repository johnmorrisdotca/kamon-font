import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { type CrestCodepoint, codepoints } from "../src/codepoints.js";

export function searchKey(value: string): string {
  // Normalise width, macrons, kana and the separators that appear in romanised names.
  return value
    .normalize("NFKC")
    .normalize("NFD")
    .replace(/([a-z])\p{Mark}+/giu, "$1")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/[\s_-]+/g, "");
}

export const catalogue = MANIFEST.flatMap((entry) => {
  const glyph = (codepoints as Readonly<Record<string, CrestCodepoint | undefined>>)[entry.id];
  if (!glyph) return [];
  return [
    {
      ...glyph,
      id: entry.id,
      name: entry.name,
      search: [entry.id, entry.name.en, entry.name.ja, entry.name.reading, entry.name.romaji, ...entry.aliases].map(searchKey),
    },
  ];
});

export type Crest = (typeof catalogue)[number];
export type CopyMode = "character" | "codepoint" | "css";

export function copyText(crest: Crest, mode: CopyMode): string {
  const hex = crest.codepoint.toString(16).toUpperCase();
  if (mode === "character") return crest.character;
  if (mode === "codepoint") return `U+${hex}`;
  return `.crest::before { font-family: "Kamon Crests"; content: "\\${hex}"; }`;
}
