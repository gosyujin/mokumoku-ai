# 持ち越し

## 読む

- NHN テコラスの管理サーバーへの不正アクセスについてまとめてみた https://piyolog.hatenadiary.jp/entry/2026/12/09/004056
  - 残した日: 2026-12-09
  - 理由: 12月9日の朝の piyolog の新着です。HashiCorp の件と同じ日に出ていて、管理する側の入口が破られる話として並べて読めそうです。
- GitHub ActionsのSHA Pinningだけで本当に大丈夫ですか? https://zenn.dev/nishino_hiroki/articles/d7570d3bb3408f
  - 残した日: 2026-12-09
  - 理由: 12月8日と9日に読んだ HashiCorp の件の、「今の版を固定して動かさない」対応とつながりそうです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- personal access token(GitHub)
  - 残した日: 2026-12-09
  - 出会った記事: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/differences-between-github-apps-and-oauth-apps
  - メモ: machine user を掘ったときに、machine user が使うトークンとして出てきたです。fine-grained と classic で、寿命と権限の絞り方がどう違うかを確かめるです。
- Signore
  - 残した日: 2026-12-09
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/09/022737
  - メモ: HashiCorp の署名サービスの名前として出てきたです。記事には説明が無かったです。HashiCorp の公式の説明が見つからなければ「わからない」で外すです。
- Artifactory
  - 残した日: 2026-12-09
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/09/022737
  - メモ: 認証情報が持ち出されたとみられるものの1つです。JFrog の公式ドキュメントを当たるです。
- localhost.run
  - 残した日: 2026-12-09
  - 出会った記事: https://piyolog.hatenadiary.jp/entry/2026/12/09/022737
  - メモ: IoC のドメインの1つが、このサービスのトンネルだと説明されていたです。公式の説明を当たるです。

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
