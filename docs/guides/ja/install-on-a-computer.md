---
title: "パソコンにインストールする"
section: how-to
order: 2
description: "macOS、Windows、Linux に OTF をインストールして、アプリで使います。"
---

[デモ](https://johnmorrisdotca.github.io/kamon-font/)から **KamonCrests.otf** をダウンロードするか、npm パッケージ内の `fonts/KamonCrests.otf` を使います。アプリのフォント一覧で **Kamon Crests** を選びます。デモで家紋を探して文字をコピーし、アプリに貼り付けてください。

## インストール

| システム | 方法 |
| --- | --- |
| macOS | OTF を Font Book で開いて「インストール」を選びます。[Font Book のガイド](https://support.apple.com/guide/font-book/install-and-validate-fonts-fntbk1000/mac) |
| Windows | OTF を右クリックして「インストール」を選びます。アプリを開いていた場合は、開き直してください。[Windows のフォントのガイド](https://support.microsoft.com/en-us/windows/experience/personalization/manage-fonts-in-windows) |
| Linux | デスクトップ環境のフォントビューアーで OTF をインストールするか、自分のフォントのフォルダーにコピーして、フォントキャッシュを更新します。 |

```sh
mkdir -p ~/.local/share/fonts
cp KamonCrests.otf ~/.local/share/fonts/
fc-cache -f
```

## アプリで使う

| アプリ | 使い方 |
| --- | --- |
| テキストエディット | リッチテキスト書類で文字列を選び、フォントを **Kamon Crests** にします。「フォント」パネルの「タイポグラフィ」で合字を有効にします。[テキストエディットの書式](https://support.apple.com/guide/textedit/format-with-fonts-and-styles-txte2be20f33/mac) |
| Word | デスクトップ版 Word で文字列を選び、フォントを **Kamon Crests** にします。名前で入力する場合は、設定がある版で「フォント」→「詳細設定」→「合字」を「標準のみ」にします。[Word のフォントのガイド](https://support.microsoft.com/en-us/word/add-a-font) |
| Keynote | Mac 版では、テキストボックスのフォントを **Kamon Crests** にします。デモから家紋の文字を貼り付けるか、フォントの詳細設定で「合字」を「すべてを使用」にして名前を入力します。[Keynote のガイド](https://support.apple.com/guide/keynote/adjust-character-spacing-tand7ac3366f/mac) |
| Figma | デスクトップアプリではインストール済みのフォントを選びます。ブラウザー版では Figma のフォントインストーラーを使います。家紋の文字を貼り付けるか、テキストスタイルで標準合字を有効にします。[Figma の OpenType のガイド](https://help.figma.com/hc/en-us/articles/4913951097367-Use-OpenType-features) |
| Canva | ブランドキットにフォントをアップロードできるアカウントでは、OTF をアップロードして、テキストボックスでフォントを選びます。デモから家紋の文字を貼り付けてください。[Canva のフォントのガイド](https://www.canva.com/help/upload-fonts/) |

家紋の文字を貼り付ける方法は、アプリの合字の設定に関係なく使えます。通常の文章を入力するときは、元の本文用フォントに戻します。
