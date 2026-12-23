import { FAMILY, FAMILY_NOT_ON_NPM } from "@johnmorrisdotca/kazoku-ui/family-template";

export const FAMILY_ID = "kamon-font";

// The published family list predates this package. Keep the page and README buildable
// until the shared list and its README tagline include Kamon Font.
if (!FAMILY.some(({ id }) => id === FAMILY_ID)) {
  FAMILY.push({ id: FAMILY_ID, name: "Kamon Font", kana: "家紋フォント" });
  FAMILY_NOT_ON_NPM.push(FAMILY_ID);
}
