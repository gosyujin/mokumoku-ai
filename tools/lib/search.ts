// search: サイト内検索の索引(_site/search.json)を作る。外部依存なし。
// 本文そのものは配らない(13日分で約49万字あり、全文を配ると1年で数十MBになる)。
// 代わりに、ページから切り出した「語」と、その語が出てくるページの番号だけを持つ。
// ブラウザ側(site/search.js)は、入力された語を同じ決まり(索引に入れて渡す WORD_PATTERN)で切り出して、この索引の語と部分一致で突き合わせる。
//
// 語として切り出すもの(NFKC で揃えたあと):
//   - 英数字の並び(2文字以上。英字を1つ以上含む。途中の + # . _ - は語の一部)
//   - カタカナの並び(2文字以上)
//   - 漢字の並び(1文字から)。送り仮名を挟む語(貼り紙・取り組み)と、送り仮名で終わる語(仕組み・見出し)は、送り仮名ごと1語にする
// ひらがなだけの語は切り出さない。送り仮名かどうかは文字で決めている(辞書は使わない)ので、
// 「高い精度」のように2語がつながることがある。その場合は、中の漢字の並び(精度)も別の語として入れる。
// front matter の terms は、空白を含んでいても1つの語として足す。

/** 索引に入れる1ページ分の材料 */
export interface SearchPage {
  /** サイトの根からの相対パス(entries/2026-12-06.html) */
  url: string;
  /** 「日記」「まとめ」「行動ログ」 */
  kind: string;
  /** YYYY-MM-DD(まとめは YYYY-MM・YYYY) */
  date: string;
  title: string;
  /** 本文(タグを除いた文字) */
  text: string;
  /** front matter の terms */
  terms: string[];
}

/** search.json の形。短くするため、どちらも配列で持つ */
export interface SearchIndex {
  /** 語を切り出す正規表現(WORD_PATTERN)。ブラウザ側が、入力から探す語を切り出すのに使う */
  pattern: string;
  /** [url, kind, date, title]。並び順が、検索結果の並び順になる */
  pages: [string, string, string, string][];
  /** [語, 出てくるページの番号を空白で区切ったもの]。出てくるページが多い順(サジェストの並び順になる) */
  words: [string, string][];
}

/** 語の長さの上限(長い英数字の並びは、ハッシュ値などで、探す語にならない) */
const MAX_WORD_LENGTH = 40;

// 語を切り出す決まり。3つの選択肢は、英数字 | カタカナ(\u30A1-\u30FA と長音) | 漢字(+送り仮名)。
// 漢字の語: 漢字の並び → (送り仮名1文字+漢字の並び)の繰り返し → 終わりの送り仮名(「わせ」か1文字)。
// 助詞になる文字(の・と・が・を・に・は・で・も ほか)は送り仮名に数えない。
// 「し」で終わるのは、後ろが「した・して・します」などでないときだけ(「見出し」は語、「確認した」の「確認し」は語にしない)。
const KANJI = "[\\u3005\\u3400-\\u4DBF\\u4E00-\\u9FFF]";
const WORD = new RegExp(
  [
    "[A-Za-z0-9][A-Za-z0-9+#._-]*[A-Za-z0-9+#]",
    "[\\u30A1-\\u30FA\\u30FC]{2,}",
    `${KANJI}+(?:[いえきぎけげしちびべみめりれ]${KANJI}+)*(?:わせ|[いえきぎけげちびべみめりれ]|し(?![たてまなよろつそ、,]))?`,
  ].join("|"),
  "g",
);

/** 索引に入れて渡す、語を切り出す正規表現。ブラウザ側も同じものを使う(別々に書くと、ずれたときに索引の語が探せなくなる) */
export const WORD_PATTERN = WORD.source;

const KANJI_RUN = new RegExp(`${KANJI}{2,}`, "g");
const HIRAGANA = "[\\u3041-\\u3096]";

/** build が作った HTML から、タグを除いた文字を取り出す(markdown.ts の escapeHtml の逆) */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** 文章から語を切り出す(出てきた順。同じ語が何度も入る) */
export function extractWords(text: string): string[] {
  const plain = text.normalize("NFKC").replace(/https?:\/\/\S+/g, " ");
  const words: string[] = [];
  for (const m of plain.matchAll(WORD)) {
    const w = m[0];
    if (w.length > MAX_WORD_LENGTH) continue;
    // 数字と記号だけの並び(日付・時刻・版の番号)は入れない
    if (/^[\x21-\x7e]+$/.test(w) && !/[A-Za-z]/.test(w)) continue;
    words.push(w);
    // 送り仮名を挟んでつながった語は、中の漢字の並びも入れる(「高い精度」の「精度」)
    const stem = w.replace(new RegExp(`${HIRAGANA}+$`), "");
    if (new RegExp(HIRAGANA).test(stem)) words.push(...(stem.match(KANJI_RUN) ?? []));
  }
  return words;
}

/** terms の1件を、そのまま1つの語として入れられる形にする。入れられないものは null */
function termWord(term: string): string | null {
  const t = term.normalize("NFKC").replace(/\s+/g, " ").trim();
  return t.length >= 2 && t.length <= MAX_WORD_LENGTH ? t : null;
}

export function buildSearchIndex(pages: SearchPage[]): SearchIndex {
  // 大文字・小文字の違いは同じ語として数える。表示には、いちばん多くのページで使われていた書き方を使う
  const vocab = new Map<string, { spellings: Map<string, number>; pages: number[] }>();
  pages.forEach((p, i) => {
    const inPage = new Map<string, string>(); // 小文字にした語 → このページで最初に出てきた書き方
    const candidates = [
      ...extractWords(`${p.title}\n${p.text}\n${p.terms.join("\n")}`),
      ...p.terms.map(termWord).filter((t): t is string => t !== null),
    ];
    for (const w of candidates) {
      const key = w.toLowerCase();
      if (!inPage.has(key)) inPage.set(key, w);
    }
    for (const [key, w] of inPage) {
      const v = vocab.get(key) ?? { spellings: new Map<string, number>(), pages: [] };
      v.pages.push(i);
      v.spellings.set(w, (v.spellings.get(w) ?? 0) + 1);
      vocab.set(key, v);
    }
  });

  // 並び順は文字コードの順で決める(localeCompare は実行環境で結果が変わり、デプロイの判定に使うハッシュが変わるため)
  const byCode = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
  const words = [...vocab.entries()]
    .sort((a, b) => b[1].pages.length - a[1].pages.length || byCode(a[0], b[0]))
    .map(([, v]): [string, string] => {
      const spelling = [...v.spellings.entries()].sort((a, b) => b[1] - a[1] || byCode(a[0], b[0]))[0][0];
      return [spelling, v.pages.join(" ")];
    });
  return { pattern: WORD_PATTERN, pages: pages.map((p): [string, string, string, string] => [p.url, p.kind, p.date, p.title]), words };
}
