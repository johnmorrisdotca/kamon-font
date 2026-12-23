---
title: "iframe に埋め込む"
section: how-to
order: 9
description: "アドレスで指定した家紋を表示するページです。スクリプトを追加できないサイトで使えます。"
---

埋め込みページは、アドレスで指定した内容を表示します。[並べるツール](https://johnmorrisdotca.github.io/kamon-font/builder.html)か、デモの「自分のページに入れる」で家紋を選び、iframe のコードをコピーします。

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

| 設定 | 指定できる値 | 指定しない場合 |
| --- | --- | --- |
| `crests` | 家紋の ID をコンマで区切って24点まで | `mitsuba-aoi` |
| `text` | 横に添える言葉（120字まで） | なし |
| `place` | 言葉の位置。`right`、`below`、`left` | `right` |
| `size` | 家紋の高さ（16〜512ピクセル） | 128 |
| `gap` | 家紋の間隔（大きさの0〜100%） | 10 |
| `ink` | 家紋の色（6桁の16進数） | 文字色 |
| `paper` | 背景の色（6桁の16進数） | なし |
| `lang` | `en` か `ja`。読み上げる名前と出典表示の言語 | ブラウザーの言語 |

ページには出典の表示があります。隠さないでください。
