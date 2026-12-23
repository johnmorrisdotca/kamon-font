---
title: "Limits"
section: troubleshooting
order: 12
description: "What the font does not do, and what to check when a crest does not show."
---

## Limits

- It is not a text font. It has no kana, kanji or readable letters.
- A crest is drawn in one colour, in one weight.
- The characters are in Unicode's Private Use Area. They mean a crest only in this font, so another font shows something else or an empty box.
- Fine lines run together at small sizes. Try the size you need.
- A name typed as a ligature needs the full font and an app that applies standard ligatures.

## A crest shows as an empty box

Check that the stylesheet loaded and that the element's `font-family` is `"Kamon Crests"`. For a crest typed by name, load `ligatures.css` and use `"Kamon Crests Names"`. In a desktop app, check that the font is installed and selected, and open the app again after installing.

## A typed name shows nothing

The name must be exact, lowercase and in one run of text. Letter spacing and some editors split the run. Paste the character instead.
