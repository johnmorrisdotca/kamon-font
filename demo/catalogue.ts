import { findCrests as findRecords } from "@johnmorrisdotca/kamon-crests/search";
import { byId, type Crest, catalogue } from "./crests.ts";

export { byId, type Crest, catalogue };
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
