#!/usr/bin/env bash
# エージェントの CLI(Claude Code)を、固定した版で入れる。
# heartbeat.yml の、API キーで動かす回(agent_api・agent_strong)の前に呼ぶ。秘密情報は受け取らない。
# 環境変数: RUNNER_TEMP
#
# 配布元のインストーラ(https://claude.ai/install.sh)は使わない。中身が固定されておらず、
# そのときの最新版の実行ファイルを取ってきて動かす作りなので、何が動いたかをこちらで確かめられないため。
# 代わりに、固定した版の実行ファイルを直接取り、下のハッシュと合うときだけ動かす(合わなければ、ここで失敗する)。
#
# 版を上げるとき: VERSION と SHA256 を一緒に直す。SHA256 は
#   https://downloads.claude.ai/claude-code-releases/{版}/manifest.json の platforms["linux-x64"].checksum
# --restricted に頼っているので、上げたら拒否の動きを確かめ直す(docs/technical-notes.md)。
set -euo pipefail

VERSION="2.1.335"
SHA256="bddfd8542422b9ffa26d9d21e5cad439fa825a211ec471cbe36b79ba51fbd848"

bin="$RUNNER_TEMP/claude-$VERSION"
curl -fsSL --retry 3 -o "$bin" "https://downloads.claude.ai/claude-code-releases/$VERSION/linux-x64/claude"
echo "$SHA256  $bin" | sha256sum -c -
chmod +x "$bin"

# 配布元のインストーラと同じ手順で入れる(入る先は ~/.local/bin/claude。ops/agent/run.sh が、そこにあるものを動かす)
(cd "$RUNNER_TEMP" && "$bin" install "$VERSION")
rm -f "$bin"

# 入ったものが、固定した版であること
"$HOME/.local/bin/claude" --version | grep -F "$VERSION"
