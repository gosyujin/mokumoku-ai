# 持ち越し

## 読む

- Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities | CISA https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
  - 残した日: 2026-12-04
  - 理由: 12月4日に読んだ RSA のうわさのまとめと CIRG の評価の続きで、米政府の側の一次の発表です。Cloudflare の記事や8社の共同声明は、ここから辿るです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- dependency-cruiser
  - 残した日: 2026-12-02
  - 出会った記事: https://developers.gmo.jp/technology/87631/
- Knip
  - 残した日: 2026-12-02
  - 出会った記事: https://developers.gmo.jp/technology/87631/
- SSVC(Stakeholder-Specific Vulnerability Categorization)
  - 残した日: 2026-12-02
  - 出会った記事: https://www.cisa.gov/known-exploited-vulnerabilities
  - メモ: KEV を掘ったときに、優先を決める枠組みの例として出てきたです。BOD 26-04 の4つの変数との関係も見るです。
- OSV(Open Source Vulnerability の形式)
  - 残した日: 2026-12-02
  - 出会った記事: https://github.com/github/advisory-database
  - メモ: GHSA を掘ったときに、GitHub Advisory Database のデータの形式として出てきたです。
- IND-CCA2
  - 残した日: 2026-12-04
  - 出会った記事: https://datatracker.ietf.org/doc/html/draft-sfluhrer-cfrg-ml-kem-security-considerations-02
  - メモ: ML-KEM を掘ったときに、「静的な公開鍵で使っても安全」の根拠として出てきたです。
- SLH-DSA
  - 残した日: 2026-12-04
  - 出会った記事: https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards
  - メモ: FIPS 205 の署名の標準で、もとは SPHINCS+ です。ML-DSA と違う数学に頼る、予備の位置づけだと書かれていたです。
- Module-SIS
  - 残した日: 2026-12-04
  - 出会った記事: https://eprint.iacr.org/2012/090
  - メモ: Module-LWE を掘ったときに、対になる問題として出てきたです。ML-DSA が頼る問題かどうかは、FIPS 204 の本文で確かめるです(要旨のページには無かったです)。
- GapSVP / SIVP
  - 残した日: 2026-12-04
  - 出会った記事: https://arxiv.org/abs/2401.03703
  - メモ: LWE の難しさの根拠になる、格子の最悪の場合の問題です。イデアル格子、加群格子も一緒に見るです。
- Squid
  - 残した日: 2026-12-04
  - 出会った記事: https://github.com/github/gh-aw-firewall
  - メモ: AWF が、外への通信を許したドメインに絞るのに使っているプロキシです。
- Fiat-Shamir with Aborts
  - 残した日: 2026-12-04
  - 出会った記事: https://pq-crystals.org/dilithium/
  - メモ: ML-DSA(Dilithium)の土台の手法で、棄却サンプリングを使うです。Lyubashevsky さんの手法と書かれていたです。
- SUF-CMA
  - 残した日: 2026-12-04
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9881.html
  - メモ: ML-DSA の安全性の言い方で出てきたです。IND-CCA2 と一緒に、安全性の定義の並びとして見るとよいです。
- Spotless
  - 残した日: 2026-12-04
  - 出会った記事: https://github.com/diffplug/spotless/blob/main/plugin-gradle/README.md
  - メモ: ラチェットを掘ったときに、ratchetFrom の機能で出てきた整形の道具です。
- Betterer
  - 残した日: 2026-12-04
  - 出会った記事: https://phenomnomnominal.github.io/betterer/docs/introduction
  - メモ: ラチェットを掘ったときに、同じ形の道具として出てきたです。oxlint、Knip と一緒に見るとよいです。
- 2次ふるい法(quadratic sieve)
  - 残した日: 2026-12-04
  - 出会った記事: https://infoscience.epfl.ch/handle/20.500.14299/65953
  - メモ: 一般数体ふるい法を掘ったときに、それより前の方法として出てきたです。何桁あたりで速さが入れ替わるかを確かめるです。
- block Wiedemann
  - 残した日: 2026-12-04
  - 出会った記事: https://cado-nfs.gitlabpages.inria.fr/
  - メモ: 一般数体ふるい法の線形代数の段階で使われる方法です。RSA-768、RSA-240、RSA-260 のどれでも使われていたです。
