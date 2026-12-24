import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MANIFEST } from "@johnmorrisdotca/kamon-crests/manifest";
import { defineConfig } from "vite";
import { buildPage } from "./scripts/page.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const pkg = read("./package.json");
const drawn = Object.keys(read("./codepoints.json"));
const counts = {
  count: drawn.length,
  families: new Set(MANIFEST.filter(({ id }) => drawn.includes(id)).map(({ family }) => family)).size,
  version: pkg.devDependencies["@johnmorrisdotca/kamon-crests"] as string,
};
const characters = read("./codepoints.json") as Record<string, number>;
const embedCrests = Object.fromEntries(
  MANIFEST.flatMap(({ id, name }) => {
    const point = characters[id];
    return point === undefined ? [] : [[id, [String.fromCodePoint(point), name.en, name.ja]]];
  }),
);
const page = (name: string) => fileURLToPath(new URL(`./demo/${name}`, import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL("./demo", import.meta.url)),
  base: "./",
  define: { __VERSION__: JSON.stringify(pkg.version), __COUNTS__: JSON.stringify(counts) },
  build: {
    outDir: fileURLToPath(new URL("./dist/demo", import.meta.url)),
    assetsInlineLimit: 0,
    emptyOutDir: true,
    rollupOptions: { input: { index: page("index.html"), builder: page("builder.html"), embed: page("embed.html") } },
  },
  plugins: [
    {
      name: "embed-crests",
      resolveId: (id) => (id === "virtual:embed-crests" ? `\0${id}` : null),
      load: (id) => (id === "\0virtual:embed-crests" ? `export default ${JSON.stringify(embedCrests)};` : null),
    },
    {
      name: "family-template",
      transformIndexHtml: {
        order: "pre",
        handler(html, context) {
          return buildPage(context.filename.split(/[\\/]/).pop() ?? "", html, counts);
        },
      },
    },
  ],
});
