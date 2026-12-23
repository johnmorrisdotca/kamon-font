# Kamon Font 家紋フォント

Kamon Font puts the Japanese family crests from [Kamon Crests 1.25.0](https://www.npmjs.com/package/@johnmorrisdotca/kamon-crests/v/1.25.0) in an installable OpenType font. The web package includes one small font per crest family and a full font for typing crest IDs.

Kamon Font は、Kamon Crests 1.25.0 にある日本の家紋を、パソコンにインストールできる OpenType フォントに収録しています。ウェブ用パッケージには、家紋の種類ごとに分けた小さなフォントと、家紋の ID を入力するための全家紋入りのフォントがあります。

![Crest catalogue showing glyphs, names and IDs in the search results for aoi](https://raw.githubusercontent.com/johnmorrisdotca/kamon-font/e0f0edf/e2e/demo.spec.ts-snapshots/crest-grid-chromium-linux.png)

## Guides / ガイド

| Guide / ガイド | What it covers / 内容 |
| --- | --- |
| [Install on your computer / パソコンにインストール](#install-on-your-computer--パソコンにインストール) | Install the OTF and insert crests in desktop apps.<br>OTF をインストールし、パソコンのアプリで家紋を入力します。 |
| [Use on the web / ウェブで使う](#use-on-the-web--ウェブで使う) | Load the CSS and display crest characters using codepoints.<br>CSS を読み込み、コードポイントを使って家紋の文字を表示します。 |
| [Search by motif / 題材で探す](#search-by-motif--題材で探す) | Find crests by motif and count them by tag.<br>家紋を題材から探し、タグごとに数えます。 |
| [Web ligatures / ウェブでの合字](#web-ligatures--ウェブでの合字) | Display crests by typing their IDs.<br>家紋の ID を入力して表示します。 |
| [Accessibility / アクセシビリティ](#accessibility--アクセシビリティ) | Label meaningful crests and hide decorative copies from screen readers.<br>意味のある家紋には名前を付け、飾りとして添えた家紋はスクリーンリーダーから隠します。 |
| [Development / 開発](#development--開発) | Build the font and refresh codepoint assignments.<br>フォントをビルドし、コードポイントの割り当てを更新します。 |

## Install on your computer / パソコンにインストール

Download **KamonCrests.otf** from the [demo](https://johnmorrisdotca.github.io/kamon-font/) or use `fonts/KamonCrests.otf` from the npm package. Select **Kamon Crests** in your app's font menu. Search the demo for a crest and copy its character to paste into the app.

デモから **KamonCrests.otf** をダウンロードするか、npm パッケージ内の `fonts/KamonCrests.otf` を使います。アプリのフォント一覧で **Kamon Crests** を選びます。デモで家紋を探して文字をコピーし、アプリに貼り付けてください。

| System / システム | Install / インストール |
| --- | --- |
| macOS | Open the OTF in Font Book and choose **Install**. [Font Book guide](https://support.apple.com/guide/font-book/install-and-validate-fonts-fntbk1000/mac)<br>OTF を Font Book で開いて「インストール」を選びます。 |
| Windows | Right-click the OTF and choose **Install**. Open the app again if it was running. [Windows font guide](https://support.microsoft.com/en-us/windows/experience/personalization/manage-fonts-in-windows)<br>OTF を右クリックして「インストール」を選びます。アプリを開いていた場合は、開き直してください。 |
| Linux | Install the OTF with your desktop's font viewer, or put it in `~/.local/share/fonts/` and run `fc-cache -f`.<br>パソコンのフォントビューアーで OTF をインストールするか、`~/.local/share/fonts/` に置いて `fc-cache -f` を実行します。 |

| App / アプリ | Use crests / 家紋の使い方 |
| --- | --- |
| TextEdit | In a rich-text document, select a text run, choose **Kamon Crests** and enable ligatures in the Fonts panel's Typography options. [TextEdit formatting](https://support.apple.com/guide/textedit/format-with-fonts-and-styles-txte2be20f33/mac)<br>リッチテキスト書類で文字列を選び、フォントを **Kamon Crests** にします。「フォント」パネルの「タイポグラフィ」で合字を有効にします。 |
| Word | Use **Kamon Crests** for the selected text in desktop Word. For IDs, set **Font → Advanced → Ligatures** to **Standard Only** where available. [Word font guide](https://support.microsoft.com/en-us/word/add-a-font)<br>デスクトップ版 Word で文字列を選び、フォントを **Kamon Crests** にします。ID を使う場合は、設定がある版で「フォント」→「詳細設定」→「合字」を「標準のみ」にします。 |
| Keynote | On Mac, select **Kamon Crests** for your text box. Paste the character from the demo or choose **Use All** under **Ligatures** in the font's advanced options to type IDs. [Keynote guide](https://support.apple.com/guide/keynote/adjust-character-spacing-tand7ac3366f/mac)<br>Mac 版では、テキストボックスのフォントを **Kamon Crests** にします。デモから家紋の文字を貼り付けるか、フォントの詳細設定で「合字」を「すべてを使用」にして ID を入力します。 |
| Figma | Choose the locally installed font in the desktop app, or use Figma's font installer for the browser app. You can paste a character or enable standard ligatures in the text style. [Figma OpenType guide](https://help.figma.com/hc/en-us/articles/4913951097367-Use-OpenType-features)<br>デスクトップアプリではインストール済みのフォントを選びます。ブラウザー版では Figma のフォントインストーラーを使います。家紋の文字を貼り付けるか、テキストスタイルで標準合字を有効にします。 |
| Canva | If your account supports Brand Kit font uploads, upload the OTF to Brand Kit, choose it for the text box and paste the character from the demo. [Canva font guide](https://www.canva.com/help/upload-fonts/)<br>ブランドキットにフォントをアップロードできるアカウントでは、OTF をアップロードして、テキストボックスでフォントを選びます。デモから家紋の文字を貼り付けてください。 |

Typing uses the standard OpenType `liga` feature. Use the exact lowercase ID, including hyphens, as one run of text. The full font has blank letter, digit and hyphen glyphs that let the shaper match the ID. For ordinary text, choose your text font again. Pasting a crest character works independently of the app's ligature setting.

ID の入力には OpenType の標準合字 `liga` を使います。小文字で、ハイフンも含めて、ID を途中で区切らずにそのまま入力してください。文字を組み合わせる処理が ID を読み取れるように、全家紋入りのフォントには、何も表示されない英字・数字・ハイフンの字形が入っています。通常の文章を入力するときは、元の本文用フォントに戻します。家紋の文字を貼り付ける方法は、アプリの合字の設定に関係なく使えます。

## Use on the web / ウェブで使う

On the web, load the CSS and apply `Kamon Crests` only to crest characters.

ウェブでは、CSS を読み込んで家紋の文字だけに `Kamon Crests` を指定します。

```sh
npm install @johnmorrisdotca/kamon-font
```

```js
import "@johnmorrisdotca/kamon-font";
// import "@johnmorrisdotca/kamon-font/index.css";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const { character, codepoint } = codepoints["mitsuba-aoi"];
// character: U+E000; codepoint: 57344
```

```html
<span class="crest" role="img" aria-label="Three hollyhock leaves">&#xE000;</span>
```

```css
.crest {
  font-family: "Kamon Crests";
}
```

The CSS uses `unicode-range` to load only the crest families present on the page. The `/codepoints` export has `CrestId` and `CrestCodepoint` types and the `codepoints` object. The same data is in `/characters.json`. For a JSON map of IDs to numbers, use `/codepoints.json`. Assignments start at U+E000 in Unicode's Private Use Area and stay reserved even if a crest leaves the catalogue.

CSS は `unicode-range` を使って、ページにある家紋の種類に対応するフォントだけを読み込みます。`/codepoints` からは、`CrestId` と `CrestCodepoint` の型、および `codepoints` オブジェクトを取り出せます。同じデータは `/characters.json` にもあります。ID と数値の対応を JSON で取得するには、`/codepoints.json` を使います。コードポイントは Unicode の私用領域の U+E000 から割り当て、家紋が一覧から外れても、その家紋のために確保しておきます。

### Search by motif / 題材で探す

Search the demo for “bird”, “鳥” or “geometric shape” to find crests by motif. The tags and the search come from [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests), which uses the same crest IDs as this font. Install the version the font is built from, 1.25.0, to search from your own code:

デモでは「bird」「鳥」「geometric shape」などの語で、家紋を題材から探せます。タグと検索機能は [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) のもので、家紋の ID はこのフォントと共通です。自分のコードで検索するには、フォントの元になっている 1.25.0 をインストールします。

```ts
import { findCrests } from "@johnmorrisdotca/kamon-crests/search";
import { type CrestId, codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const birds = findCrests({ tag: "bird" }).map(({ id }) => codepoints[id as CrestId].character);
```

`TAGS` in `@johnmorrisdotca/kamon-crests/manifest` lists the tag names, and `facets().tags` from the search entry counts the crests under each tag.

タグの名前は `@johnmorrisdotca/kamon-crests/manifest` の `TAGS` にあります。タグごとの家紋の数は、検索機能の `facets().tags` で確認できます。

### Web ligatures / ウェブでの合字

Load the full WOFF2 when you want typed IDs. Keep the ID in an uninterrupted text run and enable standard ligatures.

ID を入力して家紋を表示する場合は、全家紋入りの WOFF2 を読み込みます。ID を途中で区切らず一続きの文字列にして、標準合字を有効にします。

```js
import "@johnmorrisdotca/kamon-font/ligatures.css";
```

```html
<span class="crest-name" role="img" aria-label="Three hollyhock leaves">mitsuba-aoi</span>
```

```css
.crest-name {
  font-family: "Kamon Crests Names";
  font-variant-ligatures: common-ligatures;
}
```

### Accessibility / アクセシビリティ

Screen readers may skip the private-use character or pronounce it as an unfamiliar character. Wrap a meaningful crest in `role="img"` with its name in `aria-label`. Use `aria-hidden="true"` for a purely decorative copy beside the same visible name.

スクリーンリーダーは、私用領域の文字を読み飛ばしたり、なじみのない文字として読み上げたりすることがあります。家紋そのものに意味があるときは、`role="img"` を指定した要素で囲み、`aria-label` に家紋の名前を入れてください。同じ名前がすぐ横に書いてあり、家紋が飾りとして添えられているだけなら、`aria-hidden="true"` を使います。

## The font / フォントの仕様

The 1,000-unit em keeps outline coordinates on a grid of one-thousandth of the text size. Each crest advances one em and keeps a 50-unit margin around the original square drawing. An ascender of 800 and a descender of −200 keep the drawing centered in the line box. The build expands strokes, combines overlaps, and converts SVG fills to closed nonzero outlines. The source for every shape is the pinned, published Kamon Crests package.

1 em を1,000単位に分け、輪郭の座標を文字サイズの1,000分の1刻みで記録します。どの家紋も送り幅は1 em で、元の正方形の図柄の周りに50単位の余白があります。アセンダーを800、ディセンダーを−200に設定し、行ボックスの中央に図柄が来るようにしています。ビルドでは、線を太さのある輪郭に変え、重なりをまとめ、SVG の塗りを非ゼロ巻き数規則で扱える閉じた輪郭に変換します。すべての図柄は、バージョンを固定した公開済みの Kamon Crests パッケージから取得しています。

| File / ファイル | Approximate size / およそのサイズ |
| --- | ---: |
| Desktop OTF / パソコン用 OTF | 1.97 MB |
| Full WOFF2 / 全家紋入り WOFF2 | 1.05 MB |
| Largest family WOFF2 / 最大の分割 WOFF2 | 61 KB |
| Mean of 167 family WOFF2 files / 分割 WOFF2 167本の平均 | 7.7 KB |

The build prints exact byte counts.

ビルド時に正確なバイト数を表示します。

## Development / 開発

Use Node 24 or later and pnpm 10.34.10. `pnpm check` runs Biome, strict TypeScript, the build, Vitest with a coverage floor, and the packed-package check. Playwright checks the demo with axe and pixel comparisons with the source SVGs. Screenshot comparisons use the Linux browser image pinned in CI.

Node 24 以降と pnpm 10.34.10 を使います。`pnpm check` は、Biome によるコードの確認、TypeScript の厳格な型チェック、ビルド、カバレッジの下限を設けた Vitest のテスト、配布用パッケージの検証を実行します。デモは Playwright でテストします。axe でアクセシビリティを検査し、元の SVG とピクセル単位で比較します。スクリーンショットの比較には、CI でバージョンを固定した Linux のブラウザーイメージを使います。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm dev          # http://127.0.0.1:9002
pnpm test:demo    # Playwright on 9003
```

When updating the pinned crest package, run `pnpm assign:codepoints` and commit the new assignments. `skipped.json` records the reason for any crest that cannot be converted. The 1.25.0 build has zero skips.

バージョンを固定した家紋パッケージを更新したら、`pnpm assign:codepoints` を実行し、新しい割り当てをコミットします。`skipped.json` には、変換できない家紋ごとにその理由が記録されます。1.25.0 のビルドでは、変換できなかった家紋はありません。

## The name / 名前について

Kamon (家紋, かもん) means a Japanese family crest.

家紋（かもん）は、日本で家を表すしるしです。

## The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Kamon Font is one of forty-five packages, each made for the same site, each at
[github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). The code of every one is MIT.

Kamon Font は、同じサイトのために作られた 45 個のパッケージの一つです。どのパッケージも上の2か所のいずれかにあり、コードはすべて MIT ライセンスです。

**Games — board / ボードゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノと Mexican Train。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games, one engine.
  アブストラクトなボードゲームを一つのエンジンで。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): world conquest on a real map.
  実際の地図で世界を征服。

**Games — cards & tiles / カードと牌のゲーム**

- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): collectible card frames.
  コレクション用のカード枠。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a colour-card shedding game.
  色つきのカードを出し切るゲーム。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a crossword tile race.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaires.
  トランプとソリティア。

**Games — puzzles / パズルゲーム**

- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  数独などの数字パズル。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a turning cube, 2×2 to 7×7.
  回して遊ぶキューブ（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on many grids.
  さまざまな形のマスで作る迷路。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a line-joining logic puzzle.
  線をつなぐ論理パズル。

**Games — dice & random / ダイスと乱数**

- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Language / ことばと文字**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部分から探す。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): small Japanese text tools.
  日本語の文章に使える小さなツール。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rockets as drawings and 3D.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。

**Geography & data / 地理とデータ**

- [address-plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): addresses in seven countries.
  7か国の住所。
- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computers, phones and consoles, drawn.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and months as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  国とその地域。

**Sports / スポーツ**

- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いたスポーツ会場。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  スポーツのジャージーとユニフォーム一式を SVG で。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Emblems & heraldry / 紋章と図案**

- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。


**This package is Kamon Font.** The demos of all forty-five share one header and footer, so each links the rest.

**このパッケージは Kamon Font です。** 45 個のデモはすべて同じヘッダーとフッターを使い、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Licence / ライセンス

MIT. The drawings come from Kamon Crests, which credits the 1892 crest book in the National Diet Library and its other sources. See [NOTICE.md](NOTICE.md).

MIT ライセンスです。図柄は Kamon Crests のもので、Kamon Crests では国立国会図書館にある1892年の紋帳などを出典として挙げています。[NOTICE.md](NOTICE.md) をご覧ください。
