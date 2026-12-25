---
title: "フレームワーク"
section: how-to
order: 7
description: "React、Vue、Svelte、Angular で Kamon Font を使います。"
---

家紋はフォントの文字なので、フレームワークで必要なのはスタイルシートと文字だけです。どの例も `mitsuba-aoi` を表示します。

## React

```tsx
import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
import { createRoot } from "react-dom/client";

function Crest({ id, label }) {
  return (
    <span role="img" aria-label={label} style={{ fontFamily: "Kamon Crests", fontSize: "8rem" }}>
      {codepoints[id].character}
    </span>
  );
}

createRoot(document.getElementById("app")).render(<Crest id="mitsuba-aoi" label="Three hollyhock leaves" />);
```

## Vue

```vue
<script setup>
import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

defineProps({ id: String, label: String });
</script>

<template>
  <span role="img" :aria-label="label">{{ codepoints[id].character }}</span>
</template>

<style scoped>
span {
  font-family: "Kamon Crests", sans-serif;
  font-size: 8rem;
}
</style>
```

```js no-check
import { createApp } from "vue";
import KamonCrest from "./KamonCrest.vue";

createApp(KamonCrest, { id: "mitsuba-aoi", label: "Three hollyhock leaves" }).mount("#app");
```

## Svelte

```svelte
<script>
  import "@johnmorrisdotca/kamon-font";
  import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

  let { id, label } = $props();
</script>

<span role="img" aria-label={label}>{codepoints[id].character}</span>

<style>
  span {
    font-family: "Kamon Crests", sans-serif;
    font-size: 8rem;
  }
</style>
```

```js no-check
import { mount } from "svelte";
import KamonCrest from "./KamonCrest.svelte";

mount(KamonCrest, { target: document.getElementById("app"), props: { id: "mitsuba-aoi", label: "Three hollyhock leaves" } });
```

## Angular

グローバルスタイルで、スタイルシートを読み込みます。

```css
@import "@johnmorrisdotca/kamon-font/index.css";
```

```ts no-check
import "@angular/compiler";
import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

@Component({
  selector: "app-crest",
  template: `<span role="img" aria-label="Three hollyhock leaves">{{ character }}</span>`,
  styles: `
    span { font-family: "Kamon Crests", sans-serif; font-size: 8rem; }
  `,
})
class CrestComponent {
  character = codepoints["mitsuba-aoi"].character;
}

bootstrapApplication(CrestComponent);
```
