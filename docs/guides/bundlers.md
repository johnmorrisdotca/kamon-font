---
title: "Bundlers"
section: how-to
order: 8
description: "Kamon Font with Vite and webpack."
---

Import the package and your bundler copies the fonts into the build. The browser still downloads only the crest families that the page uses.

## Vite

```html
<!doctype html>
<meta charset="utf-8">
<title>Kamon Font with Vite</title>
<p class="crest" role="img" aria-label="Three hollyhock leaves">&#xE000;</p>
<script type="module" src="./main.js"></script>
```

```js no-check
import "@johnmorrisdotca/kamon-font";
import "./style.css";
```

```css
.crest {
  font-family: "Kamon Crests", sans-serif;
  font-size: 8rem;
}
```

## webpack

webpack needs a rule for CSS and one for the font files.

```html
<!doctype html>
<meta charset="utf-8">
<title>Kamon Font with webpack</title>
<body>
<p style="font: 8rem 'Kamon Crests', sans-serif" role="img" aria-label="Three hollyhock leaves">&#xE000;</p>
<script src="./dist/main.js"></script>
</body>
```

```js no-check
import "@johnmorrisdotca/kamon-font/index.css";
```

```js no-check
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

export default {
  mode: "production",
  entry: here("./src/index.js"),
  output: { path: here("./dist"), filename: "main.js", publicPath: "dist/" },
  module: {
    rules: [
      { test: /\.css$/, use: ["style-loader", "css-loader"] },
      { test: /\.woff2$/, type: "asset/resource" },
    ],
  },
};
```
