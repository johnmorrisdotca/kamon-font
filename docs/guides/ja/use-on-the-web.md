---
title: "ウェブで使う"
section: how-to
order: 3
description: "CSS を CDN、自分のサーバー、モジュールから読み込み、家紋の名前で文字を調べます。"
---

フォントは npm と jsDelivr の CDN で使えます。

## script タグで使う

次の HTML は、ビルドなしで動きます。CSS とコードポイント表を jsDelivr から読み込みます。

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

## 自分のサーバーから配る

パッケージの `fonts` フォルダーをページの隣に置くか、[デモ](https://johnmorrisdotca.github.io/kamon-font/)のウェブ用フォントの ZIP を展開します。`fonts/index.css` には家紋の種類ごとの小さなフォントがあり、`unicode-range` によって、ブラウザーはページにある種類だけを読み込みます。`&#xE000;` は `mitsuba-aoi` です。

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

## モジュールとして使う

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

## コードポイント

`/codepoints` からは、`codepoints` オブジェクトと、`CrestId` と `CrestCodepoint` の型を取り出せます。同じデータは `/characters.json` にもあります。`/codepoints.json` は、名前と数値の対応表です。

```js no-check
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const { codepoint } = codepoints["mitsuba-aoi"];
console.log(`mitsuba-aoi is U+${codepoint.toString(16).toUpperCase()}`);
```

文字は Unicode の私用領域の U+E000 から割り当てています。家紋の番号はずっと変わりません。家紋が一覧から外れても、その番号はほかの家紋に使いません。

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
