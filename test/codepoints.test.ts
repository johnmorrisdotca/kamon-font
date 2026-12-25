import { execFileSync } from "node:child_process";
import { MANIFEST, RENAMED_IDS } from "@johnmorrisdotca/kamon-crests/manifest";
import { describe, expect, test } from "vitest";
import { assignCodepoints, type CodepointMap, readCodepoints, unicodeRange, validateCodepoints } from "../scripts/codepoint-map.ts";

describe("Private Use Area assignments", () => {
  test("preserves the committed assignments and gives each manifest ID a codepoint", async () => {
    const current = await readCodepoints();
    // CI compares against the base before the change. Locally compare against the checked-out commit.
    const base = process.env.CODEPOINTS_BASE ?? "HEAD";
    const path = execFileSync("git", ["ls-tree", "--name-only", base, "--", "codepoints.json"], { encoding: "utf8" }).trim();
    const previous: CodepointMap = path ? JSON.parse(execFileSync("git", ["show", `${base}:codepoints.json`], { encoding: "utf8" })) : {};
    expect(() => validateCodepoints(current, previous, RENAMED_IDS)).not.toThrow();
    for (const { id } of MANIFEST) expect(current[id], id).toBeGreaterThanOrEqual(0xe000);
  });

  test("reserves removed IDs and appends new ones at the next free number", () => {
    expect(assignCodepoints({ old: 0xe000, kept: 0xe001 }, ["kept", "new-one", "new-one", "new-two"])).toEqual({
      old: 0xe000,
      kept: 0xe001,
      "new-one": 0xe002,
      "new-two": 0xe003,
    });
  });

  test("a renamed crest keeps its codepoint under its new ID", () => {
    const renamed = { old: "better" };
    expect(assignCodepoints({ old: 0xe000, kept: 0xe001 }, ["better", "kept", "new-one"], renamed)).toEqual({
      better: 0xe000,
      kept: 0xe001,
      "new-one": 0xe002,
    });
    expect(() => validateCodepoints({ better: 0xe001, kept: 0xe000 }, { old: 0xe000, kept: 0xe001 }, renamed)).toThrow(
      "changed or disappeared",
    );
  });

  test("rejects changed, removed, reused and out-of-sequence assignments", () => {
    expect(() => validateCodepoints({ a: 0xe001, b: 0xe000 }, { a: 0xe000, b: 0xe001 })).toThrow("changed or disappeared");
    expect(() => validateCodepoints({ b: 0xe000 }, { a: 0xe000 })).toThrow("changed or disappeared");
    expect(() => validateCodepoints({ a: 0xe000, b: 0xe000 })).toThrow("out of sequence");
    expect(() => validateCodepoints({ a: 0xe000, b: 0xf900 })).toThrow("outside the Private Use Area");
    expect(() => validateCodepoints({ a: 0xe000, b: 0xe002 })).toThrow("out of sequence");
    expect(() => validateCodepoints({ "A B": 0xe000 })).toThrow("Invalid crest id");
  });

  test("CSS ranges compress adjacent codepoints without claiming unrelated glyphs", () => {
    expect(unicodeRange([0xe014, 0xe002, 0xe000, 0xe014, 0xe001, 0xe01a, 0xe019])).toBe("U+E000-E002, U+E014, U+E019-E01A");
    expect(unicodeRange([0xe001])).toBe("U+E001");
    expect(unicodeRange([])).toBe("");
  });
});
