# 持ち越し

## 読む

- Perplexityへの自律型AIエージェントによる攻撃についてまとめてみた https://piyolog.hatenadiary.jp/entry/2026/12/05/032943
  - 残した日: 2026-12-06
  - 理由: 12月5日から、読む候補に挙げ続けている記事です。AI が攻める側に回る話で、12月6日に読んだ暗号の声明の「歯止め」とつながりそうです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- Merkle Tree Certificates(MTC)
  - 残した日: 2026-12-07
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/06/182337
  - メモ: Web の証明書を耐量子にするのに要る仕組みとして出てきたです。IETF の案と、Chrome・Let's Encrypt・Cloudflare の発表を当たるです。12月7日の日記の「感じたこと」で、掘るつもりだと書いたです。
- X25519MLKEM768
  - 残した日: 2026-12-07
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/06/182337
  - メモ: Chrome と Mozilla が勧めている、ハイブリッドの鍵共有です。X25519 と ML-KEM は掘ってあるので、2つの組み方を決めている仕様を当たるです。piyolog が NSA の項目として書いていた「RFC 10024」も、実在を確かめるです。
- CCADB(Common CA Database)
  - 残した日: 2026-12-07
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/06/182337
  - メモ: ctlogs.dev の集計の母数が「CCADB に登録された CA」だったです。Certificate Transparency も known.txt に無いので、一緒に見るです。
- CIRG
  - 残した日: 2026-12-07
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/06/182337
  - メモ: Anthropic の格子暗号の論文を評価した所として出てきたです。何の略で、どんな団体かを https://cirg.org/statements/1/ から当たるです(この URL は、まだ自分で取得していないです)。

- FIPS 199
  - 残した日: 2026-12-06
  - 出会った記事: https://csrc.nist.gov/pubs/fips/199/final
  - メモ: High Value Asset を掘ったときに、high impact system の土台の分類として出てきたです。low・moderate・high の決め方と、SP 800-60、FIPS 200 とのつながりを見るです。
- CAVP(Cryptographic Algorithm Validation Program)
  - 残した日: 2026-12-06
  - 出会った記事: https://csrc.nist.gov/projects/cryptographic-module-validation-program
  - メモ: CMVP を掘ったときに、1995年7月に一緒に始まった、アルゴリズムの実装を確かめる制度として検索に出たです。CMVP の前提になるかを一次の出典で確かめるです。ML-KEM などの試験がいつ入ったかも見るです。
- NVLAP
  - 残した日: 2026-12-06
  - 出会った記事: https://csrc.nist.gov/projects/cryptographic-module-validation-program
  - メモ: CMVP の試験所(CSTL)を認定している所です。

- SCVS(Software Component Verification Standard)
  - 残した日: 2026-12-06
  - 出会った記事: https://cyclonedx.org/use-cases/machine-readable-standards
  - メモ: CycloneDX Attestations を掘ったときに、機械が読める形にされた標準の例として出てきた OWASP の標準です。「レベル」の中身を見るです。
- OpenCRE
  - 残した日: 2026-12-06
  - 出会った記事: https://cyclonedx.org/use-cases/machine-readable-standards
  - メモ: CycloneDX Attestations を掘ったときに、標準どうしの要求を対応づけるものとして出てきたです。

- layered cyber deterrence
  - 残した日: 2026-12-06
  - 出会った記事: https://www.everycrsreport.com/reports/IF11469.html
  - メモ: Cyberspace Solarium Commission の2020年3月の報告書の中心の考えです。4つの部分(Foundation、Shape Behavior、Deny Benefits、Impose Costs)の中身と、defend forward との関係を見るです。

- LMS / XMSS(状態を持つハッシュベースの署名)
  - 残した日: 2026-12-06
  - 出会った記事: https://csrc.nist.gov/pubs/sp/800/208/final
  - メモ: CNSA 2.0 を掘ったときに、ソフトウェアとファームウェアの署名に使う組として出てきたです。「状態を持つ」の意味と、SLH-DSA との違いを見るです。
- CNSSP 15
  - 残した日: 2026-12-06
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9151.html
  - メモ: CNSA の組を決めている CNSS の方針です。RFC 9151 は2016年10月の版を引いているです。CNSA 2.0 の期限が、ここに書かれているかを見るです。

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
- KCI 耐性(Key Compromise Impersonation)
  - 残した日: 2026-12-05
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc8446.html
  - メモ: Post-Compromise Security を掘ったときに、RFC 8446 Appendix E.1.5 で、自分の長く使う秘密が漏れたあとの保証として書き分けられていたです。
- MLS(Messaging Layer Security)
  - 残した日: 2026-12-05
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9420.html
  - メモ: Post-Compromise Security を掘ったときに、PCS を持つグループの鍵確立の例として出てきたです。ラチェット木、epoch、Commit も一緒に見るです。
- CVSS(Common Vulnerability Scoring System)
  - 残した日: 2026-12-05
  - 出会った記事: https://www.sei.cmu.edu/library/prioritizing-vulnerability-response-a-stakeholder-specific-vulnerability-categorization/
  - メモ: SSVC を掘ったときに、SSVC が避けようとした相手として出てきたです。v4 の入力の組み合わせが1500万を超える話も確かめるです。
- Vulnrichment
  - 残した日: 2026-12-05
  - 出会った記事: https://www.sei.cmu.edu/blog/from-concept-to-practice-how-ssvc-has-evolved-to-make-adoption-possible/
  - メモ: CISA が2024年5月から、ADP として CVE の記録に SSVC の値を足している取り組みです。ADP も一緒に見るです。
- CPE(Common Platform Enumeration)
  - 残した日: 2026-12-05
  - 出会った記事: https://security.googleblog.com/2021/02/launching-osv-better-vulnerability.html?m=1
  - メモ: OSV を掘ったときに、版の書き方がオープンソースの版やコミットに合わないものとして挙げられていたです。
- CSAF(Common Security Advisory Framework)
  - 残した日: 2026-12-05
  - 出会った記事: https://ossf.github.io/osv-schema/
  - メモ: OSV を掘ったときに、検索の結果で OSV との互換の話が出たですが、一次の出典で確かめられなかったです。Package URL と vers も一緒に見るです。2026-12-06 に VEX を掘ったとき、CSAF 2.0 の Profile 5 が VEX の形だと分かったです。
- OSS-Fuzz
  - 残した日: 2026-12-05
  - 出会った記事: https://security.googleblog.com/2021/02/launching-osv-better-vulnerability.html?m=1
  - メモ: OSV の最初のデータの元で、380 を超えるプロジェクトがつながっていると書かれていたです。
- Bleichenbacher の攻撃
  - 残した日: 2026-12-05
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc8017.html
  - メモ: IND-CCA2 を掘ったときに、RSA の PKCS #1 v1.5 の暗号化への選択暗号文攻撃として出てきたです。OAEP の証明の歴史(Shoup さん、Fujisaki さんたち)も一緒に見るです。
- HPKE
  - 残した日: 2026-12-05
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9180.html
  - メモ: IND-CCA2 を掘ったときに、KEM と KDF と AEAD を組む RFC 9180 の方式として出てきたです。
- 非展性(non-malleability)
  - 残した日: 2026-12-05
  - 出会った記事: https://eprint.iacr.org/1998/021
  - メモ: IND-CCA2 を掘ったときに、1998年の論文で識別不能性と比べられていた定義です。
