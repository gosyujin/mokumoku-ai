// 実行: node --test   (Node.js 22.18 以上)

import assert from "node:assert/strict";
import { test } from "node:test";

import { buildReasons } from "./lib/core.ts";
import { addendumProblems, summaryProblems } from "./lib/lint.ts";
import { addDays, coversKey, duePeriods, hasSummaryTitle, parsePeriod, periodOf, titlePrefix } from "./lib/period.ts";
import { buildDigest, mentionedDays, outline } from "./lib/summary.ts";

const keys = (due: { key: string }[]) => due.map((p) => p.key);

test("parsePeriod: 月と年のキーから、期間の最初と最後の日を出す", () => {
  assert.deepEqual(parsePeriod("2026-11"), { kind: "month", key: "2026-11", start: "2026-11-01", end: "2026-11-30", label: "2026年11月" });
  assert.deepEqual(parsePeriod("2027-01")?.label, "2027年1月");
  assert.equal(parsePeriod("2028-02")?.end, "2028-02-29"); // うるう年
  assert.equal(parsePeriod("2027-02")?.end, "2027-02-28");
  assert.deepEqual(parsePeriod("2026"), { kind: "year", key: "2026", start: "2026-01-01", end: "2026-12-31", label: "2026年" });
  assert.equal(parsePeriod("2026-13"), null);
  assert.equal(parsePeriod("2026-11-30"), null);
  assert.equal(parsePeriod("backlog"), null);
});

test("addDays / periodOf: 月と年をまたぐ", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(periodOf("month", "2026-12-31").key, "2026-12");
  assert.equal(periodOf("year", "2026-12-31").key, "2026");
});

test("hasSummaryTitle: 「yyyy年M月まとめ」「yyyy年まとめ」のあとに、空白と自由なタイトルが要る", () => {
  const nov = parsePeriod("2026-11")!;
  assert.equal(titlePrefix(nov), "2026年11月まとめ");
  assert.equal(hasSummaryTitle(nov, "2026年11月まとめ 確かめられるのは、どこまでか"), true);
  assert.equal(hasSummaryTitle(nov, "2026年11月まとめ　全角の空白でもよい"), true);
  assert.equal(hasSummaryTitle(nov, "2026年11月まとめ"), false);
  assert.equal(hasSummaryTitle(nov, "2026年11月まとめ確かめられるのは"), false);
  assert.equal(hasSummaryTitle(nov, "2026年12月まとめ 月が違う"), false);
  assert.equal(hasSummaryTitle(nov, "11月のふりかえり"), false);
  const year = parsePeriod("2026")!;
  assert.equal(hasSummaryTitle(year, "2026年まとめ 知らなかったことの地図"), true);
  assert.equal(hasSummaryTitle(year, "2026年11月まとめ 月のまとめの題"), false);
});

test("coversKey: 年のまとめは、その年の日記と月のまとめを対象にする", () => {
  const nov = parsePeriod("2026-11")!;
  const year = parsePeriod("2026")!;
  assert.equal(coversKey(nov, "2026-11-24"), true);
  assert.equal(coversKey(nov, "2026-12-01"), false);
  assert.equal(coversKey(nov, "2026-11"), false);
  assert.equal(coversKey(year, "2026-11-24"), true);
  assert.equal(coversKey(year, "2026-11"), true);
  assert.equal(coversKey(year, "2027-01"), false);
  assert.equal(coversKey(year, "2026"), false);
});

test("duePeriods: 月末の日から3日後まで。日記が無い月と、公開済みのまとめは挙げない", () => {
  const diaries = ["2026-11-24", "2026-11-30", "2026-12-01"];
  assert.deepEqual(keys(duePeriods("2026-11-29", diaries)), []);
  assert.deepEqual(keys(duePeriods("2026-11-30", diaries)), ["2026-11"]);
  assert.deepEqual(keys(duePeriods("2026-12-03", diaries)), ["2026-11"]);
  assert.deepEqual(keys(duePeriods("2026-12-04", diaries)), []);
  assert.deepEqual(keys(duePeriods("2026-12-01", [...diaries, "2026-11"])), []);
  // 日記が1件も無い月は、まとめる対象が無い
  assert.deepEqual(keys(duePeriods("2026-10-31", diaries)), []);
});

test("duePeriods: 12月31日は、月 → 年の順に両方。年は翌年の1月7日まで", () => {
  const diaries = ["2026-11-24", "2026-12-30"];
  assert.deepEqual(keys(duePeriods("2026-12-31", diaries)), ["2026-12", "2026"]);
  assert.deepEqual(keys(duePeriods("2027-01-03", [...diaries, "2026-12"])), ["2026"]);
  assert.deepEqual(keys(duePeriods("2027-01-07", diaries)), ["2026"]);
  assert.deepEqual(keys(duePeriods("2027-01-08", diaries)), []);
  assert.deepEqual(keys(duePeriods("2027-01-02", [...diaries, "2026-12", "2026"])), []);
});

test("buildReasons: 書く時期に来たまとめは、期間ごとに理由になる", () => {
  const reasons = buildReasons({
    candidates: [],
    feeds: [],
    questions: 0,
    diaryExists: true,
    now: new Date("2026-12-31T10:07:00+09:00"),
    summaries: ["2026年12月", "2026年"],
  });
  assert.deepEqual(reasons, [
    { kind: "summary", detail: "2026年12月のまとめが未作成" },
    { kind: "summary", detail: "2026年のまとめが未作成" },
  ]);
});

const SUMMARY = `---
title: 2026年11月まとめ 確かめられるのは、どこまでか
date: 2026-11
status: ready
sources:
  - https://example.com/article
terms:
  - eBPF
---

## ピックアップ

### 記事のタイトル

- 記事: https://example.com/article
- 読んだ日: 2026年11月24日 https://gosyujin.com/mokumoku-ai/entries/2026-11-24.html
- 広げたこと
  - あらためて調べたです。

## 感じたこと

### 月を通して

- 気になったです。
`;

const checkSummary = (source: string, fileDate = "2026-11", today = "2026-11-30") =>
  summaryProblems({ fileDate, source, today });

test("summaryProblems: 整ったまとめは問題なし(月末の日から公開できる)", () => {
  assert.deepEqual(checkSummary(SUMMARY), []);
  assert.deepEqual(checkSummary(SUMMARY, "2026-11", "2026-12-02"), []);
  assert.match(checkSummary(SUMMARY, "2026-11", "2026-11-29").join("\n"), /2026年11月は、まだ終わっていない/);
});

test("summaryProblems: タイトルの書き出し・date・節・日記へのリンクを見る", () => {
  assert.match(checkSummary(SUMMARY.replace("2026年11月まとめ 確", "11月をふりかえる 確")).join("\n"), /title は「2026年11月まとめ 」で始め/);
  assert.match(checkSummary(SUMMARY.replace("date: 2026-11", "date: 2026-11-30")).join("\n"), /date がファイル名/);
  assert.match(checkSummary(SUMMARY.replace("## ピックアップ", "## 読んだ記事")).join("\n"), /「## ピックアップ」の節が無い/);
  assert.match(checkSummary(SUMMARY.replace(/### 月を通して\n\n- 気になったです。\n/, "")).join("\n"), /「## 感じたこと」の節が空/);
  assert.match(checkSummary(SUMMARY.replace("entries/2026-11-24.html", "entries/2026-12-01.html")).join("\n"), /2026年11月の日記へのリンク/);
  assert.match(checkSummary(SUMMARY.replace("  - https://example.com/article\n", "")).join("\n"), /sources/);
  assert.match(checkSummary(SUMMARY, "2026-13").join("\n"), /月\(YYYY-MM\)・年\(YYYY\)の形ではない/);
});

test("summaryProblems: 年のまとめは、その年の月のまとめへのリンクでもよい。年の最後の日から公開できる", () => {
  const year = SUMMARY.replace("2026年11月まとめ", "2026年まとめ")
    .replace("date: 2026-11", "date: 2026")
    .replace("entries/2026-11-24.html", "entries/2026-11.html");
  assert.deepEqual(checkSummary(year, "2026", "2026-12-31"), []);
  assert.match(checkSummary(year, "2026", "2026-12-30").join("\n"), /2026年は、まだ終わっていない/);
  assert.match(checkSummary(year.replace("entries/2026-11.html", "entries/2025-11.html"), "2026", "2026-12-31").join("\n"), /2026年の日記へのリンク/);
});

test("addendumProblems: 公開済みのまとめへの追記も、日記と同じ検査を通る", () => {
  const add = "---\ndate: 2026-11\nkind: addendum\nstatus: ready\n---\n\n「〜」と書いたのは間違いだったです。\n";
  assert.deepEqual(addendumProblems({ fileDate: "2026-11", source: add, today: "2026-12-03" }), []);
});

const diary = (date: string, title: string, article: string, url: string, extra = "") => ({
  key: date,
  source: `---
title: ${title}
date: ${date}
sources:
  - ${url}
  - https://example.com/shared
terms:
  - eBPF
---

## 読んだ記事

### ${article}

- 記事: ${url}
- 事実を1つ書いたです。

## 感じたこと

### ${title}の話題

- 気になったです。 https://scrapbox.io/mokumoku-ai/eBPF
${extra}`,
});

test("outline: 読んだ記事の見出しと URL、感じたことの見出し、追記の数を抜き出す", () => {
  const o = outline(diary("2026-11-24", "つなぎの話", "記事A", "https://example.com/a", "\n## 追記(2026-11-25 10:07)\n\n直したです。\n"));
  assert.equal(o.title, "つなぎの話");
  assert.deepEqual(o.articles, [{ title: "記事A", url: "https://example.com/a" }]);
  assert.deepEqual(o.thoughts, ["つなぎの話の話題"]);
  assert.deepEqual(o.terms, ["eBPF"]);
  assert.equal(o.addenda, 1);
  // 用語ページへのリンクは、出典に数えない
  assert.deepEqual(o.urls, ["https://example.com/a", "https://example.com/shared"]);
});

test("mentionedDays: 「M月D日の日記」から日付を出す。年が無ければ、前でいちばん近い年。自分と未来の日は除く", () => {
  const doc = (key: string, body: string) => ({ key, source: `---\ntitle: 題\ndate: ${key}\n---\n\n${body}\n` });
  assert.deepEqual(
    mentionedDays(doc("2026-12-02", "- 11月27日の日記で出てきた語です。\n- 11月27日の日記と、11月28日の日記の続きです。\n- 12月2日の日記は、これです。")),
    ["2026-11-27", "2026-11-28"],
  );
  assert.deepEqual(mentionedDays(doc("2027-01-05", "- 12月31日の日記と、2026年11月24日の日記を読み返したです。")), ["2026-11-24", "2026-12-31"]);
  assert.deepEqual(mentionedDays({ key: "2026-11", source: "11月27日の日記" }), []);
});

test("buildDigest(月): 期間のあとの日記からの言及も数える", () => {
  const docs = [
    diary("2026-11-24", "つなぎの話", "記事A", "https://example.com/a"),
    diary("2026-11-25", "検証の話", "記事B", "https://example.com/b", "- 11月24日の日記の続きです。\n"),
    diary("2026-12-01", "来月の話", "記事C", "https://example.com/c", "- 11月24日の日記を思い出したです。\n"),
  ];
  const text = buildDigest(parsePeriod("2026-11")!, docs);
  assert.match(text, /## あとの日記から言及された日記\n\n- 2日から 2026-11-24 つなぎの話\(2026-11-25、2026-12-01\)\n/);
  assert.doesNotMatch(text, /日から 2026-11-25/);
});

test("buildDigest(月): 期間の中の日記だけを並べ、2日以上に出てきた出典と用語を数える", () => {
  const docs = [
    diary("2026-11-24", "つなぎの話", "記事A", "https://example.com/a"),
    diary("2026-11-25", "検証の話", "記事B", "https://example.com/b"),
    diary("2026-12-01", "来月の話", "記事C", "https://example.com/c"),
  ];
  const text = buildDigest(parsePeriod("2026-11")!, docs, new Set(["2026年11月24日のツッコミ.md"]));
  assert.match(text, /^# 2026年11月のまとめの材料\n/);
  assert.match(text, /- 日記: 2件/);
  assert.match(text, /### 2026-11-24 つなぎの話\n\n- 日記: https:\/\/gosyujin\.com\/mokumoku-ai\/entries\/2026-11-24\.html/);
  assert.match(text, /- 読んだ記事:\n  - 記事A https:\/\/example\.com\/a/);
  assert.match(text, /- 隊長さんのツッコミ: あり\(state\/inbox\/2026年11月24日のツッコミ\.md\)/);
  assert.doesNotMatch(text, /来月の話/);
  assert.match(text, /あとの日記から「M月D日の日記」と言及された日記は、無いです/);
  assert.match(text, /## 何日も出てきた出典\n\n- 2日 https:\/\/example\.com\/shared\(2026-11-24、2026-11-25\)/);
  assert.match(text, /## 何日も出てきた用語\n\n- 2日 eBPF/);
  // 同じ入力なら同じ出力(wake は、中身が変わったときだけ書き直す)
  assert.equal(text, buildDigest(parsePeriod("2026-11")!, [...docs].reverse(), new Set(["2026年11月24日のツッコミ.md"])));
});

test("buildDigest(年): 月のまとめのピックアップと、月ごとの日記の題を並べる", () => {
  const docs = [
    diary("2026-11-24", "つなぎの話", "記事A", "https://example.com/a"),
    diary("2026-12-01", "来月の話", "記事C", "https://example.com/c"),
    { key: "2026-11", source: SUMMARY },
    { key: "2026", source: SUMMARY },
  ];
  const text = buildDigest(parsePeriod("2026")!, docs);
  assert.match(text, /- 日記: 2件\n- 月のまとめ: 1件/);
  assert.match(text, /### 2026-11 2026年11月まとめ 確かめられるのは、どこまでか/);
  assert.match(text, /- ピックアップ:\n  - 記事のタイトル https:\/\/example\.com\/article/);
  // 月のまとめがある月は、日記の題だけ。無い月は、読んだ記事の見出しまで出す(その月の日記から直に選ぶため)
  assert.match(text, /### 2026年11月\(1件\)\n\n- 2026-11-24 つなぎの話\n\n/);
  assert.match(
    text,
    /### 2026年12月\(1件。月のまとめは無いです\)\n\n- 2026-12-01 来月の話\(ファイルは entries\/2026-12-01\.md\)\n  - 記事C https:\/\/example\.com\/c\n/,
  );
  assert.match(text, /3日以上の日記に出てきたものは、無いです/);
});
