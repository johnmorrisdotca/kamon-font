import { fileURLToPath } from "node:url";
import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader } from "@johnmorrisdotca/kazoku-ui/family-template";
import { defineConfig } from "vite";
import { FAMILY_ID } from "./scripts/family.ts";

export default defineConfig({
  root: fileURLToPath(new URL("./demo", import.meta.url)),
  base: "./",
  build: {
    outDir: fileURLToPath(new URL("./dist/demo", import.meta.url)),
    assetsInlineLimit: 0,
    emptyOutDir: true,
  },
  plugins: [
    {
      name: "family-template",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return html
            .replace(
              "<!-- family head -->",
              familyHead({
                id: FAMILY_ID,
                title: "Kamon Font 家紋フォント",
                description:
                  "Japanese family crests as a font for desktop and web. 日本の家紋をパソコンやウェブサイトで使えるフォントです。",
              }),
            )
            .replace("<!-- family header -->", familyHeader({ id: FAMILY_ID }))
            .replace("<!-- family footer -->", familyFooter({ id: FAMILY_ID }))
            .replace("<!-- family script -->", () => `<script>${FAMILY_SCRIPT}</script>`);
        },
      },
    },
  ],
});
