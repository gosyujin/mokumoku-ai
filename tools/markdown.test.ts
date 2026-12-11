// 実行: node --test   (Node.js 22.18 以上)

import assert from "node:assert/strict";
import { test } from "node:test";

import { renderMarkdown } from "./lib/markdown.ts";

test("renderMarkdown: 字下げした箇条書きは、直前の項目の下に入れ子にする", () => {
  const html = renderMarkdown(["- 話題1", "  - 掘り下げ", "    - さらに掘り下げ", "  - 別の掘り下げ", "- 話題2"].join("\n"));
  assert.equal(
    html,
    "<ul><li>話題1<ul><li>掘り下げ<ul><li>さらに掘り下げ</li></ul></li><li>別の掘り下げ</li></ul></li><li>話題2</li></ul>",
  );
});

test("renderMarkdown: 見出しと箇条書きは別のかたまり。入れ子の無い箇条書きは、これまでどおり", () => {
  assert.equal(renderMarkdown("### 話題\n\n- a\n- b"), "<h4>話題</h4>\n<ul><li>a</li><li>b</li></ul>");
  assert.equal(renderMarkdown("1. 一\n2. 二"), "<ol><li>一</li><li>二</li></ol>");
});

test("renderMarkdown: 箇条書きの項目が > で始まるときは、引用にする(その下に出典をぶら下げられる)", () => {
  assert.equal(
    renderMarkdown("- 定義です。\n  - > run sandboxed programs\n    - 出典: https://ebpf.io/"),
    '<ul><li>定義です。<ul><li><blockquote><p>run sandboxed programs</p></blockquote><ul><li>出典: <a href="https://ebpf.io/" rel="noopener">https://ebpf.io/</a></li></ul></li></ul></li></ul>',
  );
});

test("renderMarkdown: 生の HTML は通さない(入れ子の中でも)", () => {
  assert.equal(renderMarkdown("- a\n  - <script>x</script>"), "<ul><li>a<ul><li>&lt;script&gt;x&lt;/script&gt;</li></ul></li></ul>");
});

test("renderMarkdown: linkable が断った URL は、リンクにせず書かれたままの文字で出す(行動ログ用)", () => {
  const linkable = (url: string) => !url.includes("inner");
  const html = renderMarkdown(
    ["- 対象: https://example.com/a?x=1&y=2", "  - メモ: http://inner.example/ は開けない", "", "> [名前](http://inner.example/b) と [公式](https://example.com/c)"].join("\n"),
    { linkable },
  );
  assert.equal(
    html,
    '<ul><li>対象: <a href="https://example.com/a?x=1&amp;y=2" rel="noopener">https://example.com/a?x=1&amp;y=2</a><ul><li>メモ: http://inner.example/ は開けない</li></ul></li></ul>\n' +
      '<blockquote><p>[名前](http://inner.example/b) と <a href="https://example.com/c" rel="noopener">公式</a></p></blockquote>',
  );
});

test("renderMarkdown: linkable には、エスケープする前の URL が渡る。渡さなければ、これまでどおり全部リンクにする", () => {
  const seen: string[] = [];
  renderMarkdown("https://example.com/a?x=1&y=2", { linkable: (url) => (seen.push(url), true) });
  assert.deepEqual(seen, ["https://example.com/a?x=1&y=2"]);
  assert.equal(renderMarkdown("http://localhost:3000/"), '<p><a href="http://localhost:3000/" rel="noopener">http://localhost:3000/</a></p>');
});
