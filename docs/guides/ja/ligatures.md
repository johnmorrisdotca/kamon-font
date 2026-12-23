---
title: "合字"
section: how-to
order: 5
description: "mitsuba-aoi のような家紋の名前を入力すると、家紋が表示されます。"
---

全家紋入りのフォントは、OpenType の標準合字 `liga` を使って、家紋の名前を家紋に置き換えます。小文字で、ハイフンも含めて、名前を途中で区切らずに入力してください。名前を読み取れるように、英字、数字、ハイフンには何も表示されない字形が入っています。そのため、家紋の名前でない文字は表示されません。

ウェブでは `ligatures.css` を読み込みます。このファイルは、すべての家紋が入った WOFF2 を読み込みます。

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

パソコンのアプリでは、OTF をインストールして標準合字を有効にします。[パソコンにインストールする](install-on-a-computer.md)をご覧ください。
