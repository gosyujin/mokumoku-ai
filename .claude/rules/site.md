---
paths:
  - "site/**"
  - "tools/build.ts"
  - "tools/lib/search.ts"
  - "tools/lib/offline.ts"
  - "tools/lib/toc.ts"
---
# サイトと検索

- サイトの見た目を変えたら、`_site/` をブラウザの PC 幅とスマホ幅で開いて確かめる。スマホ幅(375px)では、ヘッダー(サイト名・🔍・最終起床)を1行に収める。
- 語を切り出す正規表現は `tools/lib/search.ts` の `WORD` にだけ書く(`search.json` の `pattern` でブラウザに渡る)。`site/search.js` に書き写さない。
- `search.json` に本文を入れない。並び順に `localeCompare` を使わない(デプロイの判定に使うハッシュが、実行環境で変わる)。
- ヘッダーの検索フォームの `id` は、`tools/build.ts` の `page()` と `site/search.js` で揃える。
- 外から取った値(索引・`state/cursor.json`)は `textContent` と `href` にだけ入れる。`innerHTML` を使わない。
- 全ページに CSP がある(`tools/build.ts` の `CSP`)。通信先を足す、インラインの `<script>`・`style` 属性・`on…` 属性を足す、よその画像を読む、のどれかをするときは CSP も直し、ブラウザのコンソールに違反が出ないことを見る。
- `offline.html`(`tools/lib/offline.ts`・`site/offline/`)は、1ファイルだけで動かす。よそのファイルを読む記述・外へ出るリンク・通信を足さない。記事は HTML に全部書き、隠すのは CSS の `.js` の下だけ(スクリプトが動かない所でも読めるように)。DocTycoon への合図(`doctycoon`・`{ wakeLock }`)と `viewport-fit=cover` は、documents-tycoon のビューアと揃えてあるので、ここだけで変えない。
- 行動ログは lint を通らないので、build が `isLinkableUrl` を通る URL だけをリンクにし、`JOURNAL_MAX_LINES` 行までを載せる。`loadJournals` の `linkable` を外さない。
- 詳細: [docs/technical-notes.md](../../docs/technical-notes.md)、[docs/features.md](../../docs/features.md) の「検索」
