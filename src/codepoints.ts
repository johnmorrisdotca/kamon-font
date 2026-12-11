import data from "./codepoints.json" with { type: "json" };

export type CrestId = keyof typeof data;

export interface CrestCodepoint {
  readonly character: string;
  readonly codepoint: number;
}

export const codepoints: Readonly<Record<CrestId, CrestCodepoint>> = data;
