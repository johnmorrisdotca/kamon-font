import { MANIFEST, MOTIF_FAMILIES } from "@johnmorrisdotca/kamon-crests/manifest";
import { findCrests as findRecords } from "@johnmorrisdotca/kamon-crests/search";
import { matcher } from "@johnmorrisdotca/ludishtein";
import { fromRomaji, toRomaji } from "@johnmorrisdotca/nanori/romaji";
import { byId, type Crest, catalogue } from "./crests.ts";

export { byId, type Crest, catalogue };
export type CopyMode = "character" | "codepoint" | "css";

const find = (text: string): Crest[] => findRecords({ text }).flatMap(({ id }) => byId.get(id) ?? []);

// "mitu" and "mitsu" spell the same kana: Nanori gives the one spelling the crest names use.
function hepburn(romaji: string): string {
  const kana = fromRomaji(romaji);
  return kana === null ? romaji : toRomaji(kana);
}

export function findCrests(text: string): Crest[] {
  const typed = text.trim().toLowerCase();
  const hex = /^(?:u\+)?([0-9a-f]{4,5})$/.exec(typed)?.[1];
  const point = hex ? Number.parseInt(hex, 16) : typed.codePointAt(0);
  const coded = catalogue.find((crest) => crest.codepoint === point && (hex !== undefined || crest.character === typed));
  if (coded) return [coded];

  const found = find(text);
  if (!/^[\p{Script=Latin}\s'-]+$/u.test(typed)) return found;
  const words = typed.split(/[\s-]+/);
  const spellings = new Set([words.map(hepburn).join(" "), hepburn(words.join(""))]);
  spellings.delete(typed);
  // A spelling that finds more than what was typed leads.
  const lists = [found, ...[...spellings].map(find)].sort((a, b) => b.length - a.length);
  return [...new Set(lists.flat())];
}

const wordsOf = (text: string): string[] => text.toLowerCase().match(/[\p{Script=Latin}']{2,}/gu) ?? [];

// The words to offer after a slip: what Kamon Crests calls its crests, in English and romaji.
let vocabulary: { known: Set<string>; nearest: ReturnType<typeof matcher> } | undefined;
function crestWords(): NonNullable<typeof vocabulary> {
  if (!vocabulary) {
    const known = new Set(
      [
        ...MANIFEST.flatMap(({ name, aliases }) => [name.en, name.romaji, name.romaji.replaceAll("-", ""), ...aliases]),
        ...MOTIF_FAMILIES.map(({ en }) => en),
      ].flatMap(wordsOf),
    );
    vocabulary = { known, nearest: matcher([...known]) };
  }
  return vocabulary;
}

/** Words to offer instead of what was typed: only when little or nothing matches and a word is none of the crests' words. */
export function nearWords(text: string, matches = findCrests(text).length): string[] {
  const typed = text.trim().toLowerCase();
  if (matches > 3 || typed.length < 3 || !/^[\p{Script=Latin}\s'-]+$/u.test(typed)) return [];
  const { known, nearest } = crestWords();
  const words = typed.split(/\s+/);
  const wrong = words.filter((word) => word.length > 2 && !known.has(word) && !known.has(hepburn(word)));
  const [slip] = wrong;
  if (slip === undefined) return [];
  return nearest.search(slip, 4, slip.length > 4 ? 2 : 1).map(({ word }) => words.map((one) => (one === slip ? word : one)).join(" "));
}

export function copyText(crest: Crest, mode: CopyMode): string {
  const hex = crest.codepoint.toString(16).toUpperCase();
  if (mode === "character") return crest.character;
  if (mode === "codepoint") return `U+${hex}`;
  return `.crest::before { font-family: "Kamon Crests"; content: "\\${hex}"; }`;
}
