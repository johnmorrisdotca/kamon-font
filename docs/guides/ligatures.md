---
title: "Ligatures"
section: how-to
order: 5
description: "Type a crest's name, such as mitsuba-aoi, and the font draws the crest."
---

The full font turns a crest's name into the crest with the standard OpenType `liga` feature. Use the exact lowercase name, with its hyphens, as one run of text. The font has blank letters, digits and hyphens so that the shaper can match the name, so text that is not a crest name shows nothing.

On the web, load `ligatures.css`. It loads the full WOFF2, which holds every crest.

```html
<!doctype html>
<meta charset="utf-8">
<title>Family crests typed by name</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kamon-font@0.1.0/fonts/ligatures.css">
<style>
  .crest-name {
    font-family: "Kamon Crests Names", sans-serif;
    font-size: 8rem;
    font-variant-ligatures: common-ligatures;
    white-space: nowrap;
  }
</style>
<span class="crest-name" role="img" aria-label="Three hollyhock leaves">mitsuba-aoi</span>
```

In a desktop app, install the OTF and enable standard ligatures. See [Install on a computer](install-on-a-computer.md).
