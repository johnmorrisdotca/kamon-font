// The family's must-have list for a package (kazoku-ui docs/package-standard.md). scripts/check-standard.mjs is kazoku-ui's
// templates/check-standard.mjs, copied unchanged and held to one recorded hash.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { FAMILY } from "@johnmorrisdotca/kazoku-ui/family-template";
import { expect, test } from "vitest";

const standard = (await import(new URL("../scripts/check-standard.mjs", import.meta.url).href)) as {
  STANDARD_VERSION: string;
  standardOf(root: string): { missing: { item: string }[] };
};

const RECORDED = { version: "2026-12-23b", sha256: "f27d1ab174c0f1a7dc392af75ff21e7f82b2b0256fe6b78b6af66ade83280931" };

test("the check is kazoku-ui's, byte for byte", () => {
  expect(standard.STANDARD_VERSION).toBe(RECORDED.version);
  expect(createHash("sha256").update(readFileSync("scripts/check-standard.mjs")).digest("hex")).toBe(RECORDED.sha256);
});

test("this package has every item of the family's must-have list", () => {
  // Until kazoku-ui's family list holds Kamon Font, `family-files` is the one item this repository cannot fill by itself.
  const listed = FAMILY.some(({ id }) => id === "kamon-font");
  expect(standard.standardOf(".").missing.map(({ item }) => item)).toEqual(listed ? [] : ["family-files"]);
});

test("CITATION.cff carries package.json's keywords", () => {
  const { keywords } = JSON.parse(readFileSync("package.json", "utf8")) as { keywords: string[] };
  const cited = [...readFileSync("CITATION.cff", "utf8").matchAll(/^ {2}- "(.+)"$/gm)].map((match) => match[1]);
  expect(cited).toEqual(keywords);
  expect(keywords.length).toBeGreaterThanOrEqual(30);
  expect(keywords.length).toBeLessThanOrEqual(40);
});

test("no page or guide has a count of crests typed by hand", () => {
  const files = [
    "README.md",
    "demo/words.ts",
    "demo/index.html",
    "demo/builder.html",
    ...["docs/guides", "docs/guides/ja"].flatMap((folder) =>
      readdirSync(folder)
        .filter((name) => name.endsWith(".md"))
        .map((name) => `${folder}/${name}`),
    ),
  ];
  const count = Object.keys(JSON.parse(readFileSync("codepoints.json", "utf8"))).length;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    expect(text, file).not.toContain(count.toLocaleString("en-CA"));
    expect(text, file).not.toContain(String(count));
  }
});

test("links to Kamon Crests' notices name the version the font is built from", () => {
  const version = (JSON.parse(readFileSync("package.json", "utf8")) as { devDependencies: Record<string, string> }).devDependencies[
    "@johnmorrisdotca/kamon-crests"
  ];
  const files = [
    "NOTICE.md",
    ...["docs/guides", "docs/guides/ja"].flatMap((folder) => readdirSync(folder).map((name) => `${folder}/${name}`)),
  ];
  for (const file of files.filter((name) => name.endsWith(".md"))) {
    for (const [, tag] of readFileSync(file, "utf8").matchAll(/kamon-crests\/blob\/([^/]+)\/NOTICE\.md/g))
      expect(tag, file).toBe(`v${version}`);
  }
});
