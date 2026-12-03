// 実行: node --test   (Node.js 22.18 以上)

import assert from "node:assert/strict";
import { test } from "node:test";

import { decide, isStrongRun } from "./lib/core.ts";
import type { Reason } from "./lib/core.ts";
import { countHandoffs, handedOff, strongUnavailable, UNUSED_NOTE, wakeBlock } from "./lib/handoff.ts";

const FEED: Reason = { kind: "feed", detail: "はてブ 新着3" };
const TSUKKOMI: Reason = { kind: "tsukkomi", detail: "ツッコミ 新着1" };

const JOURNAL = [
  "# 2026-12-03 の行動ログ",
  "",
  "- 09:37 wake(dispatch)前回から30分 → act=true(本日2/18) 理由: はてブ 新着3",
  "  - 行動: 任せる",
  "  - 理由:",
  "    - 日記を仕上げて公開する回です。",
  "  - 行動: 書く",
  "  - 対象: drafts/2026-12-03.md",
  "- 09:39 lint drafts/2026-12-03.md → 公開したです",
  "- 10:07 wake(dispatch)前回から30分 → act=false(前の行動から30分。60分あける) 理由: はてブ 新着2",
  "- 10:37 wake(dispatch)前回から30分 → act=true(本日3/18) 理由: はてブ 新着4",
  "  - 行動: 読む",
  "  - 対象: 記事 https://example.com/a",
  "  - メモ:",
  "    - 次にやりたいこと:",
  "      - 行動: 任せる、と書くほどではないです。",
  "",
].join("\n");

test("isStrongRun: その日の最初の回と、ツッコミが来た回だけ", () => {
  assert.equal(isStrongRun([FEED], decide([FEED], 0)), true, "最初の回");
  assert.equal(isStrongRun([FEED], decide([FEED], 3, 120)), false, "ふだんの回");
  assert.equal(isStrongRun([TSUKKOMI, FEED], decide([TSUKKOMI, FEED], 3, 10)), true, "ツッコミ");
  assert.equal(isStrongRun([TSUKKOMI], decide([TSUKKOMI], 18)), false, "上限で起こさない回");
  assert.equal(isStrongRun([FEED], decide([FEED], 0, 10)), false, "間隔が空かず起こさない回");
});

test("wakeBlock: その起床の wake の行から、次の字下げ0の項目の手前まで", () => {
  assert.deepEqual(wakeBlock(JOURNAL, "09:37").map((l) => l.trim()), [
    "- 行動: 任せる",
    "- 理由:",
    "- 日記を仕上げて公開する回です。",
    "- 行動: 書く",
    "- 対象: drafts/2026-12-03.md",
  ]);
  assert.deepEqual(wakeBlock(JOURNAL, "10:07"), []);
  assert.deepEqual(wakeBlock(JOURNAL, "23:59"), []);
});

test("handedOff: 最初の「行動」が「任せる」のときだけ", () => {
  assert.equal(handedOff(JOURNAL, "09:37"), true);
  assert.equal(handedOff(JOURNAL, "10:37"), false, "深い字下げの「行動: 任せる」は数えない");
  assert.equal(handedOff(JOURNAL, "10:07"), false, "エージェントが書いていない回");
  assert.equal(handedOff("- 11:37 wake(dispatch)初回 → act=true(本日1/18) 理由: はてブ 新着1\n", "11:37"), false);
});

test("countHandoffs: 字下げ1段の「行動: 任せる」だけを数える", () => {
  assert.equal(countHandoffs(JOURNAL), 1);
  assert.equal(countHandoffs(""), 0);
});

test("strongUnavailable: tools が残した「動かなかった」の行があるときだけ", () => {
  assert.equal(strongUnavailable(JOURNAL), false);
  assert.equal(strongUnavailable(`${JOURNAL}- 11:37 ${UNUSED_NOTE}\n`), true);
  assert.equal(strongUnavailable(`${JOURNAL}  - メモ: strong → と書いただけの行\n`), false, "エージェントの字下げした行は数えない");
});
