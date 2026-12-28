// The demo's pages inside the family's header, credit line and footer, with the English written in from demo/words.ts.
import {
  FAMILY_SCRIPT,
  familyFooter,
  familyHead,
  familyHeader,
  familyUnreviewed,
  withFamilyTabs,
} from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { escapeHtml } from "../demo/choice.ts";
import { BOOK, type Counts, CRESTS_DEMO, CRESTS_REPO, filledWords, REPO } from "../demo/words.ts";
import { FAMILY_ID } from "./family.ts";

export const PAGES = {
  index: {
    en: {
      name: "Kamon Font",
      what: "Japanese family crests as a font",
      description: "Search Japanese family crests, try one large in any colour, and download the font for your computer or website.",
    },
    ja: {
      name: "Kamon Font 家紋フォント",
      what: "日本の家紋のフォント",
      description: "日本の家紋を探して、好きな色で大きく表示し、パソコン用やウェブ用のフォントをダウンロードできます。",
    },
  },
  builder: {
    en: {
      name: "Kamon Font",
      what: "Builder for a row of crests",
      description: "Set one crest or a row of crests with your own words, and save it as SVG, PNG or PDF.",
    },
    ja: {
      name: "Kamon Font 家紋フォント",
      what: "家紋を並べるツール",
      description: "家紋を一つ、またはいくつか並べ、言葉を添えて SVG、PNG、PDF で保存できます。",
    },
  },
};

export const credits = (version: string) => ({
  en: `Crest drawings © John Morris (MIT), from Kamon Crests ${version}, whose sources include two public-domain crest books, of 1892 and 1891, in the National Diet Library.`,
  ja: `家紋の図柄は John Morris が著作権を持つ Kamon Crests ${version}（MIT ライセンス）のものです。出典には、国立国会図書館にある明治25年と明治24年の紋帳（どちらも著作権の保護期間が満了）も含まれます。`,
});

const LINKS = [
  { href: "./", say: "pageDemo", also: ["index.html"] },
  { href: "builder.html", say: "pageBuilder" },
  { href: "docs/", say: "pageDocs", group: "resources" },
  { href: "embed.html", say: "pageEmbed", group: "resources" },
  { href: CRESTS_DEMO, say: "pageCrests", group: "resources" },
];

export function buildPage(file: string, html: string, counts: Counts): string {
  const repoNotice = `${REPO}/blob/main/NOTICE.md`;
  const line = credits(counts.version);
  if (file === "embed.html") return html.replace("<!--frame:credits-->", () => pageCreditsHtml(line, { embed: true, href: repoNotice }));
  const texts = PAGES[file === "builder.html" ? "builder" : "index"];
  const english = filledWords(counts).en as Record<string, string>;
  const values: Record<string, string> = { REPO, CRESTS_DEMO, CRESTS_REPO, BOOK, CRESTS_VERSION: counts.version };
  const page = html
    .replace("<!--frame:header-->", "<!--family:header-->")
    .replace("<!--frame:credits-->", "<!--family:footer-->")
    .replace("<!--family:head-->", () =>
      familyHead({ id: FAMILY_ID, title: `${texts.en.name}: ${texts.en.what}`, description: texts.en.description }),
    )
    .replace("<!--family:header-->", () => familyHeader({ id: FAMILY_ID, links: LINKS, current: file }))
    .replace("<!--family:unreviewed-->", () => familyUnreviewed({ id: FAMILY_ID }))
    .replace("<!--family:footer-->", () => familyFooter({ id: FAMILY_ID, credits: line.en, creditsJa: line.ja, creditsHref: repoNotice }))
    .replace("<!--family:script-->", () => `<script>${FAMILY_SCRIPT}</script>`)
    .replace(/(<(\w+)\b[^>]*\bdata-say="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (whole, open: string, _tag, key: string, close: string) => {
      const word = english[key];
      return word === undefined ? whole : `${open}${escapeHtml(word)}${close}`;
    })
    .replace(/\{\{(\w+)\}\}/g, (whole, key: string) => values[key] ?? whole);
  return file === "index.html" ? withFamilyTabs(page, { id: FAMILY_ID }) : page;
}
