import data from "./codepoints.json" with { type: "json" };
import type CodepointData from "./codepoints.json";
import tagData from "./tags.json" with { type: "json" };

export type CrestId = keyof typeof CodepointData;

export interface CrestTag {
  readonly id: string;
  readonly en: string;
  readonly ja: string;
  readonly reading: string;
  readonly parent?: string;
  readonly search: { readonly en: readonly string[]; readonly ja: readonly string[] };
}

export const TAGS: readonly CrestTag[] = tagData;

export interface CrestCodepoint {
  readonly character: string;
  readonly codepoint: number;
  readonly tags: readonly string[];
}

export const codepoints: Readonly<Record<CrestId, CrestCodepoint>> = data;

export function facets(records: readonly CrestCodepoint[] = Object.values(codepoints)): { tags: Record<string, number> } {
  const counts = new Map<string, number>();
  for (const { tags } of records) {
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return { tags: Object.fromEntries(counts) };
}
