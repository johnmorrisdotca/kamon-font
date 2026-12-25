---
title: "How it is made"
section: explanation
order: 10
description: "How the font is built and where the crest drawings come from."
---

## Where the crests come from

All glyph outlines are conversions of drawings © John Morris, used under the MIT licence from [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests). Nothing is drawn, traced or changed in this package: a wrong shape is fixed in Kamon Crests.

Kamon Crests includes drawings based on traditional geometric constructions and uses the public-domain *Iroha-wake shinsen monchō* (伊呂波分新撰紋帳), edited by Inoue Katsugorō (井上勝五郎), published by Kunshidō (薫志堂) in Tokyo in 1892. National Diet Library Digital Collections, call number 特59-56. [Catalogue and digitized book](https://dl.ndl.go.jp/pid/780550)

The exact source and credit for each drawing, including the few whose proportions were read from present-day pictures, are in the [Kamon Crests notices](https://github.com/johnmorrisdotca/kamon-crests/blob/v1.30.0/NOTICE.md).

## The outlines

The build expands strokes, combines overlaps and turns SVG fills into closed nonzero outlines. A 1,000-unit em keeps the points on a grid of one thousandth of the text size. Each crest is one em wide, with a margin of 50 units around the square drawing. The ascender is 800 and the descender −200, which centres the drawing in the line.

## The files

| File | About |
| --- | ---: |
| Desktop OTF | 2.46 MB |
| Full WOFF2 | 1.33 MB |
| Largest family WOFF2 | 66 KB |
| Mean of the family WOFF2 files | 9.1 KB |

The build prints the exact sizes.

## The name

Kamon (家紋, かもん) means a Japanese family crest.

## Working on it

Use Node 24 or later and pnpm 10.34.10. `pnpm check` runs the lint, the types, the builds, the tests and the packed-package check. `pnpm test:usage` runs every example against the packed package, and `pnpm test:demo` runs the browser tests. The dev server is `pnpm dev` on port 9300.

When the pinned Kamon Crests version moves, run `pnpm assign:codepoints` and commit the new assignments. `skipped.json` records the reason for any crest that cannot be converted.
