import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { CrestTag } from "../src/codepoints.js";

const checkout = process.argv[2];
if (!checkout) throw new Error("Pass the path to a tagged Kamon Crests checkout.");

const { TAG_DEFINITIONS }: { TAG_DEFINITIONS: readonly CrestTag[] } = await import(
  pathToFileURL(resolve(checkout, "scripts/crests/tags.ts")).href
);

const tags = TAG_DEFINITIONS.map((tag) => `  ${JSON.stringify(tag)}`).join(",\n");
await writeFile(new URL("../src/tags.json", import.meta.url), `[\n${tags}\n]\n`);
