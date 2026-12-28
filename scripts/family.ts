import { FAMILY_NOT_ON_NPM } from "@johnmorrisdotca/kazoku-ui/family-template";

export const FAMILY_ID = "kamon-font";

// The shared list still says this package is not on npm; it has been since 0.1.0.
const listed = FAMILY_NOT_ON_NPM.indexOf(FAMILY_ID);
if (listed >= 0) FAMILY_NOT_ON_NPM.splice(listed, 1);
