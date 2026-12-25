import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const crest = document.createElement("span");
crest.textContent = codepoints["mitsuba-aoi"].character;
crest.setAttribute("role", "img");
crest.setAttribute("aria-label", "Three hollyhock leaves");
crest.style.font = '8rem "Kamon Crests", sans-serif';
document.getElementById("app").append(crest);
