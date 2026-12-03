// 上位のモデルに任せる判断(ファイルを読まない純粋な関数)。
// ふだんのモデルで起きたエージェントが、journal の wake の行の下に「行動: 任せる」と書くと、
// 同じ起床の中で、上位のモデルが続きを行う(heartbeat.yml の agent_strong)。

/** 1日に任せられる回数。達したあとの回は、任せられると伝えない */
export const HANDOFF_DAILY_LIMIT = 3;

const ACTION_LINE = /^ {2}- 行動:/;
const HANDOFF_LINE = /^ {2}- 行動: 任せる/;

/** 上位のモデルが使えなかった回に、tools が journal に残す行(時刻を除いた部分) */
export const UNUSED_NOTE = "strong → 上位のモデルが動かなかったです(今日は、このあと使わないです)";
const UNUSED_LINE = /^- \d{2}:\d{2} strong → /;

/** その日の journal に、上位のモデルが使えなかった記録があるか。あれば、その日はもう使わない */
export function strongUnavailable(journal: string): boolean {
  return journal.split("\n").some((l) => UNUSED_LINE.test(l));
}

/** その日の journal にある「行動: 任せる」の数 */
export function countHandoffs(journal: string): number {
  return journal.split("\n").filter((l) => HANDOFF_LINE.test(l)).length;
}

/** hhmm の wake の行より後ろで、次の字下げ0の項目より前の行(その起床でエージェントが書いた部分) */
export function wakeBlock(journal: string, hhmm: string): string[] {
  const lines = journal.split("\n");
  const start = lines.findLastIndex((l) => l.startsWith(`- ${hhmm} wake(`));
  if (start < 0) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith("- "));
  return end < 0 ? rest : rest.slice(0, end);
}

/** その起床でエージェントが最初に書いた「行動」が「任せる」か */
export function handedOff(journal: string, hhmm: string): boolean {
  const first = wakeBlock(journal, hhmm).find((l) => ACTION_LINE.test(l));
  return first !== undefined && HANDOFF_LINE.test(first);
}
