import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { type CrestCodepoint, TAGS, codepoints } from "../src/codepoints.js";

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
      variantKind: entry.variantKind,
      search: [entry.id, entry.name.en, entry.name.ja, entry.name.reading, entry.name.romaji, ...entry.aliases].map(searchKey),
    },
  ];
});

export type Crest = (typeof catalogue)[number];
export type CopyMode = "character" | "codepoint" | "css";

const tagSearch = TAGS.map(({ id, en, ja, reading, search }) => ({
  id,
  keys: [id, en, ja, reading, ...search.en, ...search.ja].map(searchKey),
}));

export function findCrests({ text = "", tag }: { text?: string; tag?: string | readonly string[] } = {}): Crest[] {
  const key = searchKey(text);
  const selected = typeof tag === "string" ? [tag] : tag;
  const available = selected === undefined ? catalogue : catalogue.filter((crest) => selected.some((id) => crest.tags.includes(id)));
  if (!key) return available;

  const matchingTags = new Set(tagSearch.filter(({ keys }) => keys.includes(key)).map(({ id }) => id));
  return available
    .map((crest) => ({ crest, rank: tagRank(crest, key, matchingTags) }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ crest }) => crest);
}

function tagRank(crest: Crest, key: string, matchingTags: ReadonlySet<string>): number {
  if (crest.search.includes(key)) return 4;
  if (crest.tags.some((id) => matchingTags.has(id))) return crest.variantKind === "base" ? 3 : 2;
  return crest.search.some((term) => term.includes(key)) ? 1 : 0;
}

export function copyText(crest: Crest, mode: CopyMode): string {
  const hex = crest.codepoint.toString(16).toUpperCase();
  if (mode === "character") return crest.character;
  if (mode === "codepoint") return `U+${hex}`;
  return `.crest::before { font-family: "Kamon Crests"; content: "\\${hex}"; }`;
}
