#!/usr/bin/env bash
# 上位のモデルでエージェントを1回動かす(API キーの経路)。heartbeat.yml の agent_api と agent_strong から呼ぶ。
# 環境変数: PROMPT(指示)、MODEL(モデルの別名か正式な名前)、ANTHROPIC_API_KEY、RUNNER_TEMP、GITHUB_OUTPUT
#
# --restricted・--tools・--settings を外さない(docs/technical-notes.md)。
# 引数は、heartbeat.yml の agent(base-action の claude_args)と同じにしておく。
#
# 何も書かずに失敗したとき(クレジット切れなど)は、「使えなかった」として unused=true を出力し、成功で終わる。
# 呼んだ側が、ふだんのモデルに切り替えるか、行動ログに残す。書いたあとの失敗は、そのまま失敗にする。
set -euo pipefail

out="$RUNNER_TEMP/claude-execution-output.json"

# 作業ツリーの今の姿(変更・追加・削除の一覧と、変更の中身)
snapshot() { { git status --porcelain=v1; git diff HEAD; } | git hash-object --stdin; }
last_result='[.. | objects | select(.type? == "result")] | last'

before=$(snapshot)
ok=true

# やり取りはファイルに落とし、ログには出さない
"$HOME/.local/bin/claude" -p "$PROMPT" \
  --restricted \
  --tools "Read,Write,Edit,Glob,Grep,WebSearch,WebFetch" \
  --settings ops/agent/settings.json \
  --strict-mcp-config \
  --model "$MODEL" \
  --max-turns 40 \
  --output-format json > "$out" || ok=false

# 成功かどうかは、最後の結果の is_error で決める
if $ok; then jq -e "$last_result | .is_error == false" "$out" > /dev/null || ok=false; fi
if $ok; then exit 0; fi

if [ "$(snapshot)" = "$before" ]; then
  echo "上位のモデルが、何も書かずに失敗した。使えなかったものとして続ける。最後の結果:"
  jq -r "$last_result | {subtype, is_error, num_turns, result}" "$out" || echo "実行ログを読めなかった"
  echo "unused=true" >> "$GITHUB_OUTPUT"
  exit 0
fi
exit 1
