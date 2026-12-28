---
title: "Use on the web"
section: how-to
order: 3
description: "Load the CSS from a CDN, your own server or a module, and look up characters by crest name."
---

The fonts are on npm and on the jsDelivr CDN.

## With a script tag

This page needs no build step. It loads the CSS and the codepoint table from jsDelivr.

```html
<!doctype html>
<meta charset="utf-8">
<title>A family crest from a CDN</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@0.1.1/fonts/index.css">
<style>
  .crest { font-family: "Kamon Crests", sans-serif; font-size: 8rem; }
</style>
<span class="crest" id="crest" role="img" aria-label="Three hollyhock leaves"></span>
<script type="module">
  import { codepoints } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@0.1.1/dist/codepoints.js";

  document.getElementById("crest").textContent = codepoints["mitsuba-aoi"].character;
</script>
```

## From your own server

Copy the package's `fonts` folder beside your page, or unpack the web fonts ZIP from the [demo](https://johnmorrisdotca.github.io/kamon-font/). `fonts/index.css` has one small font for each crest family, and `unicode-range` makes the browser load only the families on the page. `&#xE000;` is `mitsuba-aoi`.

```html
<!doctype html>
<meta charset="utf-8">
<title>A family crest from your own server</title>
<link rel="stylesheet" href="./fonts/index.css">
<style>
  .crest { font-family: "Kamon Crests", sans-serif; font-size: 8rem; }
</style>
<span class="crest" role="img" aria-label="Three hollyhock leaves">&#xE000;</span>
```

## As a module

```sh
npm install @johnmorrisdotca/kamon-font
```

```js no-check
import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const crest = document.createElement("span");
crest.textContent = codepoints["mitsuba-aoi"].character;
crest.setAttribute("role", "img");
crest.setAttribute("aria-label", "Three hollyhock leaves");
crest.style.font = '8rem "Kamon Crests", sans-serif';
document.getElementById("app").append(crest);
```

## Codepoints

The `/codepoints` export has the `codepoints` object and the types `CrestId` and `CrestCodepoint`. The same data is in `/characters.json`, and `/codepoints.json` maps each name to its number.

```js no-check
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const { codepoint } = codepoints["mitsuba-aoi"];
console.log(`mitsuba-aoi is U+${codepoint.toString(16).toUpperCase()}`);
```

Characters start at U+E000 in Unicode's Private Use Area. A crest keeps its number for ever, even if it leaves the catalogue.

## TypeScript

```ts no-check
import { type CrestCodepoint, type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
import "@johnmorrisdotca/kamon-font";

export function crest(id: CrestId, label: string): HTMLSpanElement {
  const { character }: CrestCodepoint = codepoints[id];
  const span = document.createElement("span");
  span.textContent = character;
  span.setAttribute("role", "img");
  span.setAttribute("aria-label", label);
  span.style.fontFamily = '"Kamon Crests"';
  return span;
}
```
