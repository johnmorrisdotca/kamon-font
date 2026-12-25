---
title: "Search by motif"
section: how-to
order: 4
description: "Find crests by what they show, in English or Japanese, on the demo or in your code."
---

Search the [demo](https://johnmorrisdotca.github.io/kamon-font/) for “bird”, “鳥” or “geometric shape” to find crests by motif. It also takes a name, a reading or an ID.

The tags and the search come from [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests), which uses the same crest IDs as this font. To search from your own code, install the version of Kamon Crests that the font is built from. The [notice file](https://github.com/johnmorrisdotca/kamon-font/blob/main/NOTICE.md) names it.

```ts no-check
import { findCrests } from "@johnmorrisdotca/kamon-crests/search";
import { type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

export const birds = findCrests({ tag: "bird" }).map(({ id }) => codepoints[id as CrestId].character);
```

`TAGS` in `@johnmorrisdotca/kamon-crests/manifest` lists the tag names, and `facets().tags` from the search entry counts the crests under each tag.
