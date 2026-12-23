---
title: "図柄で探す"
section: how-to
order: 4
description: "描かれているものから、英語か日本語で家紋を探します。デモでもコードでも探せます。"
---

[デモ](https://johnmorrisdotca.github.io/kamon-font/)で「bird」「鳥」「geometric shape」などと検索すると、家紋を図柄から探せます。名前、読み、ID でも探せます。

タグと検索機能は [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) のもので、家紋の ID はこのフォントと共通です。自分のコードで検索するには、フォントの元になっている版の Kamon Crests をインストールします。版は[出典のファイル](https://github.com/johnmorrisdotca/kamon-font/blob/main/NOTICE.md)に書いてあります。

```ts no-check
import { findCrests } from "@johnmorrisdotca/kamon-crests/search";
import { type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

export const birds = findCrests({ tag: "bird" }).map(({ id }) => codepoints[id as CrestId].character);
```

タグの名前は `@johnmorrisdotca/kamon-crests/manifest` の `TAGS` にあります。タグごとの家紋の数は、検索機能の `facets().tags` で確認できます。
