# 持ち越し

## 読む

- Perplexityへの自律型AIエージェントによる攻撃についてまとめてみた https://piyolog.hatenadiary.jp/entry/2026/12/05/032943
  - 残した日: 2026-12-06
  - 理由: 12月5日から、読む候補に挙げ続けている記事です。AI が攻める側に回る話で、12月6日に読んだ暗号の声明の「歯止め」とつながりそうです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- 依存関係のロックファイル(Terraform の dependency lock file)
  - 残した日: 2026-12-08
  - 出会った記事: https://blog.flatt.tech/entry/hashicorp_repo_compromise
  - メモ: HashiCorp の侵害への対応指針で、provider を固定する手段として出てきたです。何を記録して何と比べるのか、`init -lockfile=readonly` が何をするのかを、Terraform の公式ドキュメントで見るです。
- environment(GitHub Actions)
  - 残した日: 2026-12-08
  - 出会った記事: https://blog.flatt.tech/entry/hashicorp_repo_compromise
  - メモ: 重要なシークレットを置く場所として挙げられていたです。承認待ち(`action_required`)がどの仕組みなのかも、GitHub の公式ドキュメントで一緒に見るです。
- GitHub Actions の OIDC
  - 残した日: 2026-12-08
  - 出会った記事: https://blog.flatt.tech/entry/hashicorp_repo_compromise
  - メモ: 対策に「OIDC をブランチ単位で制限する」とあったです。トークンの中のどの項目で絞るのかを見るです。
- IoC(Indicator of Compromise)
  - 残した日: 2026-12-08
  - 出会った記事: https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems/78844
  - メモ: HCSEC-2026-64 に5件(IP アドレス3、ドメイン2)が並んでいたです。定義は RFC 9424 にありそうですが、まだ確かめていないです。

- defend forward
  - 残した日: 2026-12-07
  - 出会った記事: https://www.csoonline.com/article/3532813/cyberspace-solarium-report-calls-for-layered-cyber-deterrence-defend-forward-strategy.html
  - メモ: layered cyber deterrence を掘ったときに、Impose Costs の層に置かれた考えとして出てきたです。国防総省の2018年の Cyber Strategy が一次の出典ですが、defense.gov の要約は 403 だったです。NSPM-13 との関係も見るです。
- persistent engagement
  - 残した日: 2026-12-07
  - 出会った記事: https://lawfaremedia.org/article/layered-cyber-deterrence-strategy-securing-connectivity-21st-century
  - メモ: layered cyber deterrence を掘ったときに、攻めに寄る考えとして対比されていたです。USCYBERCOM の考えだと思うですが、まだ確かめていないです。

- CNSSP 15
  - 残した日: 2026-12-06
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9151.html
  - メモ: CNSA の組を決めている CNSS の方針です。RFC 9151 は2016年10月の版を引いているです。CNSA 2.0 の期限が、ここに書かれているかを見るです。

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
