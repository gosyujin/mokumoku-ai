// 実行: node --test   (Node.js 22.18 以上)
// ネットワークには出ない(fetch と、名前を引く部分を差し替える)。

import assert from "node:assert/strict";
import { test } from "node:test";

import { checkUrl, isPublicAddress, MAX_REDIRECTS } from "./lib/linkcheck.ts";
import type { LinkDeps } from "./lib/linkcheck.ts";

/** 決めた応答を返す fetch と、決めたアドレスを返す resolve。呼ばれた URL と名前を記録する */
function fake(
  pages: Record<string, { status: number; location?: string }>,
  hosts: Record<string, string[]> = {},
): LinkDeps & { fetched: string[]; resolved: string[]; inits: RequestInit[] } {
  const fetched: string[] = [];
  const resolved: string[] = [];
  const inits: RequestInit[] = [];
  return {
    fetched,
    resolved,
    inits,
    fetch: async (url, init) => {
      fetched.push(url);
      inits.push(init);
      const page = pages[url];
      if (!page) throw new Error(`テストに無い URL: ${url}`);
      return new Response(null, { status: page.status, headers: page.location ? { location: page.location } : {} });
    },
    resolve: async (host) => {
      resolved.push(host);
      const found = hosts[host] ?? ["93.184.216.34"];
      if (found.length === 0) throw Object.assign(new Error(`getaddrinfo ENOTFOUND ${host}`), { code: "ENOTFOUND" });
      return found;
    },
  };
}

test("isPublicAddress: 内部の IPv4 は通さない", () => {
  for (const ip of [
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "192.0.0.8",
    "198.18.0.1",
    "168.63.129.16",
    "224.0.0.1",
    "255.255.255.255",
  ]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  for (const ip of ["93.184.216.34", "8.8.8.8", "172.15.0.1", "172.32.0.1", "100.63.0.1", "168.63.129.17"]) {
    assert.equal(isPublicAddress(ip), true, ip);
  }
});

test("isPublicAddress: 内部の IPv6 と、内部の IPv4 を写した IPv6 は通さない", () => {
  for (const ip of [
    "::",
    "::1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "fe80::1%eth0",
    "ff02::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:169.254.169.254",
    "64:ff9b::10.0.0.1",
    "2002:7f00:1::1",
    "2001:db8::1",
    "::7f00:1",
  ]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  for (const ip of ["2606:4700:4700::1111", "2001:4860:4860::8888", "::ffff:8.8.8.8", "64:ff9b::808:808"]) {
    assert.equal(isPublicAddress(ip), true, ip);
  }
});

test("isPublicAddress: アドレスとして読めないものは通さない", () => {
  for (const s of ["", "example.com", "1.2.3", "256.1.1.1", "1::2::3", "12345::1", "1:2:3:4:5:6:7:8:9", "g::1"]) {
    assert.equal(isPublicAddress(s), false, s);
  }
});

test("checkUrl: 取れたら alive。転送は fetch に任せない", async () => {
  const deps = fake({ "https://example.com/a": { status: 200 } });
  assert.deepEqual(await checkUrl("https://example.com/a", deps), { verdict: "alive", detail: "200" });
  assert.deepEqual(deps.fetched, ["https://example.com/a"]);
  assert.equal(deps.inits[0].redirect, "manual");
});

test("checkUrl: 転送を1つずつ追い、相対の Location も読む", async () => {
  const deps = fake({
    "http://example.com/a": { status: 301, location: "https://example.com/a" },
    "https://example.com/a": { status: 302, location: "/b?x=1" },
    "https://example.com/b?x=1": { status: 404 },
  });
  assert.deepEqual(await checkUrl("http://example.com/a", deps), { verdict: "dead", detail: "404" });
  assert.deepEqual(deps.fetched, ["http://example.com/a", "https://example.com/a", "https://example.com/b?x=1"]);
  assert.deepEqual(deps.resolved, ["example.com", "example.com", "example.com"]);
  assert.ok(deps.inits.every((i) => i.redirect === "manual"));
});

test("checkUrl: 内部の場所への転送は、取りに行かずに dead にする", async () => {
  for (const location of [
    "http://169.254.169.254/latest/meta-data/",
    "http://localhost:8080/",
    "http://[::1]/",
    "http://2130706433/",
    "https://user:pass@example.org/",
    "file:///etc/passwd",
  ]) {
    const deps = fake({ "https://example.com/go": { status: 302, location } });
    const result = await checkUrl("https://example.com/go", deps);
    assert.deepEqual(result, { verdict: "dead", detail: "公開の Web でない場所へ転送される" }, location);
    assert.deepEqual(deps.fetched, ["https://example.com/go"], location);
  }
});

test("checkUrl: 名前を引いた先が内部のアドレスなら、取りに行かない", async () => {
  // 最初の URL
  const first = fake({}, { "rebind.example.net": ["127.0.0.1"] });
  assert.deepEqual(await checkUrl("https://rebind.example.net/", first), { verdict: "dead", detail: "内部のアドレスを指している" });
  assert.deepEqual(first.fetched, []);

  // 転送先。公開のアドレスと内部のアドレスが混ざっていても通さない
  const hop = fake(
    { "https://example.com/go": { status: 307, location: "https://inner.example.net/x" } },
    { "inner.example.net": ["93.184.216.34", "10.0.0.5"] },
  );
  assert.deepEqual(await checkUrl("https://example.com/go", hop), { verdict: "dead", detail: "内部のアドレスへ転送される" });
  assert.deepEqual(hop.fetched, ["https://example.com/go"]);
});

test("checkUrl: 名前が引けなければ dead、転送が終わらなければ retry", async () => {
  const missing = fake({}, { "no-such.example.net": [] });
  assert.deepEqual(await checkUrl("https://no-such.example.net/", missing), { verdict: "dead", detail: "サイトが見つからない" });

  const loop = fake({
    "https://example.com/a": { status: 302, location: "https://example.com/b" },
    "https://example.com/b": { status: 302, location: "https://example.com/a" },
  });
  assert.deepEqual(await checkUrl("https://example.com/a", loop), { verdict: "retry", detail: "転送が多すぎる" });
  assert.equal(loop.fetched.length, MAX_REDIRECTS + 1);
});

test("checkUrl: Location の無い 3xx と 403 は、これまでどおりの判定", async () => {
  const deps = fake({ "https://example.com/a": { status: 304 }, "https://example.com/b": { status: 403 } });
  assert.deepEqual(await checkUrl("https://example.com/a", deps), { verdict: "alive", detail: "304" });
  assert.deepEqual(await checkUrl("https://example.com/b", deps), { verdict: "blocked", detail: "403" });
});
