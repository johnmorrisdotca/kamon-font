import "@johnmorrisdotca/kazoku-ui/family.css";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/menu/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import type { EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import "../fonts/index.css";
import "../fonts/ligatures.css";
import "./style.css";
import { type CopyMode, type Crest, catalogue, copyText, byId as crestsById, findCrests } from "./catalogue.ts";
import { type Choice, choiceQuery, embedCode, type NamedCrest, START } from "./choice.ts";
import { choiceRow, copy, element, readable } from "./controls.ts";
import { type Counts, filledWords, INKS, type Language, PAPERS, SITE, type Word } from "./words.ts";

declare function familyLanguage(options: { id: string; words: ReturnType<typeof filledWords>; onChange: (value: Language) => void }): {
  lang: Language;
};
declare const __VERSION__: string;
declare const __COUNTS__: Counts;

const words = filledWords(__COUNTS__);

element<HTMLAnchorElement>("otf").href = element<HTMLAnchorElement>("stage-otf").href = new URL(
  "../fonts/KamonCrests.otf",
  import.meta.url,
).href;
element<HTMLAnchorElement>("woff2").href = new URL("../fonts/KamonCrests.woff2", import.meta.url).href;
const search = element<HTMLInputElement>("search");
const grid = element<HTMLUListElement>("crest-grid");
const count = element("result-count");
const previous = element<HTMLButtonElement>("previous");
const next = element<HTMLButtonElement>("next");
const names = element<HTMLInputElement>("names");
const preview = element("type-result");
const copyStatus = element("copy-status");
const stage = element("stage-crest");
const stageSize = element<HTMLInputElement>("stage-size");
const stageReset = element<HTMLButtonElement>("stage-reset");
const panel = element<EmbedPanelElement>("panel");

const pageSize = 60;
let matches = catalogue;
let page = 0;
let copyMode: CopyMode = "character";
let chosen = crestsById.get(START.crests[0] ?? "") ?? (catalogue[0] as Crest);
let ink = "";
let paper = "";
let ready = false;
let lang = familyLanguage({
  id: "kamon-font",
  words,
  onChange(value) {
    lang = value;
    copyStatus.replaceChildren();
    renderGrid();
    renderPreview();
    renderStage();
    renderPanel();
    linkDocs();
  },
}).lang;

const say = (key: Word) => words[lang][key];

function linkDocs(): void {
  const docs = lang === "ja" ? "docs/ja/" : "docs/";
  element<HTMLAnchorElement>("guide").href = `${docs}guides/install-on-a-computer.html`;
  panel.docsHref = `${docs}guides/embed-in-an-iframe.html`;
}

function choice(): Choice {
  return { ...START, crests: [chosen.id], size: panel.size, ink, paper };
}

function named(value: Choice): NamedCrest[] {
  return value.crests.flatMap((id) => {
    const crest = crestsById.get(id);
    return crest ? [{ character: crest.character, codepoint: crest.codepoint, label: crest.name[lang] }] : [];
  });
}

function renderStage(): void {
  stage.textContent = chosen.character;
  stage.setAttribute("aria-label", chosen.name[lang]);
  stage.style.fontSize = `${stageSize.value}px`;
  stage.style.color = ink ? `#${ink}` : "";
  element("stage-box").style.background = paper ? `#${paper}` : "";
  element("stage-name").textContent = chosen.name[lang];
  element("stage-id").textContent = `${chosen.id} · U+${chosen.codepoint.toString(16).toUpperCase()}`;
  element("stage-size-out").textContent = `${stageSize.value} px`;
  element<HTMLAnchorElement>("stage-builder").href = `builder.html?${choiceQuery({ ...choice(), size: Number(stageSize.value) })}`;
  stageReset.disabled = stageSize.value === stageSize.defaultValue && !ink && !paper;
}

const pressInk = choiceRow(element("stage-ink"), (value) => colours(readable(value, paper, "ink")));
const pressPaper = choiceRow(element("stage-paper"), (value) => colours(readable(ink, value, "paper")));
function colours(value: { ink: string; paper: string }): void {
  ({ ink, paper } = value);
  pressInk(ink);
  pressPaper(paper);
  renderStage();
  renderPanel();
}
for (const [id, list] of [
  ["stage-ink", INKS],
  ["stage-paper", PAPERS],
] as const) {
  element(id).replaceChildren(
    ...list.map(([value, key]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.value = value;
      button.dataset.say = key;
      button.textContent = say(key);
      button.setAttribute("aria-pressed", String(value === ""));
      return button;
    }),
  );
}
stageSize.addEventListener("input", renderStage);
stageReset.addEventListener("click", () => {
  stageSize.value = stageSize.defaultValue;
  colours({ ink: "", paper: "" });
});

// The panel's picker offers the first crest of each family, and the crest chosen above.
const firsts = [...Map.groupBy(catalogue, (crest) => crest.family).values()].flatMap((group) => group.slice(0, 1));

function renderPanel(): void {
  if (!ready) return;
  const items = firsts.includes(chosen) ? firsts : [chosen, ...firsts];
  panel.setAttribute("lang", lang);
  panel.items = items.map((crest) => ({ id: crest.id, label: crest.name[lang], words: crest.id }));
  panel.value = chosen.id;
  panel.openHref = `embed.html?${choiceQuery(choice())}`;
  panel.note = ({ kind }) => (kind === "iframe" ? say("embedNote") : "");
  panel.credits = say("foot");
  element("embed-lede").textContent = say("embedLede");
  panel.update();
}

panel.generate = ({ kind, preview: live }) =>
  embedCode(kind as Parameters<typeof embedCode>[0], choice(), named(choice()), {
    cdn: `https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@${__VERSION__}`,
    site: SITE,
    preview: live ?? false,
  });
panel.preview = ({ kind }) => {
  if (kind === "iframe") return undefined;
  const picture = document.createElement("div");
  picture.textContent = chosen.character;
  Object.assign(picture.style, {
    font: `${panel.size}px / 1 "Kamon Crests"`,
    color: ink ? `#${ink}` : "inherit",
    background: paper ? `#${paper}` : "transparent",
    display: "grid",
    placeItems: "center",
    width: `${panel.size}px`,
    height: `${panel.size}px`,
    margin: "auto",
  });
  return picture;
};
panel.addEventListener("kazoku-embedchange", (event) => {
  const { detail } = event as CustomEvent<{ reason: string; value: string }>;
  if (detail.reason === "pick") choose(crestsById.get(detail.value) ?? chosen);
  if (detail.reason === "size") panel.openHref = `embed.html?${choiceQuery(choice())}`;
});

function choose(crest: Crest): void {
  chosen = crest;
  renderStage();
  renderPanel();
}

function renderGrid(): void {
  const start = page * pageSize;
  const visible = matches.slice(start, start + pageSize);
  grid.replaceChildren(...visible.map(card));
  const total = matches.length;
  const end = start + visible.length;
  count.textContent =
    total === 0 ? say("noResults") : lang === "ja" ? `${total} 件中 ${start + 1}〜${end} 件` : `${start + 1}–${end} of ${total} crests`;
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
  button.addEventListener("click", () => {
    choose(crest);
    void copy(
      copyText(crest, copyMode),
      copyStatus,
      `${say("copied")} · ${crest.name[lang]} · ${say(copyMode)}`,
      say("copyFailed"),
      say(copyMode),
    );
  });
  item.append(button);
  return item;
}

function renderPreview(): void {
  const tokens = names.value.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    const note = document.createElement("p");
    note.textContent = say("previewPlaceholder");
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
  matches = findCrests(search.value);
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
renderStage();
linkDocs();
void customElements.whenDefined("kazoku-embed-panel").then(() => {
  ready = true;
  renderPanel();
});
