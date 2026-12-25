import data from "./codepoints.json" with { type: "json" };
import type CodepointData from "./codepoints.json";

/**
 * The ID of a crest in the font, such as `mitsuba-aoi`.
 *
 * @example
 * ```ts
 * import type { CrestId } from "@johnmorrisdotca/kamon-font/codepoints";
 * const id: CrestId = "mitsuba-aoi";
 * ```
 */
export type CrestId = keyof typeof CodepointData;

/**
 * What the font holds for one crest.
 *
 * @example
 * ```ts
 * import { type CrestCodepoint, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
 * const crest: CrestCodepoint = codepoints["mitsuba-aoi"];
 * ```
 */
export interface CrestCodepoint {
  /** The crest's character, to put in text set in Kamon Crests. */
  readonly character: string;
  /** The same character as a number, in the Private Use Area. */
  readonly codepoint: number;
}

/**
 * The character and codepoint of every crest, by its ID. A crest keeps its codepoint for ever.
 *
 * @example
 * ```ts
 * import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
 * console.log(codepoints["mitsuba-aoi"].codepoint);
 * ```
 */
export const codepoints: Readonly<Record<CrestId, CrestCodepoint>> = data;
