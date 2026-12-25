import { readFile } from "node:fs/promises";

const PUA_START = 0xe000;
const PUA_END = 0xf8ff;

export type CodepointMap = Record<string, number>;

export const mapFile = new URL("../codepoints.json", import.meta.url);

export async function readCodepoints(): Promise<CodepointMap> {
  return JSON.parse(await readFile(mapFile, "utf8"));
}

/** `renamed` gives a renamed crest's new ID: its codepoint goes with it, so text that is already typed keeps showing the same crest. */
export function validateCodepoints(
  current: CodepointMap,
  previous: CodepointMap = {},
  renamed: Readonly<Record<string, string>> = {},
): void {
  for (const [id, codepoint] of Object.entries(previous)) {
    if ((current[id] ?? current[renamed[id] ?? ""]) !== codepoint) throw new Error(`Assigned codepoint changed or disappeared: ${id}`);
  }
  const entries = Object.entries(current).sort((a, b) => a[1] - b[1]);
  entries.forEach(([id, codepoint], index) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid crest id: ${id}`);
    if (codepoint !== PUA_START + index || codepoint > PUA_END) {
      throw new Error(`Codepoint for ${id} is repeated, outside the Private Use Area or out of sequence`);
    }
  });
}

export function assignCodepoints(
  previous: CodepointMap,
  ids: readonly string[],
  renamed: Readonly<Record<string, string>> = {},
): CodepointMap {
  validateCodepoints(previous);
  const map = Object.fromEntries(Object.entries(previous).map(([id, codepoint]) => [renamed[id] ?? id, codepoint]));
  let next = PUA_START + Object.keys(previous).length;
  for (const id of ids) {
    if (!Object.hasOwn(map, id)) map[id] = next++;
  }
  validateCodepoints(map, previous, renamed);
  return map;
}

export function unicodeRange(codepoints: readonly number[]): string {
  const sorted = [...new Set(codepoints)].sort((a, b) => a - b);
  const hex = (point: number) => point.toString(16).toUpperCase();
  let first: number | undefined;
  let last: number | undefined;
  const ranges: string[] = [];
  for (const point of sorted) {
    if (first !== undefined && last !== undefined && point !== last + 1) {
      ranges.push(first === last ? `U+${hex(first)}` : `U+${hex(first)}-${hex(last)}`);
      first = undefined;
    }
    first ??= point;
    last = point;
  }
  if (first !== undefined && last !== undefined) ranges.push(first === last ? `U+${hex(first)}` : `U+${hex(first)}-${hex(last)}`);
  return ranges.join(", ");
}
