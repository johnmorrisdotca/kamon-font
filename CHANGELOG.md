# Changelog / 変更履歴

## [Unreleased]

## [0.1.1] - 2026-12-28

- The demo's catalogue has a crest size slider, a Full screen button and a view that compares any two crests, left and right. The type tester has a Full screen button too.
- The search also finds a crest by its code point or character and by other romaji spellings (mitudomoe as well as mitsudomoe), and offers the nearest words after a slip.
- The demo shows how to install the font on Mac, Windows and Linux, starting with your own system.

- デモの家紋一覧で、家紋の大きさを変えたり、好きな2点を左右に並べて比べたりできるようになりました。家紋一覧も入力欄も、全画面で見られます。
- 検索で、コードポイントや文字そのもの、別のローマ字つづり（mitsudomoe の代わりに mitudomoe など）でも家紋を探せるようになりました。打ち間違えると、近い言葉を候補に出します。
- デモに Mac、Windows、Linux へのインストール手順を加えました。お使いのシステムの手順が最初に表示されます。
- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1. / デモとドキュメントサイトのヘッダー、タブ、ボタン、フッターを、Kazoku UI 2.1 の新しいものにしました。

## [0.1.0] - 2026-12-25

- The first release: all 1,482 Japanese family crests in Kamon Crests 1.30.0, as a desktop OTF, a full WOFF2 (1.33 MB) and 174 small web font files, so that a page loads only the crests it shows.
- Crest IDs are standard OpenType ligatures. The npm package exports the stable Private Use Area mapping and CSS for web pages.
- The demo finds crests by name, reading or motif in English and Japanese, copies them, shows any crest large in any size and colour, and saves what you type or pick as PNG, SVG or PDF.
- A builder sets a row of crests with words and saves it as SVG, PNG or PDF, and an embed page works in an iframe.
- A documentation site has guides in English and Japanese, and tested examples for a script tag, ES modules, TypeScript, React, Vue, Svelte, Angular, Vite, webpack and an iframe.

- 最初のリリースです。Kamon Crests 1.30.0 の全1,482点を、パソコン用 OTF、全家紋入り WOFF2（1.33 MB）、ウェブ用に分けた小さなフォントファイル174個で収録しました。ウェブページでは、表示する家紋の分だけを読み込みます。
- 家紋の ID は OpenType の標準合字で入力できます。npm パッケージには、固定の私用領域コードポイント表とウェブ用 CSS が含まれます。
- デモでは、家紋を名前、読み、図柄から日本語と英語で探してコピーできます。好きな大きさと色で大きく表示でき、入力した家紋や選んだ家紋を PNG、SVG、PDF で保存できます。
- 家紋を並べて言葉を添え、SVG、PNG、PDF で保存できる「並べるツール」と、iframe 用の埋め込みページがあります。
- ドキュメントサイトには、英語と日本語のガイドと、script タグ、ES モジュール、TypeScript、React、Vue、Svelte、Angular、Vite、webpack、iframe のテスト済みの例があります。
