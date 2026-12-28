<p align="center"><a href="https://johnmorrisdotca.github.io/kamon-font/"><img src="docs/images/thumbnail.png" alt="Five Japanese family crests from Kamon Font in a row on cream paper." width="1200"></a></p>

<h1 align="center">Kamon Font <sub>家紋フォント（かもんフォント）</sub></h1>

<p align="center"><strong>Japanese family crests as a font for your computer and your website.</strong></p>

<p align="center" lang="ja"><strong>日本の家紋を、パソコンやウェブサイトで使えるフォントにしました。</strong></p>

<p align="center">
  <a href="https://github.com/johnmorrisdotca/kamon-font/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/johnmorrisdotca/kamon-font/actions/workflows/ci.yml/badge.svg"></a>
  <a href="./LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-2f5d4a"></a>
  <img alt="TypeScript types" src="https://img.shields.io/badge/types-TypeScript-3178c6">
  <img alt="OTF and WOFF2" src="https://img.shields.io/badge/font-OTF%20%7C%20WOFF2-8a6a12">
</p>

<p align="center"><a href="https://johnmorrisdotca.github.io/kamon-font/"><strong>Open the demo →</strong></a> · <a href="https://johnmorrisdotca.github.io/kamon-font/builder.html">Builder</a> · <a href="https://johnmorrisdotca.github.io/kamon-font/embed.html">Embed page</a> · <a href="https://johnmorrisdotca.github.io/kamon-font/docs/">Docs</a></p>

<p align="center" lang="ja"><a href="https://johnmorrisdotca.github.io/kamon-font/?lang=ja"><strong>デモを開く →</strong></a> · <a href="https://johnmorrisdotca.github.io/kamon-font/builder.html?lang=ja">並べるツール</a> · <a href="https://johnmorrisdotca.github.io/kamon-font/embed.html?lang=ja">埋め込みページ</a> · <a href="https://johnmorrisdotca.github.io/kamon-font/docs/ja/">ドキュメント</a></p>

<p align="center"><img src="docs/images/demo-desk.png" alt="The demo on a desk: one crest shown large with its size and colour choices, above the crest catalogue." width="640"> <img src="docs/images/demo-phone.png" alt="The demo on a phone, in Japanese." width="190"></p>

## About / このフォントについて

A kamon is the mark of a Japanese house, worn on formal clothes and carved on gravestones. Kamon Font puts the crests of [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) into one OpenType font, with a small web font for each crest family. Each crest is a character, and you can also type its name.

家紋は日本の家を表すしるしで、礼服に付けたり、墓石に彫ったりします。Kamon Font は、[Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) の家紋を一つの OpenType フォントにまとめたもので、家紋の種類ごとの小さなウェブフォントもあります。家紋は一つずつ文字になっていて、名前を入力して表示することもできます。

All glyph outlines are conversions of drawings © John Morris, used under the MIT licence. The drawings include traditional geometric constructions and drawings that use two public-domain crest books, of 1892 and 1891, in the National Diet Library. See [NOTICE.md](NOTICE.md).

家紋の輪郭はすべて、John Morris が著作権を持つ図柄を、MIT ライセンスのもとで変換したものです。図柄には、伝統的な割付から作図したものと、国立国会図書館にある明治25年と明治24年の紋帳（どちらも著作権の保護期間が満了）をもとにしたものがあります。[NOTICE.md](NOTICE.md) をご覧ください。

## What comes with it / 用意しているもの

| What / もの | |
| --- | --- |
| [Demo / デモ](https://johnmorrisdotca.github.io/kamon-font/) | Search the crests, try one large, copy it and save it.<br>家紋を探して、大きく表示し、コピーや保存をします。 |
| [Builder / 並べるツール](https://johnmorrisdotca.github.io/kamon-font/builder.html) | A row of crests with your words, saved as SVG, PNG or PDF.<br>家紋を並べて言葉を添え、SVG、PNG、PDF で保存します。 |
| Desktop font / パソコン用フォント | `KamonCrests.otf`<br>OpenType のフォントファイルです。 |
| Web fonts / ウェブ用フォント | One WOFF2 for each crest family, a full WOFF2 and their CSS.<br>種類ごとの WOFF2、全家紋入りの WOFF2 と、CSS です。 |
| [Embed page / 埋め込みページ](https://johnmorrisdotca.github.io/kamon-font/embed.html) | Your choice inside an iframe.<br>選んだ家紋を iframe の中に表示します。 |
| [Docs / ドキュメント](https://johnmorrisdotca.github.io/kamon-font/docs/) | Guides in English and Japanese.<br>英語と日本語のガイドです。 |
| Codepoints / コードポイント | A table of every crest’s character, with TypeScript types.<br>家紋ごとの文字の表と、TypeScript の型です。 |

## Try it now / すぐに試す

Open the [demo](https://johnmorrisdotca.github.io/kamon-font/), choose a crest and copy it. Or download the OTF there and install it.

[デモ](https://johnmorrisdotca.github.io/kamon-font/?lang=ja)を開き、家紋を選んでコピーします。OTF をダウンロードしてインストールすることもできます。

This page takes the font from the jsDelivr CDN and needs no build step.

次の HTML は、フォントを jsDelivr の CDN から読み込みます。ビルドは要りません。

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

## Install / インストール

Install it from npm:

次のコマンドでインストールします。

```sh
npm install @johnmorrisdotca/kamon-font
```

```js
import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

const crest = document.createElement("span");
crest.textContent = codepoints["mitsuba-aoi"].character;
crest.setAttribute("role", "img");
crest.setAttribute("aria-label", "Three hollyhock leaves");
crest.style.font = '8rem "Kamon Crests", sans-serif';
document.getElementById("app").append(crest);
```

In a desktop app, install `KamonCrests.otf` and choose **Kamon Crests** in the font menu. The [install guide](docs/guides/install-on-a-computer.md) has each system and app.

パソコンのアプリでは、`KamonCrests.otf` をインストールして、フォント一覧で **Kamon Crests** を選びます。システムとアプリごとの方法は、[インストールのガイド](docs/guides/ja/install-on-a-computer.md)にあります。

## Guides / ガイド

| Guide / ガイド | What it covers / 内容 |
| --- | --- |
| [Getting started / はじめに](docs/guides/getting-started.md) · [日本語](docs/guides/ja/getting-started.md) | Put a crest on a page or type one.<br>ページに家紋を表示するか、アプリで入力します。 |
| [Install on a computer / パソコンにインストール](docs/guides/install-on-a-computer.md) · [日本語](docs/guides/ja/install-on-a-computer.md) | The OTF on macOS, Windows, Linux and in apps.<br>macOS、Windows、Linux と各アプリで OTF を使います。 |
| [Use on the web / ウェブで使う](docs/guides/use-on-the-web.md) · [日本語](docs/guides/ja/use-on-the-web.md) | CSS, modules, codepoints and TypeScript.<br>CSS、モジュール、コードポイント、TypeScript。 |
| [Search by motif / 図柄で探す](docs/guides/search-by-motif.md) · [日本語](docs/guides/ja/search-by-motif.md) | Find crests by what they show.<br>描かれているものから家紋を探します。 |
| [Ligatures / 合字](docs/guides/ligatures.md) · [日本語](docs/guides/ja/ligatures.md) | Type a crest’s name to draw it.<br>家紋の名前を入力して表示します。 |
| [Accessibility / アクセシビリティ](docs/guides/accessibility.md) · [日本語](docs/guides/ja/accessibility.md) | Names for screen readers.<br>スクリーンリーダー向けの名前の付け方。 |
| [Frameworks / フレームワーク](docs/guides/frameworks.md) · [日本語](docs/guides/ja/frameworks.md) | React, Vue, Svelte and Angular.<br>React、Vue、Svelte、Angular。 |
| [Bundlers / バンドラー](docs/guides/bundlers.md) · [日本語](docs/guides/ja/bundlers.md) | Vite and webpack.<br>Vite と webpack。 |
| [Embed in an iframe / iframe に埋め込む](docs/guides/embed-in-an-iframe.md) · [日本語](docs/guides/ja/embed-in-an-iframe.md) | The embed page and its settings.<br>埋め込みページと設定。 |
| [How it is made / 作り方](docs/guides/how-it-is-made.md) · [日本語](docs/guides/ja/how-it-is-made.md) | Where the crests come from and how the font is built.<br>家紋の出典とフォントの作り方。 |
| [Licence / ライセンス](docs/guides/licence.md) · [日本語](docs/guides/ja/licence.md) | What you may do with it.<br>使ってよい範囲。 |
| [Limits / 制限](docs/guides/limits.md) · [日本語](docs/guides/ja/limits.md) | What it does not do, and fixes.<br>できないことと、困ったときの確認。 |
| [Upgrading / アップグレード](docs/guides/upgrading.md) · [日本語](docs/guides/ja/upgrading.md) | What stays the same.<br>版を上げても変わらないこと。 |

## Who it is for / こんな方に

- **Designers and print shops:** crests you can type, scale and colour in a desktop app, or save as SVG outlines.
  <br>**デザイナーや印刷に関わる方へ**。パソコンのアプリで家紋を入力し、大きさや色を変えられます。SVG の輪郭としても保存できます。
- **Web developers:** a stylesheet and a character, loading only the crest families on the page.
  <br>**ウェブ開発者へ**。スタイルシートと文字だけで使えます。読み込むのは、ページにある種類のフォントだけです。
- **Families, teachers and students:** find your crest or learn what it shows, in English or Japanese.
  <br>**ご家族、先生、生徒の方へ**。自分の家の紋を探したり、何が描かれているかを英語や日本語で調べたりできます。

<a name="the-name"></a>

## The name / 名前について

Kamon (家紋, かもん) means a Japanese family crest.

家紋（かもん）は、日本で家を表すしるしです。

## Licence / ライセンス

MIT. The drawings come from Kamon Crests, which credits the 1892 and 1891 crest books in the National Diet Library and its other sources. See [NOTICE.md](NOTICE.md) and [how to cite](CITATION.cff).

MIT ライセンスです。図柄は Kamon Crests のもので、Kamon Crests では国立国会図書館にある明治25年と明治24年の紋帳などを出典として挙げています。[NOTICE.md](NOTICE.md) と[引用のしかた](CITATION.cff)をご覧ください。

## The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Kamon Font is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Kamon Font は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font.
  日本の家紋を収録したフォント。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Kamon Font.** All the demos share one header and footer and link to each other.

**このパッケージは Kamon Font です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->
