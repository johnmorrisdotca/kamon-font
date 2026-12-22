import { writeFile } from "node:fs/promises";
import crestTags from "./crest-tags.json" with { type: "json" };

const tagsById: Readonly<Record<string, readonly string[] | undefined>> = crestTags;

export async function writeCharacters(crests: readonly { id: string; codepoint: number }[]): Promise<void> {
  const characters = Object.fromEntries(
    crests.map(({ id, codepoint }) => {
      const tags = tagsById[id];
      if (!tags?.length) throw new Error(`Missing tags for ${id}. Run pnpm import:crest-tags with a tagged Kamon Crests checkout.`);
      return [id, { codepoint, character: String.fromCodePoint(codepoint), tags }];
    }),
  );
  await writeFile(new URL("../src/codepoints.json", import.meta.url), `${JSON.stringify(characters, null, 2)}\n`);
}
