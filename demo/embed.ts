import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "../fonts/index.css";
import "./embed.css";
import crestsById from "virtual:embed-crests";
import { readChoice } from "./choice.ts";

const choice = readChoice(location.search, (id) => Object.hasOwn(crestsById, id));
const asked = new URLSearchParams(location.search).get("lang") ?? navigator.language;
const lang = asked.toLowerCase().startsWith("ja") ? "ja" : "en";
document.documentElement.lang = lang;

const chosen = choice.crests.flatMap((id) => {
  const crest = crestsById[id];
  return crest ? [{ character: crest[0], name: { en: crest[1], ja: crest[2] } }] : [];
});
const row = document.getElementById("row") as HTMLElement;
const crests = document.getElementById("crests") as HTMLElement;
const words = document.getElementById("words") as HTMLElement;
crests.textContent = chosen.map((crest) => crest.character).join("");
crests.setAttribute("aria-label", chosen.map((crest) => crest.name[lang]).join(lang === "ja" ? "、" : ", "));
crests.hidden = chosen.length === 0;
words.textContent = choice.text;
words.hidden = choice.text === "";
row.dataset.place = choice.place;
row.style.setProperty("--size", `${choice.size}px`);
row.style.setProperty("--gap", `${choice.gap / 100}em`);
if (choice.ink) row.style.color = `#${choice.ink}`;
if (choice.paper) {
  document.body.style.background = `#${choice.paper}`;
  document.body.dataset.paper = choice.paper === "101d29" ? "dark" : "light";
  if (!choice.ink) row.style.color = choice.paper === "101d29" ? "#ffffff" : "#14110f";
}
