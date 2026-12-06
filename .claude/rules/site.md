---
paths:
  - "site/**"
  - "tools/build.ts"
  - "tools/lib/search.ts"
---
# サイトと検索

- サイトの見た目を変えたら、`_site/` をブラウザの PC 幅とスマホ幅で開いて確かめる。スマホ幅(375px)では、ヘッダー(サイト名・🔍・最終起床)を1行に収める。
- 語を切り出す正規表現は `tools/lib/search.ts` の `WORD` にだけ書く(`search.json` の `pattern` でブラウザに渡る)。`site/search.js` に書き写さない。
- `search.json` に本文を入れない。並び順に `localeCompare` を使わない(デプロイの判定に使うハッシュが、実行環境で変わる)。
- ヘッダーの検索フォームの `id` は、`tools/build.ts` の `page()` と `site/search.js` で揃える。
- 外から取った値(索引・`state/cursor.json`)は `textContent` と `href` にだけ入れる。`innerHTML` を使わない。
- 詳細: [docs/technical-notes.md](../../docs/technical-notes.md)、[docs/features.md](../../docs/features.md) の「検索」
