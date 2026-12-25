---
title: "Accessibility"
section: how-to
order: 6
description: "Give a crest that means something a name, and hide one that only decorates."
---

A crest is a private-use character, so a screen reader may skip it or say something unhelpful. Give a meaningful crest `role="img"` and put its name in `aria-label`, as the examples in these guides do. When the same name is written beside the crest and the crest only decorates it, use `aria-hidden="true"`.

With ligatures the text of the page is the crest's ID. Label it the same way, so that a screen reader says the name and not the ID.

The demo and builder work with a keyboard, follow the light or dark setting and are in English and Japanese.
