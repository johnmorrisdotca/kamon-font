import { type CrestCodepoint, type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
import "@johnmorrisdotca/kamon-font";

export function crest(id: CrestId, label: string): HTMLSpanElement {
  const { character }: CrestCodepoint = codepoints[id];
  const span = document.createElement("span");
  span.textContent = character;
  span.setAttribute("role", "img");
  span.setAttribute("aria-label", label);
  span.style.fontFamily = '"Kamon Crests"';
  return span;
}
