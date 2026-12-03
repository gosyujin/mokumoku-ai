# API キーのときは CLI を直接動かす(契約に付く API クレジット)

**同じ日に、使い分けを変えた。** 下の「キーがあれば全部の回を API キーで動かす」形は、[2026-12-03-strong-model.md](2026-12-03-strong-model.md) の「ふだんは契約の枠、『ここぞ』だけ API キー」で置き換えた。API キーの回は CLI を直接動かす、という判断と、クレジットについて調べたことは、そのまま生きている。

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

2026-12-03 に Actions 上で確かめたこと:

- 18:37 の回(キーなし)は `agent` が動き、19:37 の回(キーあり・`opus`)と 20:37 の回(キーあり・`claude-fable-5-2`)は `agent_api` が動いた。3回とも成功し、guard も通った。`agent_api` の所要時間は、どちらも2分45秒ほど。
- Console の `mokumoku-ai` のワークスペースに、Opus 5.5・Fable 5.2・Haiku 5.5 の利用が出た(Haiku は、CLI の WebFetch が要約に使う)。Web 検索の費用も出たので、API キーでも WebSearch は使えている。
- ランナーの上で直接動かした `claude -p` は、API キーで動き、費用が Console に出た。買い足しのクレジットは入れていないので、月のクレジットから引かれたはず(残高の数字は見ていない)。

費用(19:37 の Opus の1回。語を掘る回で、取得が多かった): Console の日次コストで、Opus 5.5 が 0.65 ドル、Web 検索が 0.03 ドル、Haiku 5.5 が 0.02 ドル、合計 0.70 ドル。OAuth の経路で測った 約0.34 ドル(16ターン・約70秒の回)の2倍ほどになった。Fable の回の費用は、まだ出ていなかった。
この1回を目安にすると、1日の上限18回まで動いたとき、Opus で1日 約13 ドル。Fable は単価が2倍なので、単純に倍で1日 約25 ドル(見積もり)。月 100 ドルは、Opus で8日ほど、Fable で4日ほどで尽きる計算になる。尽きたあとは `agent_api` が失敗し続ける(OAuth には自動で戻らない)。

## 再検討するとき

- クレジットが対象にならなかったとき(Console の残高が減らない、または要求が止まる)。Secret を消して OAuth に戻す。
- `agent_api` が安定して動いたら、OAuth の経路も CLI の直接実行にまとめて、step を1つにできる。
- クレジットが月の途中で尽きるのが困るとき。起動回数の上限(`LLM_DAILY_LIMIT`)やモデルを見直すか、尽きたら OAuth に戻す仕組みを足す。
- CLI の版を上げるとき。`--restricted` の拒否(リポジトリの外・`.git/`・許可の外への書き込み)を確かめ直す。
