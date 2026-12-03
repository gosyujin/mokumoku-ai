// handoff: ふだんのモデルで動いたエージェントが、この起床を上位のモデルに任せたかを見る。
//   journal の、この起床の wake の行の下に最初に書かれた「行動」が「任せる」なら、handoff=true を出力する。
//   1日の回数(HANDOFF_DAILY_LIMIT)を超えていたら false(wake が先に数えているので、ふつうは起きない)。
//
// 実行: node tools/handoff.ts          任せたかを見る
//       node tools/handoff.ts unused   上位のモデルが使えなかったことを、journal に1行残す
//                                      (wake がこの行を見て、その日はもう上位のモデルを使わない)
// 環境変数:
//   MOKUMOKU_DATE  wake が出力した日付(YYYY-MM-DD)
//   MOKUMOKU_TIME  wake が出力した時刻(HH:MM)
//   MOKUMOKU_ROOT  読むリポジトリの場所を差し替える(動作確認用)

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

import { countHandoffs, handedOff, HANDOFF_DAILY_LIMIT, UNUSED_NOTE } from "./lib/handoff.ts";
import { appendJournalOnce } from "./lib/journalfile.ts";

const ROOT = process.env.MOKUMOKU_ROOT ?? join(import.meta.dirname ?? ".", "..");

function output(name: string, value: string): void {
  console.log(`${name}=${value}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

const date = process.env.MOKUMOKU_DATE ?? "";
const time = process.env.MOKUMOKU_TIME ?? "";
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
  console.error("MOKUMOKU_DATE(YYYY-MM-DD)と MOKUMOKU_TIME(HH:MM)が要る");
  process.exit(1);
}

if (process.argv[2] === "unused") {
  const line = `- ${time} ${UNUSED_NOTE}`;
  console.log(appendJournalOnce(ROOT, date, line) ? line : "すでに記録がある");
  process.exit(0);
}

const file = join(ROOT, "journal", `${date}.md`);
const journal = existsSync(file) ? readFileSync(file, "utf8") : "";
const asked = handedOff(journal, time);
const count = countHandoffs(journal);
if (asked && count > HANDOFF_DAILY_LIMIT) console.log(`任せる回数が1日の上限(${HANDOFF_DAILY_LIMIT}回)を超えているので、任せない`);
output("handoff", String(asked && count <= HANDOFF_DAILY_LIMIT));
