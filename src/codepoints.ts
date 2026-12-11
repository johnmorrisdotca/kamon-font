import data from "./codepoints.json" with { type: "json" };
import type CodepointData from "./codepoints.json";

export type CrestId = keyof typeof CodepointData;

export interface CrestCodepoint {
  readonly character: string;
  readonly codepoint: number;
}

export const codepoints: Readonly<Record<CrestId, CrestCodepoint>> = data;
