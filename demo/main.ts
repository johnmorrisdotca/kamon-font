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
import { type CopyMode, type Crest, catalogue, copyText, byId as crestsById, findCrests, nearWords } from "./catalogue.ts";
import { type Choice, choiceQuery, embedCode, type NamedCrest, START } from "./choice.ts";
import { choiceRow, copy, element, readable } from "./controls.ts";
import { outlines, pictureOf } from "./draw.ts";
import type { Picture } from "./picture.ts";
import { type Format, save } from "./save.ts";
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
let comparing = false;
let side: "left" | "right" = "right";
const sides = { left: chosen, right: chosen };
let near: string[] = [];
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
    renderCompare();
    renderNear();
    linkDocs();
    for (const note of document.querySelectorAll(".save-status")) note.textContent = "";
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
  stage.style.color = ink ? `#${ink}` : paper ? "" : "#14110f";
  element("stage-box").style.background = paper ? `#${paper}` : "";
  element("stage-box").classList.toggle("checks", paper === "");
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
  if (comparing) sides[side] = crest;
  renderCompare();
  renderStage();
  renderPanel();
}

function renderCompare(): void {
  element("compare").hidden = !comparing;
  element("compare").parentElement?.classList.toggle("comparing", comparing);
  for (const [index, figure] of [...element("compare").querySelectorAll("figure")].entries()) {
    const crest = index === 0 ? sides.left : sides.right;
    const glyph = figure.querySelector(".compare-glyph") as HTMLElement;
    glyph.textContent = crest.character;
    glyph.setAttribute("aria-label", crest.name[lang]);
    (figure.querySelector("figcaption span") as HTMLElement).textContent = crest.name[lang];
    (figure.querySelector("code") as HTMLElement).textContent = crest.id;
  }
}

function renderNear(): void {
  element("near").hidden = near.length === 0;
  element("near").replaceChildren(
    say("near"),
    ...near.map((word) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fam-button";
      button.textContent = word;
      return button;
    }),
  );
}

function filter(): void {
  matches = findCrests(search.value);
  near = nearWords(search.value, matches.length);
  page = 0;
  copyStatus.replaceChildren();
  renderGrid();
  renderNear();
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
  button.className = "fam-chip crest-card";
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

let testerPaper = "fffdf5";
const testerInk = () => (testerPaper === "101d29" ? "ffffff" : "14110f");
const testerCrests = () => [...preview.querySelectorAll<HTMLElement>(".crest-ligature")];

function renderPreview(): void {
  const tokens = names.value.trim().split(/\s+/).filter(Boolean);
  preview.style.background = testerPaper ? `#${testerPaper}` : "";
  preview.style.color = `#${testerInk()}`;
  preview.classList.toggle("checks", testerPaper === "");
  if (tokens.length === 0) {
    const note = document.createElement("p");
    note.textContent = say("previewPlaceholder");
    preview.replaceChildren(note);
  } else {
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
  enable("tester-save", testerCrests().length > 0);
  const missing = tokens.filter((id) => !crestsById.has(id));
  status("tester-save").textContent = missing.length ? say("leftOut").replace("{names}", missing.join(", ")) : "";
}

const status = (row: string) => element(row).querySelector(".save-status") as HTMLElement;
function enable(row: string, on: boolean): void {
  for (const button of element(row).querySelectorAll("button")) button.disabled = !on;
}

// The stage's one crest, at the size and colours on the screen.
async function stagePicture(): Promise<[Picture, string[]]> {
  const crest = chosen;
  const value = { ...choice(), size: Math.round(Number.parseFloat(getComputedStyle(stage).fontSize)) };
  return [await pictureOf(value, named(value), [crest]), [crest.id]];
}

// The typed crests, each where the box has set it.
async function testerPicture(): Promise<[Picture, string[]]> {
  const set = testerCrests().flatMap((token) => {
    const crest = crestsById.get(token.textContent ?? "");
    return crest ? [{ crest, box: token.getBoundingClientRect() }] : [];
  });
  const left = Math.min(...set.map(({ box }) => box.left));
  const top = Math.min(...set.map(({ box }) => box.top));
  const paper = testerPaper;
  const ink = testerInk();
  const glyphs = await Promise.all(
    set.map(async ({ crest, box }) => ({
      path: (await outlines(crest.family))[crest.id] ?? "",
      x: box.left - left,
      y: box.top - top,
      size: box.height,
    })),
  );
  const picture = {
    width: Math.ceil(Math.max(...set.map(({ box }) => box.right)) - left),
    height: Math.ceil(Math.max(...set.map(({ box }) => box.bottom)) - top),
    paper,
    ink,
    title: set.map(({ crest }) => crest.name[lang]).join(", "),
    glyphs,
  };
  return [picture, set.map(({ crest }) => crest.id)];
}

for (const [row, make] of [
  ["stage-save", stagePicture],
  ["tester-save", testerPicture],
] as const) {
  element(row).addEventListener("click", async (event) => {
    const format = (event.target as Element).closest("button")?.dataset.format as Format | undefined;
    if (!format) return;
    const note = status(row);
    const left =
      row === "tester-save"
        ? names.value
            .trim()
            .split(/\s+/)
            .filter((id) => id && !crestsById.has(id))
        : [];
    note.textContent = "";
    try {
      const [picture, words] = await make();
      const done = await save(format, picture, words);
      const out = left.length ? ` · ${say("leftOut").replace("{names}", left.join(", "))}` : "";
      note.textContent = done ? `${say("saved")}${out}` : say("tooBig");
    } catch {
      note.textContent = say("saveFailed");
    }
  });
}
choiceRow(element("tester-paper"), (value) => {
  testerPaper = value;
  renderPreview();
});
enable("stage-save", true);

search.addEventListener("input", filter);
element("near").addEventListener("click", (event) => {
  const word = (event.target as Element).closest("button")?.textContent;
  if (!word) return;
  search.value = word;
  filter();
  search.focus();
});

const cellSize = element<HTMLInputElement>("cell-size");
function renderCells(): void {
  grid.style.setProperty("--cell", `${cellSize.value}px`);
  element("cell-size-out").textContent = `${cellSize.value} px`;
}
cellSize.addEventListener("input", renderCells);
choiceRow(element("mode"), (value) => {
  if (comparing === (value === "two")) return;
  comparing = value === "two";
  if (comparing) {
    sides.left = chosen;
    // The right side starts with another crest, so that there are two to look at.
    if (sides.right === chosen) sides.right = matches.find((crest) => crest !== chosen) ?? chosen;
    side = "right";
    pressSide(side);
  }
  renderCompare();
});
const pressSide = choiceRow(element("side"), (value) => {
  side = value as typeof side;
});

// Full screen: the part of the page itself moves into the dialog, with all its controls, and goes back when it closes.
const full = element<HTMLDialogElement>("full");
const mark = document.createComment("");
let opened: { part: HTMLElement; button: HTMLButtonElement } | undefined;
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-full]")) {
  button.addEventListener("click", () => {
    const part = button.closest("section") as HTMLElement;
    opened = { part, button };
    full.setAttribute("aria-label", part.querySelector("h2")?.textContent ?? "");
    part.replaceWith(mark);
    element("full-body").append(part);
    full.showModal();
    element("full-body").scrollTop = 0;
  });
}
element("full-close").addEventListener("click", () => full.close());
full.addEventListener("close", () => {
  if (!opened) return;
  mark.replaceWith(opened.part);
  opened.button.focus();
});

// How to install the font, starting with the visitor's own system.
function showSystem(value: string): void {
  for (const step of document.querySelectorAll<HTMLElement>("[data-system]")) step.hidden = step.dataset.system !== value;
}
const pressSystem = choiceRow(element("system"), showSystem);
const agent = navigator.userAgent;
const own = /Windows/.test(agent) ? "windows" : /Linux|X11|CrOS/.test(agent) && !/Android/.test(agent) ? "linux" : "mac";
pressSystem(own);
showSystem(own);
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
renderCells();
renderGrid();
renderPreview();
renderStage();
linkDocs();
void customElements.whenDefined("kazoku-embed-panel").then(() => {
  ready = true;
  renderPanel();
});
