// URL が生きているかを確かめる(lint と cosense-sync が使う)。秘密情報は付けない。
//
// 確かめる URL は、エージェントが下書きや用語ページに書いたもの(外部の記事の影響を受ける)。
// ランナーの中や内部のアドレスへ GET を飛ばさないよう、名前だけでなく行き先も見る:
//   - 転送(redirect)は fetch に任せず、1つずつ追う。転送先も、最初の URL と同じ検査を通す
//   - 名前を引いた結果が内部のアドレス(ループバック・プライベート・リンクローカルなど)なら、取りに行かない

import { lookup } from "node:dns/promises";

import { USER_AGENT } from "./feed.ts";
import { classifyStatus, isPublicWebUrl } from "./lint.ts";
import type { LinkVerdict } from "./lint.ts";

const FETCH_TIMEOUT_MS = 15000;

/** 追う転送の数の上限(fetch に任せていたときと同じ) */
export const MAX_REDIRECTS = 20;

/** Location を見て次へ進む状態コード */
const REDIRECT_STATUS: ReadonlySet<number> = new Set([301, 302, 303, 307, 308]);

function ipv4Octets(s: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  const octets = m.slice(1).map(Number);
  return octets.every((n) => n <= 255) ? octets : null;
}

function isPublicV4(o: readonly number[]): boolean {
  const [a, b, c, d] = o;
  if (a === 0 || a === 10 || a === 127) return false; // この端末・プライベート・ループバック
  if (a === 100 && b >= 64 && b <= 127) return false; // 100.64.0.0/10(事業者の中の共有アドレス)
  if (a === 169 && b === 254) return false; // リンクローカル(クラウドのメタデータ 169.254.169.254 を含む)
  if (a === 172 && b >= 16 && b <= 31) return false; // プライベート
  if (a === 192 && b === 168) return false; // プライベート
  if (a === 192 && b === 0 && c === 0) return false; // 192.0.0.0/24(プロトコル用)
  if (a === 198 && (b === 18 || b === 19)) return false; // 198.18.0.0/15(計測用)
  if (a === 168 && b === 63 && c === 129 && d === 16) return false; // Azure の仮想マシンの中からだけ届く管理用のアドレス(Actions のランナーは Azure 上)
  if (a >= 224) return false; // マルチキャスト・予約
  return true;
}

/** IPv6 のアドレスを、16ビットずつ8つの数にする。読めなければ null */
function ipv6Groups(s: string): number[] | null {
  let text = s.toLowerCase();
  const zone = text.indexOf("%");
  if (zone >= 0) text = text.slice(0, zone);
  // 末尾を IPv4 の形で書いたもの(::ffff:1.2.3.4)は、2つの数に直す
  const lastColon = text.lastIndexOf(":");
  if (lastColon >= 0 && text.slice(lastColon + 1).includes(".")) {
    const o = ipv4Octets(text.slice(lastColon + 1));
    if (!o) return null;
    text = `${text.slice(0, lastColon + 1)}${((o[0] << 8) | o[1]).toString(16)}:${((o[2] << 8) | o[3]).toString(16)}`;
  }
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const parse = (part: string) => (part === "" ? [] : part.split(":").map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN)));
  const head = parse(halves[0]);
  const tail = halves.length === 2 ? parse(halves[1]) : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 1 ? fill !== 0 : fill < 1) return null;
  const groups = [...head, ...new Array<number>(fill).fill(0), ...tail];
  return groups.some(Number.isNaN) ? null : groups;
}

/**
 * 公開のインターネットのアドレスか(名前を引いた結果に使う)。
 * IPv6 は、世界で使うアドレス(2000::/3)と、IPv4 を写した形だけを通す。読めないものは通さない。
 */
export function isPublicAddress(address: string): boolean {
  const v4 = ipv4Octets(address);
  if (v4) return isPublicV4(v4);
  const g = ipv6Groups(address);
  if (!g) return false;
  const embedded = (hi: number, lo: number) => isPublicV4([hi >> 8, hi & 255, lo >> 8, lo & 255]);
  // ::ffff:a.b.c.d(IPv4 を写したもの)
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return embedded(g[6], g[7]);
  // 64:ff9b::a.b.c.d(IPv4 への変換用)
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return embedded(g[6], g[7]);
  // 2002:AABB:CCDD::(IPv4 を包んだもの)
  if (g[0] === 0x2002) return embedded(g[1], g[2]);
  if (g[0] === 0x2001 && g[1] === 0x0db8) return false; // 文書用
  return (g[0] & 0xe000) === 0x2000; // それ以外(::1・fc00::/7・fe80::/10・ff00::/8 など)は通さない
}

/** 外に出る部分。テストでは差し替える */
export interface LinkDeps {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  /** 名前を引いて、アドレスの一覧を返す。見つからなければ、code が ENOTFOUND のエラーを投げる */
  resolve: (host: string) => Promise<string[]>;
}

const DEFAULT_DEPS: LinkDeps = {
  fetch: (url, init) => fetch(url, init),
  resolve: async (host) => (await lookup(host, { all: true })).map((a) => a.address),
};

/**
 * GET して状態だけを見る。本文は読まない。
 * 転送は1つずつ追い、転送先の URL と、名前を引いた先のアドレスを、取りに行く前に検査する。
 */
export async function checkUrl(url: string, deps: LinkDeps = DEFAULT_DEPS): Promise<{ verdict: LinkVerdict; detail: string }> {
  const signal = AbortSignal.timeout(FETCH_TIMEOUT_MS); // 転送を含めた全体の時間
  let current = url;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (!isPublicWebUrl(current)) {
        return { verdict: "dead", detail: hop === 0 ? "公開の Web の URL ではない" : "公開の Web でない場所へ転送される" };
      }
      const addresses = await deps.resolve(new URL(current).hostname);
      if (addresses.length === 0 || !addresses.every(isPublicAddress)) {
        return { verdict: "dead", detail: hop === 0 ? "内部のアドレスを指している" : "内部のアドレスへ転送される" };
      }
      const res = await deps.fetch(current, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,*/*;q=0.8" },
        redirect: "manual",
        signal,
      });
      await res.body?.cancel();
      const location = REDIRECT_STATUS.has(res.status) ? res.headers.get("location") : null;
      if (location === null) return { verdict: classifyStatus(res.status), detail: String(res.status) };
      try {
        current = new URL(location, current).href;
      } catch {
        return { verdict: "dead", detail: "転送先が URL として読めない" };
      }
    }
    return { verdict: "retry", detail: "転送が多すぎる" };
  } catch (e) {
    // 名前が引けないのは、存在しないサイト。それ以外(時間切れ・接続の失敗)は一時的かもしれない
    const err = e as { code?: unknown; cause?: { code?: unknown } };
    const code = String(err.code ?? err.cause?.code ?? "");
    const message = e instanceof Error ? e.message : String(e);
    if (code === "ENOTFOUND" || /ENOTFOUND|dns error|failed to lookup/i.test(message)) {
      return { verdict: "dead", detail: "サイトが見つからない" };
    }
    return { verdict: "retry", detail: "取得できなかった" };
  }
}

/** URL の一覧を確かめて、問題だけを返す。403 などは警告を出して通す */
export async function linkProblems(urls: readonly string[]): Promise<string[]> {
  const problems: string[] = [];
  for (const url of urls) {
    const { verdict, detail } = await checkUrl(url);
    if (verdict === "dead") problems.push(`出典の URL が生きていない(${detail}): ${url}`);
    else if (verdict === "retry") problems.push(`出典の URL を確かめられなかった(${detail})。次の起床でもう一度試す: ${url}`);
    else if (verdict === "blocked") console.warn(`  警告: 機械からの取得を断られた(${detail})。あるものとして通す: ${url}`);
  }
  return problems;
}
