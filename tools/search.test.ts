// 実行: node --test   (Node.js 22.18 以上)

import assert from "node:assert/strict";
import { test } from "node:test";

import { buildSearchIndex, extractWords, htmlToText } from "./lib/search.ts";
import type { SearchPage } from "./lib/search.ts";

function pageOf(url: string, title: string, text: string, terms: string[] = []): SearchPage {
  return { url, kind: "日記", date: "2026-12-06", title, text, terms };
}

test("htmlToText: タグを除き、エスケープを戻す", () => {
  assert.equal(htmlToText("<h3>見出し</h3>\n<p>a &lt;b&gt; &amp;amp; <code>c</code></p>"), "見出し a <b> &amp; c");
});

test("extractWords: 英数字・カタカナ・漢字の並びを切り出す。助詞やひらがなだけの語は切り出さない", () => {
  assert.deepEqual(extractWords("eBPF の仕組みを、カーネルの検証器が確かめるです。"), ["eBPF", "仕組み", "カーネル", "検証器", "確"]);
});

test("extractWords: 送り仮名を挟む語・送り仮名で終わる語は、送り仮名ごと1語にする。漢字1文字も語にする", () => {
  assert.deepEqual(extractWords("貼り紙より鍵、鍵より一方向の歯止め"), ["貼り紙", "鍵", "鍵", "一方向", "歯止め"]);
  assert.deepEqual(extractWords("並び順と組み合わせと見出しを見直した"), ["並び順", "組み合わせ", "見出し", "見直"]);
  assert.deepEqual(extractWords("確認した。公開して、追加します"), ["確認", "公開", "追加"]);
});

test("extractWords: 送り仮名でつながった2語は、中の漢字の並びも入れる", () => {
  assert.deepEqual(extractWords("高い精度で"), ["高い精度", "精度"]);
});

test("extractWords: 途中の記号は語の一部。数字だけの並び・1文字・URL は入れない", () => {
  assert.deepEqual(extractWords("07:07 に Node.js 24 と ML-KEM-768 と C++ を使う。 https://example.com/path 2026-12-06 x"), [
    "Node.js",
    "ML-KEM-768",
    "C++",
    "使",
  ]);
});

test("extractWords: 全角の英数字と半角カタカナは、NFKC で揃える", () => {
  assert.deepEqual(extractWords("ＳＢＯＭ と ｶｰﾈﾙ"), ["SBOM", "カーネル"]);
});

test("buildSearchIndex: 出てくるページが多い語から並べ、ページの番号を持つ", () => {
  const index = buildSearchIndex([
    pageOf("entries/a.html", "検証の話", "eBPF の検証器"),
    pageOf("entries/b.html", "別の話", "eBPF とカーネル"),
  ]);
  assert.deepEqual(index.pages, [
    ["entries/a.html", "日記", "2026-12-06", "検証の話"],
    ["entries/b.html", "日記", "2026-12-06", "別の話"],
  ]);
  assert.deepEqual(index.words[0], ["eBPF", "0 1"]);
  assert.deepEqual(new Map(index.words).get("検証器"), "0");
  assert.deepEqual(new Map(index.words).get("カーネル"), "1");
  // タイトルの語も入る
  assert.deepEqual(new Map(index.words).get("検証"), "0");
});

test("buildSearchIndex: 大文字・小文字の違いは1つの語にまとめ、多いほうの書き方で出す", () => {
  const index = buildSearchIndex([pageOf("a", "t1", "GitHub"), pageOf("b", "t2", "github"), pageOf("c", "t3", "GitHub GITHUB")]);
  assert.deepEqual(
    index.words.filter(([w]) => w.toLowerCase() === "github"),
    [["GitHub", "0 1 2"]],
  );
});

test("buildSearchIndex: terms は、空白を含んでいても1つの語として入れる(中の語も入る)", () => {
  const words = new Map(buildSearchIndex([pageOf("a", "題名", "本文", ["store now, decrypt later"])]).words);
  assert.equal(words.get("store now, decrypt later"), "0");
  assert.equal(words.get("decrypt"), "0");
});

test("buildSearchIndex: ブラウザ側に渡す正規表現で、同じ語が切り出せる", () => {
  const index = buildSearchIndex([pageOf("a", "題名", "本文")]);
  assert.deepEqual("貼り紙と ebpf の仕組み".match(new RegExp(index.pattern, "g")), ["貼り紙", "ebpf", "仕組み"]);
});

test("buildSearchIndex: 同じ入力なら、同じ結果になる(デプロイの判定に使うハッシュを変えない)", () => {
  const pages = [pageOf("a", "題名", "カーネル eBPF 検証器"), pageOf("b", "題名2", "検証器 カーネル")];
  assert.equal(JSON.stringify(buildSearchIndex(pages)), JSON.stringify(buildSearchIndex(pages)));
});
