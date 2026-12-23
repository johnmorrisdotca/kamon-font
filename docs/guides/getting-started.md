---
title: "Getting started"
section: tutorial
order: 1
description: "Show a Japanese family crest on a web page or type one in a desktop app."
---

Kamon Font is a font whose characters are Japanese family crests. Each crest has a name such as `mitsuba-aoi` and its own character. The crests come from [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests).

npm and the jsDelivr CDN work from the first release. Until then, take the fonts from the [demo](https://johnmorrisdotca.github.io/kamon-font/).

## A crest on a web page

Save this page and open it. The `link` tag loads the styles, and the script looks up the character for `mitsuba-aoi`. The browser downloads only the small font of the crest families the page uses.

```html
<!doctype html>
<meta charset="utf-8">
<title>A family crest from a CDN</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@0.1.0/fonts/index.css">
<style>
  .crest { font-family: "Kamon Crests", sans-serif; font-size: 8rem; }
</style>
<span class="crest" id="crest" role="img" aria-label="Three hollyhock leaves"></span>
<script type="module">
  import { codepoints } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@0.1.0/dist/codepoints.js";

  document.getElementById("crest").textContent = codepoints["mitsuba-aoi"].character;
</script>
```

## A crest in a desktop app

Download `KamonCrests.otf` from the demo and [install it](install-on-a-computer.md). Copy a crest's character from the demo, paste it into your document and set it in **Kamon Crests**.

## Next

- [Use on the web](use-on-the-web.md): your own server, modules and codepoints.
- [Search by motif](search-by-motif.md): find a crest by what it shows.
- [Ligatures](ligatures.md): type a crest's name to draw it.
