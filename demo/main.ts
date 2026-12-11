import "@johnmorrisdotca/kazoku-ui/family.css";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/menu/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import "../fonts/index.css";
import "../fonts/ligatures.css";
import "./style.css";
import { type CopyMode, type Crest, catalogue, copyText, searchKey } from "./catalogue.ts";
import { type Language, words } from "./words.ts";

declare function familyLanguage(options: { id: string; words: typeof words; onChange: (value: Language) => void }): { lang: Language };

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing page element #${id}`);
  return found as T;
}

element<HTMLAnchorElement>("otf").href = new URL("../fonts/KamonCrests.otf", import.meta.url).href;
element<HTMLAnchorElement>("woff2").href = new URL("../fonts/KamonCrests.woff2", import.meta.url).href;
const search = element<HTMLInputElement>("search");
const grid = element<HTMLUListElement>("crest-grid");
const count = element("result-count");
const previous = element<HTMLButtonElement>("previous");
const next = element<HTMLButtonElement>("next");
const names = element<HTMLInputElement>("names");
const preview = element("type-result");
const copyStatus = element("copy-status");

const pageSize = 60;
const crestsById = new Map(catalogue.map((crest) => [crest.id, crest]));
let matches = catalogue;
let page = 0;
let copyMode: CopyMode = "character";
let lang = familyLanguage({
  id: "kamon-font",
  words,
  onChange(value) {
    lang = value;
    copyStatus.replaceChildren();
    renderGrid();
    renderPreview();
  },
}).lang;

function renderGrid(): void {
  const start = page * pageSize;
  const visible = matches.slice(start, start + pageSize);
  grid.replaceChildren(...visible.map(card));
  const total = matches.length;
  const end = start + visible.length;
  count.textContent =
    total === 0
      ? words[lang].noResults
      : lang === "ja"
        ? `${total} 件中 ${start + 1}〜${end} 件`
        : `${start + 1}–${end} of ${total} crests`;
  const pages = Math.ceil(total / pageSize);
  element("pagination").hidden = pages <= 1;
  element("page-number").textContent = `${page + 1} / ${pages}`;
  previous.disabled = page === 0;
  next.disabled = page + 1 >= pages;
}

function card(crest: Crest): HTMLLIElement {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "crest-card";
  const glyph = document.createElement("span");
  glyph.className = "crest-glyph";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = crest.character;
  const name = document.createElement("span");
  name.className = "crest-name";
  name.textContent = crest.name[lang];
  const id = document.createElement("code");
  id.textContent = crest.id;
  button.append(glyph, name, id);
  button.addEventListener("click", () => void copyCrest(crest));
  item.append(button);
  return item;
}

async function copyCrest(crest: Crest): Promise<void> {
  const text = copyText(crest, copyMode);
  const format = words[lang][copyMode];
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = `${words[lang].copied} · ${crest.name[lang]} · ${format}`;
  } catch {
    const fallback = document.createElement("input");
    fallback.readOnly = true;
    fallback.value = text;
    fallback.setAttribute("aria-label", format);
    copyStatus.replaceChildren(`${words[lang].copyFailed} `, fallback);
    fallback.select();
  }
}

function renderPreview(): void {
  const tokens = names.value.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    const note = document.createElement("p");
    note.textContent = words[lang].previewPlaceholder;
    preview.replaceChildren(note);
    return;
  }
  preview.replaceChildren(
    ...tokens.map((id) => {
      const crest = crestsById.get(id);
      const token = document.createElement("span");
      token.textContent = id;
      if (crest) {
        token.className = "crest-ligature";
        token.setAttribute("role", "img");
        token.setAttribute("aria-label", crest.name[lang]);
      }
      return token;
    }),
  );
}

search.addEventListener("input", () => {
  const key = searchKey(search.value);
  matches = key ? catalogue.filter((crest) => crest.search.some((term) => term.includes(key))) : catalogue;
  page = 0;
  copyStatus.replaceChildren();
  renderGrid();
});
for (const radio of document.querySelectorAll<HTMLInputElement>("input[name=copy]")) {
  radio.addEventListener("change", () => {
    copyMode = radio.value as CopyMode;
    copyStatus.replaceChildren();
  });
}

previous.addEventListener("click", () => {
  page -= 1;
  renderGrid();
  search.focus();
});
next.addEventListener("click", () => {
  page += 1;
  renderGrid();
  search.focus();
});
names.addEventListener("input", renderPreview);
renderGrid();
renderPreview();
