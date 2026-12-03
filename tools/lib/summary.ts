// まとめ(月・年)の材料を作る。ファイルもネットワークも触らない純粋な関数。
// 1か月の日記は合わせて1MB ほどになり、エージェントが1回の起床で読み切れない。
// そこで wake が、公開済みの日記から見出しと出典を機械的に抜き出し、「何日も出てきた出典・用語」を数えて state/summary/ に置く。
// エージェントは、これを見て取り上げる記事を選び、選んだ日の日記だけを読み直す。

import { ADDENDUM_HEADING, COSENSE_PREFIX, ENTRY_URL_PREFIX, extractUrls } from "./lint.ts";
import { splitFrontMatter } from "./markdown.ts";
import { coversKey, DAY_KEY, inPeriod } from "./period.ts";
import type { Period } from "./period.ts";
import { japaneseDate } from "./time.ts";

/** entries/ のファイル1つ(キーは、拡張子を除いたファイル名) */
export interface EntryDoc {
  key: string;
  source: string;
}

/** 「何日も出てきた」に載せる件数の上限 */
export const REPEATED_LIMIT = 40;
/** 「何日も出てきた」とみなす日数(月は2日以上、年は3日以上) */
export const REPEATED_MIN_DAYS: Readonly<Record<Period["kind"], number>> = { month: 2, year: 3 };

function list(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map((s) => s.trim()).filter((s) => s !== "");
}

interface Outline {
  title: string;
  /** 「## 読んだ記事」(まとめでは「## ピックアップ」)の ### 見出しと、その下の「記事:」の URL */
  articles: { title: string; url: string | null }[];
  /** 「## 感じたこと」の ### 見出し */
  thoughts: string[];
  terms: string[];
  /** その日の sources と本文に出てきた URL(用語ページへのリンクは除く) */
  urls: string[];
  addenda: number;
}

/** 日記・まとめの見出しと出典を抜き出す */
export function outline(doc: EntryDoc): Outline {
  const { meta, body } = splitFrontMatter(doc.source);
  const articles: Outline["articles"] = [];
  const thoughts: string[] = [];
  let addenda = 0;
  let section = "";
  let inCode = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    if (ADDENDUM_HEADING.test(line)) addenda++;
    const h2 = /^##\s+(.*)$/.exec(line);
    if (h2) {
      section = h2[1].trim();
      continue;
    }
    const h3 = /^###\s+(.*)$/.exec(line);
    if (h3) {
      if (section === "読んだ記事" || section === "ピックアップ") articles.push({ title: h3[1].trim(), url: null });
      if (section === "感じたこと") thoughts.push(h3[1].trim());
      continue;
    }
    const last = articles.at(-1);
    if ((section === "読んだ記事" || section === "ピックアップ") && last && last.url === null && /^- 記事:/.test(line)) {
      last.url = extractUrls(line)[0] ?? null;
    }
  }
  const urls = [...new Set([...list(meta.sources), ...extractUrls(body)])].filter((u) => !u.startsWith(COSENSE_PREFIX));
  return {
    title: typeof meta.title === "string" && meta.title.trim() !== "" ? meta.title.trim() : doc.key,
    articles,
    thoughts,
    terms: list(meta.terms),
    urls,
    addenda,
  };
}

/**
 * 本文の「11月27日の日記」のような言い方から、言及している日記の日付を出す(自分の日付は除く。重複なし)。
 * 日記は、前の日記を URL ではなく「M月D日の日記」と書いて指すことが多い。
 * 年が書かれていなければ、その日記の日付より前で、いちばん近い年の同じ月日とみなす。
 */
export function mentionedDays(doc: EntryDoc): string[] {
  if (!DAY_KEY.test(doc.key)) return [];
  const { body } = splitFrontMatter(doc.source);
  const year = Number(doc.key.slice(0, 4));
  const found = new Set<string>();
  for (const m of body.matchAll(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日の日記/g)) {
    const md = `${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    const sameYear = `${year}-${md}`;
    if (!m[1] && sameYear === doc.key) continue; // 自分の日付
    const key = m[1] ? `${m[1]}-${md}` : sameYear < doc.key ? sameYear : `${year - 1}-${md}`;
    if (key < doc.key) found.add(key);
  }
  return [...found].sort();
}

/** 何日の日記に出てきたかを数え、多い順に並べる(同じ日数なら、先に出てきた順 → 名前順) */
function repeated(byDay: readonly { key: string; items: readonly string[] }[], minDays: number): { item: string; days: string[] }[] {
  const days = new Map<string, string[]>();
  for (const d of byDay) {
    for (const item of new Set(d.items)) days.set(item, [...(days.get(item) ?? []), d.key]);
  }
  return [...days.entries()]
    .filter(([, d]) => d.length >= minDays)
    .map(([item, d]) => ({ item, days: d }))
    .sort((a, b) => b.days.length - a.days.length || a.days[0].localeCompare(b.days[0]) || a.item.localeCompare(b.item))
    .slice(0, REPEATED_LIMIT);
}

function repeatedSection(heading: string, rows: readonly { item: string; days: string[] }[], minDays: number): string[] {
  const out = ["", `## ${heading}`, ""];
  if (rows.length === 0) return [...out, `- (${minDays}日以上の日記に出てきたものは、無いです)`];
  // 日数が多いと行が長くなるので、日付は先頭の数件だけ出す
  return [...out, ...rows.map((r) => `- ${r.days.length}日 ${r.item}(${r.days.slice(0, 6).join("、")}${r.days.length > 6 ? " ほか" : ""})`)];
}

/**
 * まとめの材料(Markdown)。docs は entries/ の中身すべて(期間の外の日記は、期間の中の日記への言及を数えるのに使う)、
 * inboxNames は state/inbox/ のファイル名(隊長さんのツッコミがあった日の印に使う)。
 * 同じ入力なら、同じ出力になる(時刻を入れない。wake は、中身が変わったときだけ書き直す)。
 */
export function buildDigest(p: Period, docs: readonly EntryDoc[], inboxNames: ReadonlySet<string> = new Set()): string {
  const sorted = [...docs].sort((a, b) => a.key.localeCompare(b.key));
  const diaries = sorted.filter((d) => inPeriod(p, d.key)).map((d) => ({ key: d.key, ...outline(d) }));
  const months = sorted.filter((d) => !DAY_KEY.test(d.key) && coversKey(p, d.key)).map((d) => ({ key: d.key, ...outline(d) }));
  const minDays = REPEATED_MIN_DAYS[p.kind];

  const out: string[] = [
    `# ${p.label}のまとめの材料`,
    "",
    "wake が、公開済みの日記から機械的に抜き出したものです(まとめの下書きではないです)。日記が増えると、起床のたびに作り直されます。",
    "",
    `- 期間: ${p.start} 〜 ${p.end}`,
    `- 日記: ${diaries.length}件`,
  ];
  if (p.kind === "year") out.push(`- 月のまとめ: ${months.length}件`);
  out.push(`- まとめの下書き: drafts/${p.key}.md(公開先は entries/${p.key}.md)`);

  if (p.kind === "year") {
    out.push("", "## 月のまとめ");
    if (months.length === 0) out.push("", "- (この年の月のまとめは、まだ無いです)");
    for (const m of months) {
      out.push("", `### ${m.key} ${m.title}`, "", `- まとめ: ${ENTRY_URL_PREFIX}${m.key}.html(ファイルは entries/${m.key}.md)`);
      if (m.articles.length > 0) {
        out.push("- ピックアップ:", ...m.articles.map((a) => `  - ${a.title}${a.url ? ` ${a.url}` : ""}`));
      }
    }
    // 月のまとめがある月は、日記の題だけ。無い月(まとめを書き始める前の月など)は、土台になるまとめが無いので、
    // 読んだ記事の見出しまで出す(年のまとめは、その月の日記から直に選ぶことになる)
    const summarized = new Set(months.map((m) => m.key));
    out.push("", "## 日記(月ごと)");
    for (const month of [...new Set(diaries.map((d) => d.key.slice(0, 7)))]) {
      const inMonth = diaries.filter((d) => d.key.startsWith(month));
      const bare = !summarized.has(month);
      out.push("", `### ${Number(month.slice(0, 4))}年${Number(month.slice(5))}月(${inMonth.length}件${bare ? "。月のまとめは無いです" : ""})`, "");
      for (const d of inMonth) {
        out.push(`- ${d.key} ${d.title}${bare ? `(ファイルは entries/${d.key}.md)` : ""}`);
        if (bare) out.push(...d.articles.map((a) => `  - ${a.title}${a.url ? ` ${a.url}` : ""}`));
      }
    }
  } else {
    out.push("", "## 日記");
    for (const d of diaries) {
      out.push("", `### ${d.key} ${d.title}`, "", `- 日記: ${ENTRY_URL_PREFIX}${d.key}.html(ファイルは entries/${d.key}.md)`);
      if (d.articles.length > 0) {
        out.push("- 読んだ記事:", ...d.articles.map((a) => `  - ${a.title}${a.url ? ` ${a.url}` : ""}`));
      }
      if (d.thoughts.length > 0) out.push("- 感じたこと:", ...d.thoughts.map((t) => `  - ${t}`));
      if (d.terms.length > 0) out.push(`- 用語: ${d.terms.join(" / ")}`);
      if (d.addenda > 0) out.push(`- 追記: ${d.addenda}件`);
      const inbox = `${japaneseDate(d.key)}のツッコミ.md`;
      if (inboxNames.has(inbox)) out.push(`- 隊長さんのツッコミ: あり(state/inbox/${inbox})`);
    }
  }

  // あとの日記から「M月D日の日記」と言及された日(期間のあとに書かれた日記からの言及も数える)
  const titles = new Map(diaries.map((d) => [d.key, d.title]));
  const mentioned = repeated(
    sorted.map((d) => ({ key: d.key, items: mentionedDays(d).filter((k) => titles.has(k)) })),
    1,
  );
  out.push("", "## あとの日記から言及された日記", "");
  if (mentioned.length === 0) out.push("- (あとの日記から「M月D日の日記」と言及された日記は、無いです)");
  out.push(...mentioned.map((r) => `- ${r.days.length}日から ${r.item} ${titles.get(r.item)}(${r.days.slice(0, 6).join("、")}${r.days.length > 6 ? " ほか" : ""})`));

  out.push(
    ...repeatedSection(
      "何日も出てきた出典",
      repeated(diaries.map((d) => ({ key: d.key, items: d.urls })), minDays),
      minDays,
    ),
    ...repeatedSection(
      "何日も出てきた用語",
      repeated(diaries.map((d) => ({ key: d.key, items: d.terms })), minDays),
      minDays,
    ),
  );
  return out.join("\n") + "\n";
}
