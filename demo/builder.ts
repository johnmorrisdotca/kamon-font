import "@johnmorrisdotca/kazoku-ui/family.css";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/menu/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "../fonts/index.css";
import "./style.css";
import "./builder.css";
import { byId, type Crest, catalogue, findCrests } from "./catalogue.ts";
import { type Choice, choiceQuery, crestCss, htmlSnippet, MOST_CRESTS, type NamedCrest, type Place, readChoice, START } from "./choice.ts";
import { choiceRow, copy, element, readable } from "./controls.ts";
import { drawSvg } from "./draw.ts";
import { INKS, type Language, PAPERS, type Word, words } from "./words.ts";

declare function familyLanguage(options: { id: string; words: typeof words; onChange: (value: Language) => void }): { lang: Language };

const pageSize = 24;
const search = element<HTMLInputElement>("add-search");
const text = element<HTMLInputElement>("text");
const size = element<HTMLInputElement>("size");
const gap = element<HTMLInputElement>("gap");
const status = element("builder-status");
const loading = element("load-status");
const previous = element<HTMLButtonElement>("previous");
const next = element<HTMLButtonElement>("next");

let state: Choice = readChoice(location.search, (id) => byId.has(id));
let matches = catalogue;
let page = 0;
let svg = "";
let drawing = 0;
let lang = familyLanguage({
  id: "kamon-font",
  words,
  onChange(value) {
    lang = value;
    status.replaceChildren();
    render();
    renderAdd();
  },
}).lang;

const say = (key: Word) => words[lang][key];
const chosen = (): Crest[] => state.crests.flatMap((id) => byId.get(id) ?? []);
const named = (): NamedCrest[] =>
  chosen().map((crest) => ({ character: crest.character, codepoint: crest.codepoint, label: crest.name[lang] }));

function set(change: Partial<Choice>): void {
  state = { ...state, ...change };
  status.replaceChildren();
  render();
  const address = new URL(location.href);
  const kept = new URLSearchParams(choiceQuery(state));
  for (const key of ["lang", "theme"]) {
    const value = address.searchParams.get(key);
    if (value) kept.set(key, value);
  }
  history.replaceState(history.state, "", `?${String(kept).replaceAll("%2C", ",")}`);
}

const button = (label: string, press: () => void): HTMLButtonElement => {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  node.addEventListener("click", press);
  return node;
};

function render(): void {
  text.value = state.text;
  size.value = String(state.size);
  gap.value = String(state.gap);
  element("size-out").textContent = `${state.size} px`;
  element("gap-out").textContent = `${state.gap}%`;
  pressPlace(state.place);
  pressInk(state.ink);
  pressPaper(state.paper);
  element<HTMLInputElement>("ink-other").value = `#${state.ink || "14110f"}`;
  element<HTMLInputElement>("paper-other").value = `#${state.paper || "fffdf5"}`;
  element("row").replaceChildren(
    ...chosen().map((crest, index) => {
      const item = document.createElement("li");
      const remove = button("", () => set({ crests: state.crests.filter((_, at) => at !== index) }));
      remove.className = "row-crest";
      remove.setAttribute("aria-label", `${say("builderRemove")} · ${crest.name[lang]}`);
      const glyph = document.createElement("span");
      glyph.className = "crest-glyph";
      glyph.textContent = crest.character;
      const cross = document.createElement("span");
      cross.textContent = "×";
      remove.append(glyph, cross);
      item.append(remove);
      return item;
    }),
  );
  element("row-note").textContent =
    state.crests.length === 0
      ? say("builderEmpty")
      : state.crests.length >= MOST_CRESTS
        ? say("builderFull").replace("{most}", String(MOST_CRESTS))
        : "";
  element<HTMLAnchorElement>("open-embed").href = `embed.html?${choiceQuery(state)}`;
  for (const id of ["save-svg", "save-png", "copy-character", "copy-css", "copy-html"])
    element<HTMLButtonElement>(id).disabled = state.crests.length === 0;
  element<HTMLButtonElement>("clear").disabled = state.crests.length === 0;
  element<HTMLButtonElement>("reset").disabled = choiceQuery(state) === choiceQuery(START);
  void draw();
}

async function draw(): Promise<void> {
  const turn = ++drawing;
  loading.textContent = say("loading");
  try {
    const made = await drawSvg(state, named(), chosen());
    if (turn !== drawing) return;
    svg = made;
    element("preview").innerHTML = made;
    loading.textContent = "";
  } catch {
    if (turn === drawing) loading.textContent = say("loadFailed");
  }
}

function renderAdd(): void {
  const start = page * pageSize;
  element("add-grid").replaceChildren(
    ...matches.slice(start, start + pageSize).map((crest) => {
      const item = document.createElement("li");
      const add = button("", () => {
        if (state.crests.length < MOST_CRESTS) set({ crests: [...state.crests, crest.id] });
      });
      add.className = "add-crest";
      add.setAttribute("aria-label", `${crest.name[lang]} ${crest.id}`);
      add.title = crest.name[lang];
      const glyph = document.createElement("span");
      glyph.className = "crest-glyph";
      glyph.textContent = crest.character;
      add.append(glyph);
      item.append(add);
      return item;
    }),
  );
  const pages = Math.ceil(matches.length / pageSize);
  element("add-count").textContent = matches.length === 0 ? say("noResults") : String(matches.length);
  element("add-pages").hidden = pages <= 1;
  element("page-number").textContent = `${page + 1} / ${pages}`;
  previous.disabled = page === 0;
  next.disabled = page + 1 >= pages;
}

for (const [id, list] of [
  ["ink", INKS],
  ["paper", PAPERS],
] as const) {
  element(id).replaceChildren(
    ...list.map(([value, key]) => {
      const node = button(say(key), () => {});
      node.dataset.value = value;
      node.dataset.say = key;
      return node;
    }),
  );
}
const pressPlace = choiceRow(element("place"), (value) => set({ place: value as Place }));
const pressInk = choiceRow(element("ink"), (value) => set(readable(value, state.paper, "ink")));
const pressPaper = choiceRow(element("paper"), (value) => set(readable(state.ink, value, "paper")));
element<HTMLInputElement>("ink-other").addEventListener("input", (event) =>
  set({ ink: (event.target as HTMLInputElement).value.slice(1) }),
);
element<HTMLInputElement>("paper-other").addEventListener("input", (event) =>
  set({ paper: (event.target as HTMLInputElement).value.slice(1) }),
);
text.addEventListener("input", () => set({ text: text.value }));
size.addEventListener("input", () => set({ size: Number(size.value) }));
gap.addEventListener("input", () => set({ gap: Number(gap.value) }));
element("clear").addEventListener("click", () => set({ crests: [] }));
element("reset").addEventListener("click", () => set({ ...START, crests: [...START.crests] }));
search.addEventListener("input", () => {
  matches = findCrests(search.value);
  page = 0;
  renderAdd();
});
previous.addEventListener("click", () => {
  page -= 1;
  renderAdd();
  search.focus();
});
next.addEventListener("click", () => {
  page += 1;
  renderAdd();
  search.focus();
});

function save(blob: Blob, name: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}
const fileName = () => `kamon-${state.crests.slice(0, 3).join("-") || "crest"}`;
element("save-svg").addEventListener("click", () => save(new Blob([svg], { type: "image/svg+xml" }), `${fileName()}.svg`));
element("save-png").addEventListener("click", async () => {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")?.drawImage(image, 0, 0);
  canvas.toBlob((blob) => blob && save(blob, `${fileName()}.png`), "image/png");
});
for (const [id, make, label] of [
  [
    "copy-character",
    () =>
      chosen()
        .map((crest) => crest.character)
        .join(""),
    "copyCharacter",
  ],
  ["copy-css", () => crestCss(state), "copyCss"],
  ["copy-html", () => htmlSnippet(state, named()), "copyHtml"],
] as const) {
  element(id).addEventListener("click", () => void copy(make(), status, say("copied"), say("copyFailed"), say(label)));
}

render();
renderAdd();
