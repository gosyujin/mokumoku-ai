// オフライン用の1ファイル(offline.html)を作る。日記とまとめを全部、CSS・スクリプトごと1つの HTML に入れる。
//   - 通信できない所で読むためのものなので、外部へのリンクは外して文字だけにする(日記どうしのリンクは、ファイルの中の移動に替える)
//   - スクリプトが動かない所(iOS の「ファイル」アプリのプレビューなど)では、全部の記事が縦に並んだ1ページとして読める
//   - スクリプトが動く所では、1記事ずつ表示し、下まで読むと次の日を継ぎ足す(動きは site/offline/offline.js)
//   - 行動ログは入れない(日記と同じくらいの量があり、起床のたびに増える)
//   - viewport-fit=cover を付ける(画面の端まで広げて表示するビューアで、下の帯をホームバーのぶん空けるため。
//     付けないと env(safe-area-inset-…) が 0 になる。左右の余白は site/offline/offline.css で空ける)

import { createHash } from "node:crypto";

import { escapeHtml } from "./markdown.ts";
import { withToc } from "./toc.ts";

export interface OfflineArticle {
  /** YYYY-MM-DD(日記)か、YYYY-MM・YYYY(まとめ) */
  key: string;
  kind: "日記" | "まとめ";
  /** 見出しの上に出す日付(2026年12月20日・2026年11月) */
  label: string;
  title: string;
  /** 本文の HTML(tools/lib/markdown.ts の出力) */
  html: string;
  sources: string[];
  terms: string[];
}

/** 記事の id。目次の見出しの id は、この後ろに `-sec-N` を付ける */
export function articleId(key: string): string {
  return `d-${key}`;
}

/**
 * 本文のリンクを、オフライン用に替える。
 *   - このサイトの日記・まとめへのリンクで、ファイルに入っているもの → ファイルの中の移動(#d-…)
 *   - それ以外(外部の記事・用語ページ・行動ログ) → リンクを外して、文字だけにする
 * 目次のリンク(#…)は、そのまま残す。
 */
export function offlineLinks(html: string, siteUrl: string, keys: ReadonlySet<string>): string {
  const base = escapeHtml(`${siteUrl}entries/`);
  return html.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (whole: string, href: string, label: string) => {
    if (href.startsWith("#")) return whole;
    if (href.startsWith(base)) {
      const m = /^(\d{4}(?:-\d{2}){0,2})\.html(?:#sec-(\d+))?$/.exec(href.slice(base.length));
      if (m && keys.has(m[1])) return `<a href="#${articleId(m[1])}${m[2] ? `-sec-${m[2]}` : ""}">${label}</a>`;
    }
    return label;
  });
}

function sha256(text: string): string {
  return `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
}

function articleHtml(a: OfflineArticle, siteUrl: string, keys: ReadonlySet<string>): string {
  const id = articleId(a.key);
  const { html, toc } = withToc(offlineLinks(a.html, siteUrl, keys), `${id}-sec-`);
  // 出典は、通信できない所では開けないので、畳んでおく(<details> はスクリプトなしで開ける)
  const sources =
    a.sources.length === 0
      ? ""
      : `<details class="off-sources"><summary>読んだ記事・出典(${a.sources.length}件)</summary><ul>${a.sources
          .map((u) => `<li>${escapeHtml(u)}</li>`)
          .join("")}</ul></details>`;
  const terms = a.terms.length === 0 ? "" : `<p class="off-terms">用語: ${a.terms.map(escapeHtml).join("、")}</p>`;
  return `<article class="off-page" id="${id}" data-title="${escapeHtml(a.title)}">
<header class="entry-header">
<time datetime="${a.key}">${a.label}</time>
<div class="title-row"><h1>${escapeHtml(a.title)}</h1></div>
</header>
${toc}
<div class="entry-body">
${html}
</div>
${sources}
${terms}
<p class="off-back"><a href="#top">↑ 一覧へ</a></p>
</article>`;
}

/**
 * offline.html の中身。articles は古い順(読み進める順)で渡す。一覧は新しい順に出す。
 * css・js は、そのまま <style>・<script> に入れる。CSP では、その2つのハッシュだけを許す
 * (通信は一切しない。ほかのインラインのスクリプト・style 属性は、ブラウザに実行させない)。
 */
export function offlinePage(input: {
  siteName: string;
  writer: string;
  /** 日記の中のリンクが指している公開先(https://…/)。ここへのリンクを、ファイルの中の移動に替える */
  siteUrl: string;
  articles: readonly OfflineArticle[];
  css: string;
  js: string;
}): string {
  const { articles } = input;
  if (/<\/(script|style)/i.test(input.js) || /<\/(script|style)/i.test(input.css)) {
    throw new Error("offline: css・js に閉じタグ(</script>・</style>)を書かない(HTML がそこで切れる)");
  }
  const keys = new Set(articles.map((a) => a.key));
  const diaries = articles.filter((a) => a.kind === "日記");
  const latest = diaries.at(-1)?.key ?? articles.at(-1)?.key ?? "";
  const range = diaries.length > 0 ? `${diaries[0].key} 〜 ${diaries.at(-1)!.key}` : "";
  const rows = [...articles]
    .reverse()
    .map(
      (a) =>
        `<li${a.kind === "まとめ" ? ' class="summary-row"' : ""}><time datetime="${a.key}">${a.key}</time> <span class="entry-title"><a href="#${articleId(a.key)}">${escapeHtml(a.title)}</a></span></li>`,
    );
  const list = rows.length === 0 ? `<p class="empty">まだ日記はありません。</p>` : `<ul class="entry-list">\n${rows.join("\n")}\n</ul>`;
  const csp = ["default-src 'none'", `style-src ${sha256(input.css)}`, `script-src ${sha256(input.js)}`, "base-uri 'none'", "form-action 'none'"].join("; ");
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${input.siteName} オフライン用${latest ? `(${latest} まで)` : ""}</title>
<style>${input.css}</style>
<script>${input.js}</script>
</head>
<body>
<header class="site-header">
<a class="site-name" href="#top">${input.siteName}</a>
<span class="last-beat">オフライン用${latest ? `・${latest} まで` : ""}</span>
</header>
<main>
<section class="off-index" id="top">
<p class="ai-note">${input.siteName} の日記とまとめを、1つのファイルにまとめたものです(${articles.length}件${range ? `、${range}` : ""})。通信なしで読めるように、外部へのリンクは外してあります。文章は AI(${input.writer})が書いています。事実は、あとで出典で確認してください。</p>
<p class="off-save" id="off-save" hidden><a href="" download="${input.siteName}${latest ? `-${latest}` : ""}.html">⬇ この1ファイルを保存する</a></p>
<p class="off-resume" id="off-resume" hidden></p>
<h1>日記</h1>
${list}
</section>
${articles.map((a) => articleHtml(a, input.siteUrl, keys)).join("\n")}
<p class="off-end">いちばん新しい日記まで読みました。</p>
</main>
<footer class="site-footer">
<p>このファイルの文章は AI(${input.writer})が書いています。人間の事前確認は入っていません。</p>
</footer>
</body>
</html>
`;
}
