---
title: "Install on a computer"
section: how-to
order: 2
description: "Install the OTF on macOS, Windows or Linux and use it in desktop apps."
---

Download **KamonCrests.otf** from the [demo](https://johnmorrisdotca.github.io/kamon-font/) or take `fonts/KamonCrests.otf` from the npm package. Select **Kamon Crests** in your app's font menu. Search the demo for a crest and copy its character to paste into the app.

## Install

| System | How |
| --- | --- |
| macOS | Open the OTF in Font Book and choose **Install**. [Font Book guide](https://support.apple.com/guide/font-book/install-and-validate-fonts-fntbk1000/mac) |
| Windows | Right-click the OTF and choose **Install**. Open the app again if it was running. [Windows font guide](https://support.microsoft.com/en-us/windows/experience/personalization/manage-fonts-in-windows) |
| Linux | Install the OTF with your desktop's font viewer, or copy it to your own fonts folder and refresh the font cache. |

```sh
mkdir -p ~/.local/share/fonts
cp KamonCrests.otf ~/.local/share/fonts/
fc-cache -f
```

## Use it in an app

| App | How |
| --- | --- |
| TextEdit | In a rich-text document, select a run of text, choose **Kamon Crests** and enable ligatures in the Fonts panel's Typography options. [TextEdit formatting](https://support.apple.com/guide/textedit/format-with-fonts-and-styles-txte2be20f33/mac) |
| Word | Use **Kamon Crests** for the selected text in desktop Word. For names, set **Font → Advanced → Ligatures** to **Standard Only** where available. [Word font guide](https://support.microsoft.com/en-us/word/add-a-font) |
| Keynote | On Mac, select **Kamon Crests** for your text box. Paste the character from the demo or choose **Use All** under **Ligatures** in the font's advanced options to type names. [Keynote guide](https://support.apple.com/guide/keynote/adjust-character-spacing-tand7ac3366f/mac) |
| Figma | Choose the locally installed font in the desktop app, or use Figma's font installer for the browser app. Paste a character, or enable standard ligatures in the text style. [Figma OpenType guide](https://help.figma.com/hc/en-us/articles/4913951097367-Use-OpenType-features) |
| Canva | If your account supports Brand Kit font uploads, upload the OTF to Brand Kit, choose it for the text box and paste the character from the demo. [Canva font guide](https://www.canva.com/help/upload-fonts/) |

Pasting a crest character works whatever the app's ligature setting is. For ordinary text, choose your text font again.
