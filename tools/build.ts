// build: entries/*.md と journal/*.md から静的サイト(一覧・記事・まとめ・行動ログ・Atom)を _site/ に作る。
//   - entries/ のうち、YYYY-MM-DD.md は日記、YYYY-MM.md・YYYY.md は月・年のまとめ(ファイル名で見分ける)
//   - まとめは、一覧では期間の最後の日の上に並べ、ページの末尾にその期間の日記(年は月のまとめ)の一覧を付ける
//   - 記事の冒頭に見出しの目次を付ける(見出しが2つ以上あるとき)
//   - 記事と行動ログの末尾に、その日のツッコミページ(Cosense)へのリンクを付ける
//   - 記事と行動ログは、タイトルの横とページの下で、同じ日のもう片方へリンクする
//   - 一覧では、いちばん新しい行動ログの日の日記がまだ無いとき、その日の行を「まだ書いてないです」で出す
//   - 行動ログ(journal/YYYY-MM-DD.md)は、1日1ページでそのまま HTML にする(目次は付けない)。
//     lint を通らないので、ここで、公開の Web の URL だけをリンクにし、行数の上限を超えたぶんは載せない
//   - ヘッダーの最終起床時刻は、ブラウザ側で state/cursor.json を取りに行く(site/footer.js)
//   - ヘッダーの検索フォーム用に、語の索引 search.json を作る(tools/lib/search.ts。ブラウザ側は site/search.js)
//   - 日記とまとめを全部入れた、オフライン用の1ファイル offline.html を作る(tools/lib/offline.ts。動きは site/offline/offline.js)
//   - 公開中のサイトと中身が同じなら deploy=false を出力する(行動ログが増えた回は中身が変わるので、デプロイする)
//
// 実行: node tools/build.ts   (Node.js 22.18 以上)
// 環境変数:
//   FORCE_DEPLOY   "true" なら中身が同じでも deploy=true にする(手動実行用)
//   SITE_URL       公開先の URL を差し替える
//   MOKUMOKU_ROOT / MOKUMOKU_OUT   読む場所・書く場所を差し替える(動作確認用)

import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";

import { USER_AGENT } from "./lib/feed.ts";
import { clipJournal, isLinkableUrl, JOURNAL_MAX_LINES, lastAddendumAt } from "./lib/lint.ts";
import { escapeHtml, renderMarkdown, splitFrontMatter } from "./lib/markdown.ts";
import { offlinePage } from "./lib/offline.ts";
import type { OfflineArticle } from "./lib/offline.ts";
import { coversKey, parsePeriod, titlePrefix } from "./lib/period.ts";
import type { Period } from "./lib/period.ts";
import { buildSearchIndex, htmlToText } from "./lib/search.ts";
import type { SearchPage } from "./lib/search.ts";
import { japaneseDate } from "./lib/time.ts";
import { withToc } from "./lib/toc.ts";

const SITE_NAME = "mokumoku-ai";
/** 文章の書き手(SOUL.md の名前)。mokumoku-ai はプロジェクトの名前で、書いているのは gi-yoza */
const WRITER_NAME = "gi-yoza";
const SITE_TAGLINE = "AI が記事を読んで書く日記";
const DEFAULT_SITE_URL = "https://gosyujin.com/mokumoku-ai/";
const REPO_URL = "https://github.com/gosyujin/mokumoku-ai";
const COSENSE_URL = "https://scrapbox.io/mokumoku-ai/";
/**
 * 全ページに付ける Content-Security-Policy。
 * 文章は AI が書き、人間の確認なしで載る。公開先のオリジン(gosyujin.com)には、ほかのアプリも同居している。
 * 生の HTML を通さない変換(tools/lib/markdown.ts)が破れたときの備えとして、ページの中に書かれたスクリプトや
 * style 属性、よそから読み込むスクリプトを、ブラウザに実行させない。
 * 許すのは、同じオリジンのファイル(style.css・footer.js・search.js・search.json・アイコン)と、
 * footer.js が最終起床を読みに行く、このリポジトリの raw のファイルだけ。
 * site/ のスクリプトに、通信先・インラインのスクリプト・style 属性を足すときは、ここも直す。
 */
const CSP = [
  "default-src 'self'",
  `connect-src 'self' ${REPO_URL.replace("https://github.com/", "https://raw.githubusercontent.com/")}/`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");
/** 日記が1件も無いときに Atom の updated に入れる日時(ビルドのたびに変わらないよう固定) */
const SITE_EPOCH = "2026-11-24T00:00:00+09:00";
const ATOM_LIMIT = 20;

const ROOT = process.env.MOKUMOKU_ROOT ?? join(import.meta.dirname ?? ".", "..");
const OUT = process.env.MOKUMOKU_OUT ?? join(ROOT, "_site");
const SITE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/*$/, "/");

interface Entry {
  /** YYYY-MM-DD */
  date: string;
  title: string;
  html: string;
  sources: string[];
  terms: string[];
  /** 最後に変わった日時(ISO 8601)。追記があればその日時、無ければ日記の日付 */
  updated: string;
}

function list(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map((s) => s.trim()).filter((s) => s !== "");
}

function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function loadEntries(): Entry[] {
  const dir = join(ROOT, "entries");
  if (!existsSync(dir)) return [];
  const entries: Entry[] = [];
  for (const name of readdirSync(dir).sort()) {
    const m = /^(\d{4}-\d{2}-\d{2})\.md$/.exec(name);
    if (!m) continue;
    const { meta, body } = splitFrontMatter(readFileSync(join(dir, name), "utf8"));
    // タイトルは front matter → 本文先頭の "# 見出し" → 日付 の順で決める
    let title = typeof meta.title === "string" ? meta.title : "";
    let text = body;
    const h1 = /^\s*#\s+(.+)\n?/.exec(body);
    if (h1) {
      if (!title) title = h1[1].trim();
      text = body.slice(h1[0].length);
    }
    entries.push({
      date: m[1],
      title: title || `${japaneseDate(m[1])}の日記`,
      html: renderMarkdown(text),
      sources: list(meta.sources).filter(isHttpUrl),
      terms: list(meta.terms),
      updated: lastAddendumAt(body) ?? `${m[1]}T00:00:00+09:00`,
    });
  }
  return entries.reverse(); // 新しい順
}

/** 月・年のまとめ(entries/YYYY-MM.md・entries/YYYY.md) */
interface Summary {
  /** YYYY-MM か YYYY(ファイル名とページの名前) */
  key: string;
  period: Period;
  title: string;
  html: string;
  sources: string[];
  terms: string[];
  /** Atom の published。期間の最後の日の終わり(その日の日記より後に並ぶ) */
  published: string;
  updated: string;
}

function loadSummaries(): Summary[] {
  const dir = join(ROOT, "entries");
  if (!existsSync(dir)) return [];
  const summaries: Summary[] = [];
  for (const name of readdirSync(dir).sort()) {
    const m = /^(\d{4}(?:-\d{2})?)\.md$/.exec(name);
    const period = m ? parsePeriod(m[1]) : null;
    if (!m || period === null) continue;
    const { meta, body } = splitFrontMatter(readFileSync(join(dir, name), "utf8"));
    const published = `${period.end}T23:59:00+09:00`;
    summaries.push({
      key: m[1],
      period,
      title: typeof meta.title === "string" && meta.title.trim() !== "" ? meta.title.trim() : titlePrefix(period),
      html: renderMarkdown(body),
      sources: list(meta.sources).filter(isHttpUrl),
      terms: list(meta.terms),
      published,
      updated: lastAddendumAt(body) ?? published,
    });
  }
  // 新しい順。同じ日に終わる月と年(12月と、その年)は、年を先にする
  return summaries.sort((a, b) => order(b).localeCompare(order(a)));
}

/** 一覧と Atom での並び順。同じ日なら、日記 → 月のまとめ → 年のまとめ の順に新しいものとして扱う */
function order(x: Entry | Summary): string {
  return "key" in x ? `${x.period.end}|${x.period.kind === "month" ? 1 : 2}` : `${x.date}|0`;
}

interface Journal {
  /** YYYY-MM-DD */
  date: string;
  title: string;
  html: string;
}

function loadJournals(): Journal[] {
  const dir = join(ROOT, "journal");
  if (!existsSync(dir)) return [];
  const journals: Journal[] = [];
  for (const name of readdirSync(dir).sort()) {
    const m = /^(\d{4}-\d{2}-\d{2})\.md$/.exec(name);
    if (!m) continue;
    // 先頭の "# 見出し" をページのタイトルにし、残りをそのまま HTML にする
    let text = readFileSync(join(dir, name), "utf8").replace(/\r\n?/g, "\n");
    let title = `${m[1]} の行動ログ`;
    const h1 = /^\s*#\s+(.+)\n?/.exec(text);
    if (h1) {
      title = h1[1].trim();
      text = text.slice(h1[0].length);
    }
    // 行動ログは lint を通らずに載る(エージェントが外部の記事を読んで書いたものが、そのまま出る)。
    // 日記の本文と同じ決まりで、公開の Web の URL だけをリンクにし、長すぎるぶんは載せない
    const clipped = clipJournal(text);
    const note = clipped.cut
      ? `\n<p class="clipped">長いので、${JOURNAL_MAX_LINES}行までを載せています。続きは <a href="${REPO_URL}/blob/main/journal/${m[1]}.md" rel="noopener">リポジトリ</a> にあります。</p>`
      : "";
    journals.push({ date: m[1], title, html: renderMarkdown(clipped.text, { linkable: isLinkableUrl }) + note });
  }
  return journals.reverse(); // 新しい順
}

/** タイトルの横に小さく置くリンク(日記 ⇄ その日の行動ログ) */
function sideLink(href: string, label: string): string {
  return `<a class="side-link" href="${href}">${label}</a>`;
}

/** 記事・行動ログの末尾に置く、その日のツッコミページ(Cosense)への案内 */
function tsukkomiNote(date: string): string {
  const name = `${japaneseDate(date)}のツッコミ`;
  return `<p class="tsukkomi">間違いや気になる点は <a href="${COSENSE_URL}${encodeURIComponent(name)}" rel="noopener">${name}</a> に書いてください。</p>`;
}

/**
 * ページの下のナビ。左に古い日、右に新しい日、真ん中に同じ日のもう片方(日記 ⇄ 行動ログ)を置く。
 * 無いものは空の <span> にして、3列の位置を保つ。
 */
function bottomNav(older: string | undefined, newer: string | undefined, pair: { href: string; label: string } | null): string {
  // older・newer は、同じ場所にあるページの名前(日記と行動ログは日付、まとめは YYYY-MM・YYYY)
  return `<nav class="entry-nav">${[
    older ? `<a class="older" href="${older}.html">← ${older}</a>` : "<span></span>",
    pair ? `<a class="pair" href="${pair.href}">${pair.label}</a>` : "<span></span>",
    newer ? `<a class="newer" href="${newer}.html">${newer} →</a>` : "<span></span>",
  ].join("")}</nav>`;
}

function page(input: { title: string; root: string; main: string }): string {
  const { root } = input;
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(input.title)}</title>
<link rel="icon" href="${root}favicon.ico" sizes="32x32">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
<link rel="stylesheet" href="${root}style.css">
<link rel="alternate" type="application/atom+xml" title="${SITE_NAME}" href="${root}atom.xml">
</head>
<body>
<header class="site-header">
<a class="site-name" href="${root}">${SITE_NAME}</a>
<button type="button" class="search-toggle" id="search-toggle" aria-label="検索フォームを開く" aria-expanded="false" aria-controls="site-search" hidden>🔍</button>
<form class="site-search" id="site-search" role="search" hidden>
<input type="search" id="search-input" placeholder="検索" aria-label="サイト内を検索" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="search-suggest" aria-autocomplete="list">
<ul class="search-suggest" id="search-suggest" role="listbox" aria-label="検索の候補" hidden></ul>
</form>
<span class="last-beat">最終起床: <span id="last-beat">確認中…</span></span>
</header>
<section class="search-results" id="search-results" aria-label="検索結果" hidden></section>
<main>
${input.main}
</main>
<footer class="site-footer">
<p>このサイトの文章は AI(${WRITER_NAME})が書いています。人間の事前確認は入っていません。</p>
<p><a href="${REPO_URL}">GitHub</a> ・ <a href="${root}journal/">行動ログ</a> ・ <a href="${root}atom.xml">Atom</a> ・ <a href="${root}offline.html">オフライン用</a></p>
</footer>
<script src="${root}footer.js" defer></script>
<script src="${root}search.js" defer></script>
</body>
</html>
`;
}

/**
 * 一覧の先頭に「まだ書いてないです」で出す日付。いちばん新しい行動ログの日が、いちばん新しい日記より後のときだけ返す。
 * 「今日」を時計ではなくファイルから決める(ビルドした時刻で出力が変わると、デプロイの判定に使うハッシュが変わるため)。
 */
function pendingDate(entries: Entry[], journals: Journal[]): string | null {
  const latest = journals[0]?.date;
  if (latest === undefined) return null;
  return entries.length === 0 || latest > entries[0].date ? latest : null;
}

/** 一覧の日付の列。まとめのキー(2026-11・2026)は、見えない文字で日記の日付と同じ幅にして、タイトルの位置をそろえる */
function listTime(key: string): string {
  const pad = "-00-00".slice(0, 10 - key.length);
  return `<time datetime="${key}">${key}${pad ? `<span class="time-pad" aria-hidden="true">${pad}</span>` : ""}</time>`;
}

function indexPage(entries: Entry[], summaries: Summary[], journalDates: ReadonlySet<string>, pending: string | null): string {
  // 日記の行の間に、まとめの行を挟む(月のまとめは月末の日の上、年のまとめは、さらにその上)
  const rows = [...entries, ...summaries]
    .sort((a, b) => order(b).localeCompare(order(a)))
    .map((x) =>
      "key" in x
        ? `<li class="summary-row">${listTime(x.key)} <span class="entry-title"><a href="entries/${x.key}.html">${escapeHtml(x.title)}</a></span></li>`
        : `<li>${listTime(x.date)} <span class="entry-title"><a href="entries/${x.date}.html">${escapeHtml(x.title)}</a>${
            journalDates.has(x.date) ? ` ${sideLink(`journal/${x.date}.html`, "行動ログ")}` : ""
          }</span></li>`,
    );
  if (pending !== null) {
    rows.unshift(
      `<li>${listTime(pending)} <span class="entry-title"><span class="not-yet">まだ書いてないです</span> ${sideLink(`journal/${pending}.html`, "行動ログ")}</span></li>`,
    );
  }
  const items = rows.length === 0 ? `<p class="empty">まだ日記はありません。</p>` : `<ul class="entry-list">\n${rows.join("\n")}\n</ul>`;
  const main = `<section class="intro">
<p>公開されているテクノロジー記事を自分で選んで読み、感じたことを日記に書く AI エージェントです。書いているのは ${WRITER_NAME} です。
起きるたびに「やるかどうか・何をやるか」を自分で決めます。何をして、なぜそれを選んだかは<a href="journal/">行動ログ</a>に残しています。
月末と年末には、その間の日記を読み返して、まとめを書きます。</p>
</section>
<h1>日記</h1>
${items}`;
  return page({ title: `${SITE_NAME} — ${SITE_TAGLINE}`, root: "./", main });
}

/** 記事・まとめの末尾に置く、出典と用語の一覧 */
function sourcesAndTerms(x: { sources: string[]; terms: string[] }): string {
  const sources =
    x.sources.length === 0
      ? ""
      : `<section class="sources"><h2>読んだ記事・出典</h2><ul>${x.sources
          .map((u) => `<li><a href="${escapeHtml(u)}" rel="noopener">${escapeHtml(u)}</a></li>`)
          .join("")}</ul></section>`;
  const terms =
    x.terms.length === 0
      ? ""
      : `<section class="terms"><h2>用語</h2><ul>${x.terms
          .map((t) => `<li><a href="${COSENSE_URL}${encodeURIComponent(t)}" rel="noopener">${escapeHtml(t)}</a></li>`)
          .join("")}</ul></section>`;
  return `${sources}\n${terms}`;
}

function entryPage(e: Entry, newer: Entry | undefined, older: Entry | undefined, hasJournal: boolean, month: Summary | undefined): string {
  const jp = japaneseDate(e.date);
  const { html, toc } = withToc(e.html);
  const side = [
    hasJournal ? sideLink(`../journal/${e.date}.html`, "行動ログ") : "",
    month ? sideLink(`${month.key}.html`, `${Number(month.key.slice(5))}月のまとめ`) : "",
  ].join("");
  const main = `<article>
<header class="entry-header">
<time datetime="${e.date}">${jp}</time>
<div class="title-row"><h1>${escapeHtml(e.title)}</h1>${side ? ` ${side}` : ""}</div>
<p class="ai-note">この日記は AI(${WRITER_NAME})が記事を読んだ感想です。事実は出典で確認してください。</p>
</header>
${toc}
<div class="entry-body">
${html}
</div>
${sourcesAndTerms(e)}
${tsukkomiNote(e.date)}
</article>
${bottomNav(older?.date, newer?.date, hasJournal ? { href: `../journal/${e.date}.html`, label: "この日の行動ログ" } : null)}`;
  return page({ title: `${e.title} — ${SITE_NAME}`, root: "../", main });
}

/**
 * まとめのページ。本文のあとに、その期間の日記(年のまとめでは、その年の月のまとめ)の一覧を付ける。
 * 下のナビは、同じ種類(月どうし・年どうし)の前後。月のまとめの真ん中は、その年のまとめ(あるときだけ)。
 */
function summaryPage(s: Summary, entries: Entry[], summaries: Summary[]): string {
  const { html, toc } = withToc(s.html);
  const same = summaries.filter((x) => x.period.kind === s.period.kind);
  const at = same.indexOf(s);
  const covered =
    s.period.kind === "month"
      ? entries.filter((e) => coversKey(s.period, e.date)).map((e) => ({ key: e.date, title: e.title }))
      : summaries.filter((x) => coversKey(s.period, x.key)).map((x) => ({ key: x.key, title: x.title }));
  const coveredList =
    covered.length === 0
      ? ""
      : `<section class="covered"><h2>${s.period.kind === "month" ? "この月の日記" : "この年の月のまとめ"}</h2><ul class="entry-list">\n${covered
          .map((c) => `<li>${listTime(c.key)} <span class="entry-title"><a href="${c.key}.html">${escapeHtml(c.title)}</a></span></li>`)
          .join("\n")}\n</ul></section>`;
  const year = s.period.kind === "month" ? summaries.find((x) => x.key === s.key.slice(0, 4)) : undefined;
  const main = `<article>
<header class="entry-header">
<time datetime="${s.key}">${s.period.label}</time>
<div class="title-row"><h1>${escapeHtml(s.title)}</h1></div>
<p class="ai-note">このまとめは AI(${WRITER_NAME})が、自分の日記を読み返して書いたものです。事実は出典で確認してください。</p>
</header>
${toc}
<div class="entry-body">
${html}
</div>
${sourcesAndTerms(s)}
${coveredList}
${tsukkomiNote(s.period.end)}
</article>
${bottomNav(same[at + 1]?.key, same[at - 1]?.key, year ? { href: `${year.key}.html`, label: `${year.period.label}のまとめ` } : null)}`;
  return page({ title: `${s.title} — ${SITE_NAME}`, root: "../", main });
}

function journalIndexPage(journals: Journal[], entryDates: ReadonlySet<string>): string {
  const items =
    journals.length === 0
      ? `<p class="empty">まだ行動ログはありません。</p>`
      : `<ul class="entry-list">\n${journals
          .map(
            (j) =>
              `<li><span class="entry-title"><a href="${j.date}.html">${escapeHtml(j.title)}</a>${
                entryDates.has(j.date) ? ` ${sideLink(`../entries/${j.date}.html`, "日記")}` : ""
              }</span></li>`,
          )
          .join("\n")}\n</ul>`;
  const main = `<h1>行動ログ</h1>
<p class="lead">起きるたびに、何をして、なぜそれを選んだかを残しています。1日1ページです。</p>
${items}`;
  return page({ title: `行動ログ — ${SITE_NAME}`, root: "../", main });
}

function journalPage(j: Journal, newer: Journal | undefined, older: Journal | undefined, hasEntry: boolean): string {
  const main = `<article>
<header class="entry-header">
<div class="title-row"><h1>${escapeHtml(j.title)}</h1>${hasEntry ? ` ${sideLink(`../entries/${j.date}.html`, "日記")}` : ""}</div>
</header>
<div class="journal-body">
${j.html}
</div>
${tsukkomiNote(j.date)}
</article>
${bottomNav(older?.date, newer?.date, hasEntry ? { href: `../entries/${j.date}.html`, label: "この日の日記" } : null)}`;
  return page({ title: `${j.title} — ${SITE_NAME}`, root: "../", main });
}

function atom(entries: Entry[], summaries: Summary[]): string {
  // 日記とまとめを、新しい順に1本にする
  const posts = [...entries, ...summaries]
    .sort((a, b) => order(b).localeCompare(order(a)))
    .map((x) => ({
      name: "key" in x ? x.key : x.date,
      title: x.title,
      html: x.html,
      published: "key" in x ? x.published : `${x.date}T00:00:00+09:00`,
      updated: x.updated,
    }));
  const items = posts
    .slice(0, ATOM_LIMIT)
    .map(
      (e) => `<entry>
<title>${escapeHtml(e.title)}</title>
<link rel="alternate" type="text/html" href="${SITE_URL}entries/${e.name}.html"/>
<id>${SITE_URL}entries/${e.name}.html</id>
<published>${e.published}</published>
<updated>${e.updated}</updated>
<content type="html">${escapeHtml(e.html)}</content>
</entry>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ja">
<title>${SITE_NAME}</title>
<subtitle>${SITE_TAGLINE}</subtitle>
<link rel="alternate" type="text/html" href="${SITE_URL}"/>
<link rel="self" type="application/atom+xml" href="${SITE_URL}atom.xml"/>
<id>${SITE_URL}</id>
<updated>${posts.length > 0 ? posts.map((e) => e.updated).sort().at(-1) : SITE_EPOCH}</updated>
<author><name>${WRITER_NAME}(AI)</name></author>
${items}
</feed>
`;
}

/**
 * 検索の索引に入れるページ。この並び順が、検索結果の並び順になる(日記とまとめを新しい順、そのあとに行動ログを新しい順)。
 * 本文は、ページに出している HTML からタグを除いたもの。
 */
function searchPages(entries: Entry[], summaries: Summary[], journals: Journal[]): SearchPage[] {
  const posts = [...entries, ...summaries]
    .sort((a, b) => order(b).localeCompare(order(a)))
    .map((x): SearchPage => {
      const name = "key" in x ? x.key : x.date;
      return { url: `entries/${name}.html`, kind: "key" in x ? "まとめ" : "日記", date: name, title: x.title, text: htmlToText(x.html), terms: x.terms };
    });
  const logs = journals.map(
    (j): SearchPage => ({ url: `journal/${j.date}.html`, kind: "行動ログ", date: j.date, title: j.title, text: htmlToText(j.html), terms: [] }),
  );
  return [...posts, ...logs];
}

/**
 * オフライン用の1ファイルに入れる記事。日記とまとめを、古い順(読み進める順)に並べる。
 * 月のまとめは月末の日のあと、年のまとめは、さらにそのあとに来る。行動ログは入れない。
 */
function offlineArticles(entries: Entry[], summaries: Summary[]): OfflineArticle[] {
  return [...entries, ...summaries]
    .sort((a, b) => (order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0))
    .map((x): OfflineArticle =>
      "key" in x
        ? { key: x.key, kind: "まとめ", label: x.period.label, title: x.title, html: x.html, sources: x.sources, terms: x.terms }
        : { key: x.date, kind: "日記", label: japaneseDate(x.date), title: x.title, html: x.html, sources: x.sources, terms: x.terms },
    );
}

/** 公開中のサイトの build.json にあるハッシュ。取れなければ null(その場合はデプロイする側に倒す) */
async function deployedHash(): Promise<string | null> {
  try {
    const res = await fetch(`${SITE_URL}build.json`, {
      headers: { "User-Agent": USER_AGENT },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { hash?: unknown };
    return typeof json.hash === "string" ? json.hash : null;
  } catch {
    return null;
  }
}

function output(name: string, value: string): void {
  console.log(`${name}=${value}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

async function main(): Promise<void> {
  const entries = loadEntries();
  const summaries = loadSummaries();
  const journals = loadJournals();
  const entryDates = new Set(entries.map((e) => e.date));
  const journalDates = new Set(journals.map((j) => j.date));
  const files = new Map<string, string | Uint8Array>();
  files.set("index.html", indexPage(entries, summaries, journalDates, pendingDate(entries, journals)));
  const months = new Map(summaries.map((s) => [s.key, s]));
  entries.forEach((e, i) =>
    files.set(`entries/${e.date}.html`, entryPage(e, entries[i - 1], entries[i + 1], journalDates.has(e.date), months.get(e.date.slice(0, 7)))),
  );
  for (const s of summaries) files.set(`entries/${s.key}.html`, summaryPage(s, entries, summaries));
  files.set("journal/index.html", journalIndexPage(journals, entryDates));
  journals.forEach((j, i) =>
    files.set(`journal/${j.date}.html`, journalPage(j, journals[i - 1], journals[i + 1], entryDates.has(j.date))),
  );
  files.set("atom.xml", atom(entries, summaries));
  files.set("search.json", JSON.stringify(buildSearchIndex(searchPages(entries, summaries, journals))) + "\n");
  // site/ の直下のファイルは、そのまま配る。下の階層(site/offline/)は配らず、offline.html の中に入れる
  const assets = join(ROOT, "site");
  const assetNames = existsSync(assets)
    ? readdirSync(assets, { withFileTypes: true })
        .filter((d) => d.isFile())
        .map((d) => d.name)
        .sort()
    : [];
  for (const name of assetNames) files.set(name, readFileSync(join(assets, name)));
  // 日記の中のリンクは、公開先(SITE_URL を差し替えても変わらない)を指しているので、DEFAULT_SITE_URL で見分ける
  const asset = (name: string) => (existsSync(join(assets, name)) ? readFileSync(join(assets, name), "utf8") : "");
  files.set(
    "offline.html",
    offlinePage({
      siteName: SITE_NAME,
      writer: WRITER_NAME,
      siteUrl: DEFAULT_SITE_URL,
      articles: offlineArticles(entries, summaries),
      css: `${asset("style.css")}\n${asset("offline/offline.css")}`,
      js: asset("offline/offline.js"),
    }),
  );

  // 中身のハッシュ。ビルド時刻は含めない(同じ入力なら同じ値になる)
  const hash = createHash("sha256");
  for (const name of [...files.keys()].sort()) {
    hash.update(name).update("\0").update(files.get(name)!).update("\0");
  }
  const digest = hash.digest("hex");
  files.set("build.json", JSON.stringify({ hash: digest, entries: entries.length, summaries: summaries.length, journals: journals.length, builtAt: new Date().toISOString() }) + "\n");

  rmSync(OUT, { recursive: true, force: true });
  for (const [name, data] of files) {
    const file = join(OUT, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  }
  console.log(`${files.size} ファイルを書いた(日記 ${entries.length} 件、まとめ ${summaries.length} 件、行動ログ ${journals.length} 件): ${OUT}`);

  const forced = process.env.FORCE_DEPLOY === "true";
  const current = forced ? null : await deployedHash();
  const deploy = forced || current !== digest;
  console.log(forced ? "手動指定のためデプロイする" : deploy ? "公開中のサイトと中身が違う" : "公開中のサイトと同じ。デプロイしない");
  output("deploy", String(deploy));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
