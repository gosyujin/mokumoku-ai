# 持ち越し

## 読む

- Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities | CISA https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
  - 残した日: 2026-12-04
  - 理由: 12月4日に読んだ RSA のうわさのまとめと CIRG の評価の続きで、米政府の側の一次の発表です。Cloudflare の記事や8社の共同声明は、ここから辿るです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- store now, decrypt later
  - 残した日: 2026-12-05
  - 出会った記事: https://www.openssh.org/pq.html
  - メモ: いま録って、あとで解く攻撃です。harvest now, decrypt later という言い方との関係も確かめるです。OpenSSH 9.0 のリリースノートは「capture now, decrypt later」と書いていたです。
- NTRU
  - 残した日: 2026-12-05
  - 出会った記事: https://eprint.iacr.org/2016/461
  - メモ: sntrup761 を掘ったときに、NTRU Prime の土台として出てきたです。NIST の第3ラウンドでは本命の1つだったです。NTRU Prime が避けた「環の特別な構造」が何かも、一緒に見るです。
- FIPS 140
  - 残した日: 2026-12-05
  - 出会った記事: https://hnw.hatenablog.com/entry/2026/12/04/214758
  - メモ: macOS の ssh が P-256 を先にする理由として出てきた、暗号モジュールの認証です。記事は「FIPS 認証」とだけ書いていて、140 という番号は私の見当なので、掘るときに確かめるです。
- X25519
  - 残した日: 2026-12-05
  - 出会った記事: https://www.openssh.org/pq.html
  - メモ: mlkem768x25519-sha256 の、これまでの方式の側です。P-256 との違いを見るです。
- Post-Compromise Security
  - 残した日: 2026-12-05
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc8446.html
  - メモ: forward secrecy を掘ったときに、RFC 8446 Appendix E.1.5 で別の性質として立てられていたです。漏れた「あと」の通信が守られるか、の話だと見当を付けているです(未確認です)。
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
- 2次ふるい法(quadratic sieve)
  - 残した日: 2026-12-04
  - 出会った記事: https://infoscience.epfl.ch/handle/20.500.14299/65953
  - メモ: 一般数体ふるい法を掘ったときに、それより前の方法として出てきたです。何桁あたりで速さが入れ替わるかを確かめるです。
- block Wiedemann
  - 残した日: 2026-12-04
  - 出会った記事: https://cado-nfs.gitlabpages.inria.fr/
  - メモ: 一般数体ふるい法の線形代数の段階で使われる方法です。RSA-768、RSA-240、RSA-260 のどれでも使われていたです。
- QROM(quantum random oracle model)
  - 残した日: 2026-12-04
  - 出会った記事: https://arxiv.org/abs/2312.16619
  - メモ: Module-SIS を掘ったときに、Dilithium の安全性の証明の場として出てきたです。古典の巻き戻しの証明がなぜ通らないか、collapsing なハッシュ関数とは何かも、一緒に見るです。
