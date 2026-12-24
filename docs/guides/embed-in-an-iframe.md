---
title: "Embed in an iframe"
section: how-to
order: 9
description: "A page that draws the crests its address names, for a site that cannot run your script."
---

The embed page draws what its address says. Choose your crests in the [builder](https://johnmorrisdotca.github.io/kamon-font/builder.html) or in “Put it in your page” on the demo, and copy the iframe code.

```html
<!doctype html>
<meta charset="utf-8">
<title>A family crest in an iframe</title>
<iframe
  src="https://johnmorrisdotca.github.io/kamon-font/embed.html?crests=mitsuba-aoi&size=160&ink=14110f&paper=fffdf5"
  title="Three hollyhock leaves"
  width="240"
  height="240"
  loading="lazy"
  style="border: 0"></iframe>
```

| Setting | What it takes | Without it |
| --- | --- | --- |
| `crests` | Crest IDs with commas between them, up to 24 | `mitsuba-aoi` |
| `text` | Words beside the crests, up to 120 characters | none |
| `place` | `right`, `below` or `left` for the words | `right` |
| `size` | The height of a crest in pixels, 16 to 512 | 128 |
| `gap` | Space between crests, 0 to 100 percent of the size | 10 |
| `ink` | The crests' colour as six hex digits | the text colour |
| `paper` | The background as six hex digits | none |
| `lang` | `en` or `ja`, for the crests' spoken names and the credit line | the browser's language |

The page carries its credit line. Keep it visible.
