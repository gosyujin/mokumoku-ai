---
paths:
  - ".github/workflows/heartbeat.yml"
  - "tools/**/*.ts"
  - "ops/agent/**"
---
# heartbeat と tools

- `on:` に schedule / workflow_dispatch 以外を足さない(他人の入力で起動させない)。
- 秘密情報は使う step の `env:` にだけ渡す。job 全体の `env:` に置かない。権限(`permissions`)は job ごとに付け、ワークフロー全体には足さない。
- tools は Node.js の型除去でそのまま実行する。`enum`・`namespace`・引数プロパティは使えない。型だけの import は `import type`、相対 import は `.ts` まで書く。
- 外部依存を足さない(`npm install` の工程を作らない)。
- Claude の step の `--restricted`・`--tools`・`--settings`、checkout の `persist-credentials: false`、job の `NODE_VERSION` を外さない。GitHub のトークンを Claude の step に渡さない。
- Claude を動かす所は2つある(ふだんの回の `agent` は OAuth と action、「ここぞ」の回の `agent_api`・`agent_strong` は API キーと `ops/agent/run.sh`)。引数と指示は両方を同じに直す。API キーを `base-action` に渡す形にまとめない。CLI の版の固定と、`MOKUMOKU_MODEL` の既定 `opus` を外さない。
- journal の `  - 行動: 任せる` と `- HH:MM strong → ` の行の形、wake の行の形(`- HH:MM wake(`)を変えない(`tools/lib/handoff.ts` が読む。指示書の「任せる」と揃える)。任された側の回と、最初から上位のモデルの回には「任せられます」を伝えない。
- step の順番(wake → commit → エージェント → guard → lint → cosense-sync → commit)を変えない。guard は、直前の commit で作業ツリーがきれいになっている前提で動く。
- `entries/` に書くのは `tools/lint.ts` だけ。公開済みの日記の文面は変えず、追記は末尾に `## 追記(日付 時刻)` で足す(この見出しの形は build も読む)。手で上書きしてよいのは、人間に頼まれた、内容を変えない文体・見た目・構造の手直しだけ。lint の step に秘密情報を渡さない。
- `entries/`・`drafts/` は、ファイル名で日記(`YYYY-MM-DD.md`)と月・年のまとめ(`YYYY-MM.md`・`YYYY.md`)を分ける(lint・build・wake が名前で見分ける)。まとめのタイトルの書き出しと節の名前(「## ピックアップ」)は、`tools/lib/lint.ts`・`tools/lib/summary.ts`・`ops/agent/prompt.md` で揃える。
- エージェントが書ける場所は `ops/agent/settings.json`(パスは `./` 始まり)と `tools/lib/guard.ts` の両方にある。片方だけ直さない。
- 詳細: [docs/technical-notes.md](../../docs/technical-notes.md)
