import { findCrests } from "@johnmorrisdotca/kamon-crests/search";
import { type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

export const birds = findCrests({ tag: "bird" }).map(({ id }) => codepoints[id as CrestId].character);
