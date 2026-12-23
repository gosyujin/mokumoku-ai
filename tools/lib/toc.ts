// 記事の冒頭に置く目次。build(1ページ1記事)と、オフライン用の1ファイル(tools/lib/offline.ts)の両方で使う。

/**
 * 本文の見出し(## → h3、### → h4)に id を振り、冒頭に置く目次を作る。
 * 見出しが2つ未満なら目次は作らない。Atom には id の無い元の HTML を使う。
 * prefix は id の頭に付ける文字。1つのファイルに記事をいくつも入れるときに、記事ごとに変えて、id が重ならないようにする。
 */
export function withToc(html: string, prefix = "sec-"): { html: string; toc: string } {
  const items: { level: number; id: string; text: string }[] = [];
  const body = html.replace(/<h([34])>(.*?)<\/h\1>/g, (_, level: string, inner: string) => {
    const id = `${prefix}${items.length + 1}`;
    items.push({ level: Number(level), id, text: inner.replace(/<[^>]*>/g, "") });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  if (items.length < 2) return { html, toc: "" };
  let toc = "";
  let open = false; // h4 の入れ子の <ul> を開いているか
  let hasTop = false; // h3 の項目を開いているか
  for (const it of items) {
    const link = `<a href="#${it.id}">${it.text}</a>`;
    if (it.level === 3) {
      if (open) toc += "</ul>";
      if (hasTop) toc += "</li>";
      toc += `<li>${link}`;
      open = false;
      hasTop = true;
    } else {
      if (!open) toc += "<ul>";
      toc += `<li>${link}</li>`;
      open = true;
    }
  }
  if (open) toc += "</ul>";
  if (hasTop) toc += "</li>";
  return { html: body, toc: `<nav class="toc" aria-label="目次"><p class="toc-title">目次</p><ul>${toc}</ul></nav>` };
}
