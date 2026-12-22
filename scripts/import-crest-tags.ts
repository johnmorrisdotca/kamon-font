import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { CrestTag } from "../src/codepoints.js";

const checkout = process.argv[2];
if (!checkout) throw new Error("Pass the path to a tagged Kamon Crests checkout.");

const { TAG_DEFINITIONS }: { TAG_DEFINITIONS: readonly CrestTag[] } = await import(
  pathToFileURL(resolve(checkout, "scripts/crests/tags.ts")).href
);
const { RECORDS }: { RECORDS: readonly { id: string; tags: readonly string[] }[] } = await import(
  pathToFileURL(resolve(checkout, "src/data/records.data.ts")).href
);

const tags = TAG_DEFINITIONS.map((tag) => `  ${JSON.stringify(tag)}`).join(",\n");
const assignments = RECORDS.map(({ id, tags }) => `  ${JSON.stringify(id)}: ${JSON.stringify(tags)}`).join(",\n");
await writeFile(new URL("../src/tags.json", import.meta.url), `[\n${tags}\n]\n`);
await writeFile(new URL("./crest-tags.json", import.meta.url), `{\n${assignments}\n}\n`);
