import { readFile, writeFile } from "node:fs/promises";
import { withFamilyBlock } from "@johnmorrisdotca/kazoku-ui/family-readme";
import { FAMILY_ID } from "./family.ts";

const file = new URL("../README.md", import.meta.url);
const before = await readFile(file, "utf8");
const after = withFamilyBlock(before, FAMILY_ID);
if (after === null) throw new Error("README.md is missing its family block markers");
if (process.argv.includes("--check")) {
  if (before !== after) throw new Error("The README family block is out of date. Run pnpm readme:family.");
} else {
  await writeFile(file, after);
}
