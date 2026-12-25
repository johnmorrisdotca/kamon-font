---
title: "はじめに"
section: tutorial
order: 1
description: "ウェブページに家紋を表示する方法と、パソコンのアプリで入力する方法です。"
---

Kamon Font は、日本の家紋を文字として収録したフォントです。家紋にはそれぞれ `mitsuba-aoi` のような名前と、専用の文字があります。図柄は [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) のものです。

npm と jsDelivr の CDN は、最初のリリースから使えます。それまでは、[デモ](https://johnmorrisdotca.github.io/kamon-font/)からフォントを入手してください。

## ウェブページに家紋を表示する

次の HTML をファイルに保存して開きます。`link` タグでスタイルを読み込み、スクリプトで `mitsuba-aoi` の文字を調べます。ブラウザーは、ページで使う種類の小さなフォントだけをダウンロードします。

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

## パソコンのアプリで家紋を使う

デモから `KamonCrests.otf` をダウンロードして、[インストール](install-on-a-computer.md)します。デモで家紋の文字をコピーし、書類に貼り付けて、フォントを **Kamon Crests** にします。

## 次に読む

- [ウェブで使う](use-on-the-web.md)：自分のサーバー、モジュール、コードポイント。
- [図柄で探す](search-by-motif.md)：描かれているものから家紋を探します。
- [合字](ligatures.md)：家紋の名前を入力して表示します。
