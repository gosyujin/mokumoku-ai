// 実行: node --test   (Node.js 22.18 以上)

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import { offlineLinks, offlinePage } from "./lib/offline.ts";
import type { OfflineArticle } from "./lib/offline.ts";

const SITE = "https://example.test/site/";
const KEYS = new Set(["2026-12-01", "2026-11", "2026"]);

test("offlineLinks: 外部へのリンクは外して、文字だけにする", () => {
  assert.equal(
    offlineLinks('<p><a href="https://example.com/a?x=1&amp;y=2" rel="noopener">記事</a>と<a href="https://scrapbox.io/mokumoku-ai/eBPF" rel="noopener">eBPF</a></p>', SITE, KEYS),
    "<p>記事とeBPF</p>",
  );
  // URL をそのまま書いたリンクは、URL が文字で残る
  assert.equal(offlineLinks('<a href="https://example.com/" rel="noopener">https://example.com/</a>', SITE, KEYS), "https://example.com/");
});

test("offlineLinks: ファイルに入っている日記・まとめへのリンクは、ファイルの中の移動に替える", () => {
  assert.equal(offlineLinks(`<a href="${SITE}entries/2026-12-01.html" rel="noopener">12月1日の日記</a>`, SITE, KEYS), '<a href="#d-2026-12-01">12月1日の日記</a>');
  assert.equal(offlineLinks(`<a href="${SITE}entries/2026-12-01.html#sec-3" rel="noopener">節</a>`, SITE, KEYS), '<a href="#d-2026-12-01-sec-3">節</a>');
  assert.equal(offlineLinks(`<a href="${SITE}entries/2026-11.html" rel="noopener">11月</a>`, SITE, KEYS), '<a href="#d-2026-11">11月</a>');
});

test("offlineLinks: ファイルに入っていないページ(行動ログ・無い日)へのリンクは外す。目次のリンクは残す", () => {
  assert.equal(offlineLinks(`<a href="${SITE}journal/2026-12-01.html" rel="noopener">行動ログ</a>`, SITE, KEYS), "行動ログ");
  assert.equal(offlineLinks(`<a href="${SITE}entries/2026-12-02.html" rel="noopener">無い日</a>`, SITE, KEYS), "無い日");
  assert.equal(offlineLinks('<a href="#d-2026-12-01-sec-1">見出し</a>', SITE, KEYS), '<a href="#d-2026-12-01-sec-1">見出し</a>');
});

const ARTICLES: OfflineArticle[] = [
  {
    key: "2026-11-30",
    kind: "日記",
    label: "2026年11月30日",
    title: "古い日 <b>",
    html: '<h3>読んだ記事</h3>\n<p><a href="https://example.com/" rel="noopener">外</a></p>\n<h3>感じたこと</h3>',
    sources: ["https://example.com/?a=1&b=2"],
    terms: ["eBPF"],
  },
  { key: "2026-11", kind: "まとめ", label: "2026年11月", title: "2026年11月まとめ", html: "<p>まとめ</p>", sources: [], terms: [] },
  {
    key: "2026-12-01",
    kind: "日記",
    label: "2026年12月1日",
    title: "新しい日",
    html: `<h3>読んだ記事</h3>\n<p><a href="${SITE}entries/2026-11-30.html" rel="noopener">昨日</a></p>\n<h3>感じたこと</h3>`,
    sources: [],
    terms: [],
  },
];

function build(articles: readonly OfflineArticle[] = ARTICLES): string {
  return offlinePage({ siteName: "mokumoku-ai", writer: "gi-yoza", siteUrl: SITE, articles, css: "body{color:red}", js: "var a=1;" });
}

test("offlinePage: 外へ出るリンクと、よそから読むファイルが無い", () => {
  const html = build();
  assert.doesNotMatch(html, /(href|src)="https?:/);
  assert.doesNotMatch(html, /<link |<img |<script src/);
  // 出典の URL は、文字として残る
  assert.match(html, /<li>https:\/\/example\.com\/\?a=1&amp;b=2<\/li>/);
  assert.match(html, /<a href="#d-2026-11-30">昨日<\/a>/);
});

test("offlinePage: 本文は古い順、一覧は新しい順。見出しの id は記事ごとに分ける", () => {
  const html = build();
  const at = (s: string) => {
    const i = html.indexOf(s);
    assert.notEqual(i, -1, s);
    return i;
  };
  assert.ok(at('<article class="off-page" id="d-2026-11-30"') < at('<article class="off-page" id="d-2026-11"'));
  assert.ok(at('<article class="off-page" id="d-2026-11"') < at('<article class="off-page" id="d-2026-12-01"'));
  assert.ok(at('<a href="#d-2026-12-01">新しい日</a>') < at('<a href="#d-2026-11">2026年11月まとめ</a>'));
  assert.ok(at('<a href="#d-2026-11">2026年11月まとめ</a>') < at('<a href="#d-2026-11-30">古い日 &lt;b&gt;</a>'));
  at('<h3 id="d-2026-11-30-sec-1">');
  at('<h3 id="d-2026-12-01-sec-1">');
  at('<a href="#d-2026-12-01-sec-2">感じたこと</a>');
  // 保存するときのファイル名と見出しは、いちばん新しい日記の日付(時計は使わない)
  at('download="mokumoku-ai-2026-12-01.html"');
  at("オフライン用・2026-12-01 まで");
  // 画面の端まで広げて表示するビューアで、下の帯の env(safe-area-inset-bottom) を効かせる
  at('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
});

test("offlinePage: CSP は、入れた CSS とスクリプトのハッシュだけを許す", () => {
  const html = build();
  const hash = (s: string) => createHash("sha256").update(s, "utf8").digest("base64");
  const csp = /Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1] ?? "";
  assert.equal(
    csp,
    `default-src 'none'; style-src 'sha256-${hash("body{color:red}")}'; script-src 'sha256-${hash("var a=1;")}'; base-uri 'none'; form-action 'none'`,
  );
  assert.match(html, /<style>body\{color:red\}<\/style>\n<script>var a=1;<\/script>/);
});

test("offlinePage: 記事が無くても作れる。CSS・スクリプトに閉じタグがあれば止める", () => {
  assert.match(build([]), /まだ日記はありません。/);
  assert.throws(() => offlinePage({ siteName: "x", writer: "y", siteUrl: SITE, articles: [], css: "", js: 'var s = "</script>";' }));
});
