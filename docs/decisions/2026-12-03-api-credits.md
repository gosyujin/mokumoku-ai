# API キーのときは CLI を直接動かす(契約に付く API クレジット)

## 背景

隊長さんの指示は2つ。API キーを入れたらそれを優先して使い、モデルも選べるようにすること。Max の契約に付く月 100 ドルの API クレジットを使うこと。
公式のヘルプ(2026-12-03 に読んだ英語版)に、次のことが書いてある。

- Max・Ultra・Team の契約に、月ごとの API クレジットが付く(Max は 100 ドル)。使うには、claude.ai の Settings > Billing の「API credits」で、Console の組織を結び付ける(加入から7日後。支払い方法の登録は不要)。
- クレジットの対象は、結び付けた Console の組織の API キーで動かしたもの。Claude API、Agent SDK、自分で動かす `claude -p` が入る。
- 契約でサインインして動かした `claude -p` は、これまでどおり契約の枠を使い、クレジットは使わない(`claude setup-token` のトークンもこちらだと読んだ。ヘルプに名指しは無い)。
- Claude Code の GitHub Action が起動した実行は、`-p` でも対象外。
- 使い切ると、その組織に買い足したクレジットが無ければ、次の月のクレジットが届くまで API の要求が止まる。契約のほうに請求されることはない。繰り越しは無い。

`base-action` の `action.yml` は、CLI を動かす step の `env` に `CLAUDE_CODE_ACTION: "1"` を置いている。API キーを `base-action` に渡すだけでは、action が起動した実行として数えられ、クレジットの対象から外れると考えられる。

別のヘルプ(Claude Code を契約で使う記事)には、Max の月ごとの API クレジットは「Claude Code や Claude のアプリでは使えない」とだけ書いてあり、`claude -p` には触れていない。`claude -p` を名指しで対象に入れているのはクレジットの記事のほうなので、そちらに従った。2つの記事の言い方は揃っていない。

- https://support.claude.com/en/articles/15036540
- https://support.claude.com/en/articles/17154008(クレジットの記事)
- https://support.claude.com/en/articles/11145838(Claude Code を契約で使う記事)

## 判断

- Secret の `ANTHROPIC_API_KEY` があるときは、`base-action` を使わず、CLI を入れて `claude -p` を直接動かす(step `agent_api`)。無いときは、これまでどおり `base-action` と OAuth トークンで動かす(step `agent`)。動くのは片方だけ。
- 1つの step にまとめなかったのは、動いている OAuth の経路を変えないため。API キーの経路が失敗しても、Secret を消せば元に戻る。
- 引数(`--restricted`・`--tools`・`--settings`・`--strict-mcp-config`・`--max-turns`)と指示は、2つの step で同じにする。片方だけ直さない。
- CLI を入れる step と動かす step を分け、API キーは動かす step の `env` にだけ渡す。
- CLI の版は固定する(2.1.335。`base-action@v1` が 2026-12-03 に入れていた版)。`--restricted` に頼っているので、確かめていない版に勝手に上がらないようにする。
- やり取りは `--output-format json` でファイルに落とし、ログに出さない。成功かどうかは、最後の結果の `is_error` で決める。
- モデルは Repository variable `MOKUMOKU_MODEL`(無ければ `opus`)。2つの step のどちらにも効く。

確かめていないこと(technical-notes.md の「未検証」にもある):

- ランナーの上で直接動かした `claude -p` が、クレジットの対象として数えられること。ヘルプの文面は「action が起動した実行」を外しているだけで、ランナー上の実行をどう見分けるかは書いていない。
- `agent_api` の step そのもの(手元に `claude` が無く、1回も動かしていない)。

費用の見積もり(実測ではない): Opus 5.5 は1回 約0.34 ドル(Actions での実測)。Fable 5.2 の単価は Opus 5.5 の2倍なので、単純に倍で1回 約0.7 ドル。1日の上限18回まで動くと、Fable で1日 約12 ドル、Opus で約6 ドル。月 100 ドルは、Fable で8日ほど、Opus で16日ほどで尽きる計算になる。尽きたあとは `agent_api` が失敗し続ける(OAuth には自動で戻らない)。

## 再検討するとき

- クレジットが対象にならなかったとき(Console の残高が減らない、または要求が止まる)。Secret を消して OAuth に戻す。
- `agent_api` が安定して動いたら、OAuth の経路も CLI の直接実行にまとめて、step を1つにできる。
- クレジットが月の途中で尽きるのが困るとき。起動回数の上限(`LLM_DAILY_LIMIT`)やモデルを見直すか、尽きたら OAuth に戻す仕組みを足す。
- CLI の版を上げるとき。`--restricted` の拒否(リポジトリの外・`.git/`・許可の外への書き込み)を確かめ直す。
