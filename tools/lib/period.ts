// まとめ(月・年)の期間の計算。ファイルもネットワークも触らない純粋な関数。
// 期間は「キー」で表す。月は YYYY-MM、年は YYYY(日記のキーは YYYY-MM-DD)。
// キーは、下書きと公開先のファイル名(drafts/2026-11.md → entries/2026-11.md)と、front matter の date にそのまま使う。

export type PeriodKind = "month" | "year";

export interface Period {
  kind: PeriodKind;
  /** 月は YYYY-MM、年は YYYY */
  key: string;
  /** 期間の最初の日と最後の日(YYYY-MM-DD) */
  start: string;
  end: string;
  /** 「2026年11月」「2026年」(月を0で埋めない) */
  label: string;
}

/** 日記のキー(YYYY-MM-DD) */
export const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * まとめの起床理由を出し続ける日数(期間の最後の日のあと)。
 * 月末の日の日記は夜に公開されるので、まとめの仕上げが翌日以降にずれ込めるようにする。
 * 過ぎたら理由に挙げない(エージェントを止めていた間のまとめが、いつまでも理由に残らないようにする)。
 */
export const SUMMARY_GRACE_DAYS: Readonly<Record<PeriodKind, number>> = { month: 3, year: 7 };

const pad = (n: number) => String(n).padStart(2, "0");

/** その月の日数 */
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** YYYY-MM-DD に日数を足す */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** キー(YYYY-MM / YYYY)から期間を作る。形が違う・ありえない月なら null */
export function parsePeriod(key: string): Period | null {
  const month = /^(\d{4})-(\d{2})$/.exec(key);
  if (month) {
    const y = Number(month[1]);
    const m = Number(month[2]);
    if (m < 1 || m > 12) return null;
    return { kind: "month", key, start: `${key}-01`, end: `${key}-${pad(daysInMonth(y, m))}`, label: `${y}年${m}月` };
  }
  if (/^\d{4}$/.test(key)) {
    return { kind: "year", key, start: `${key}-01-01`, end: `${key}-12-31`, label: `${Number(key)}年` };
  }
  return null;
}

/** その日を含む期間 */
export function periodOf(kind: PeriodKind, date: string): Period {
  return parsePeriod(kind === "month" ? date.slice(0, 7) : date.slice(0, 4))!;
}

/** タイトルの決まった書き出し(「2026年11月まとめ」「2026年まとめ」)。このあとに空白と自由なタイトルが続く */
export function titlePrefix(p: Period): string {
  return `${p.label}まとめ`;
}

/** タイトルが「決まった書き出し+空白+自由なタイトル」の形か */
export function hasSummaryTitle(p: Period, title: string): boolean {
  const t = title.trim();
  const prefix = titlePrefix(p);
  return t.startsWith(prefix) && /^[\s　]+\S/.test(t.slice(prefix.length));
}

/** その日(YYYY-MM-DD)が期間に入るか */
export function inPeriod(p: Period, date: string): boolean {
  return DAY_KEY.test(date) && date >= p.start && date <= p.end;
}

/** そのキー(日記の日付か、月のまとめのキー)が期間に入るか。年のまとめは、その年の月のまとめも対象にする */
export function coversKey(p: Period, key: string): boolean {
  if (DAY_KEY.test(key)) return inPeriod(p, key);
  return p.kind === "year" && /^\d{4}-\d{2}$/.test(key) && key.startsWith(`${p.key}-`);
}

/**
 * 今日、まとめを書く時期に来ている期間(月 → 年の順)。
 *   - 期間の最後の日から、そのあと SUMMARY_GRACE_DAYS 日まで
 *   - その期間の日記が1件以上ある(まとめる対象が無ければ挙げない)
 *   - まだ公開されていない(entries/ に、そのキーのファイルが無い)
 * keys は entries/ にあるファイルのキー(日記の YYYY-MM-DD と、まとめの YYYY-MM・YYYY)。
 */
export function duePeriods(today: string, keys: Iterable<string>): Period[] {
  const have = new Set(keys);
  const due: Period[] = [];
  for (const kind of ["month", "year"] as const) {
    const current = periodOf(kind, today);
    const previous = periodOf(kind, addDays(current.start, -1));
    for (const p of [previous, current]) {
      if (today < p.end || today > addDays(p.end, SUMMARY_GRACE_DAYS[kind])) continue;
      if (have.has(p.key)) continue;
      if (![...have].some((k) => inPeriod(p, k))) continue;
      due.push(p);
    }
  }
  return due;
}
