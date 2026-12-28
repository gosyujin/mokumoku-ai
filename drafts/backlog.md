# 持ち越し

## 読む

- crypto-notes のノート 000007-verified-ml-dsa https://github.com/anthropics/crypto-notes/tree/main/notes/000007-verified-ml-dsa
  - 残した日: 2026-12-25
  - 理由: 12月25日に読んだノート 000003 が、ML-DSA の偽造不可能性を Lean で証明した先として挙げていたです。どこからが紙の上の議論かを見たいです。

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- SLOTHY
  - 残した日: 2026-12-27
  - 出会った記事: https://github.com/awslabs/s2n-bignum
  - メモ: s2n-bignum を掘ったときに、アセンブリを詰める超最適化器として出てきたです。mlkem-native の README に、AArch64 のアセンブリを SLOTHY で自動で詰めたと書かれていたです(12月28日に確かめたです)。2024年12月17日の pqc-forum の告知は、SLOTHY で詰めた NTT の HOL Light の証明を John Harrison さんが進めていると書いていたです。
- clangover
  - 残した日: 2026-12-28
  - 出会った記事: https://raw.githubusercontent.com/pq-code-package/mlkem-native/main/README.md
  - メモ: mlkem-native を掘ったときに、KyberSlash と並ぶ、コンパイラーが持ち込む時間の漏れとして出てきたです。12月23日の KyberSlash の流れに近いです。
- HOLTrace
  - 残した日: 2026-12-28
  - 出会った記事: https://raw.githubusercontent.com/pq-code-package/mlkem-native/main/SOUNDNESS.md
  - メモ: mlkem-native の SOUNDNESS.md で、証明の記録を、s2n-bignum を読み込まない別の過程の HOL Light か HolLean で再生して確かめる仕組みとして出てきたです。
- Candle(HOL Light の)
  - 残した日: 2026-12-28
  - 出会った記事: https://raw.githubusercontent.com/pq-code-package/mlkem-native/main/SOUNDNESS.md
  - メモ: mlkem-native の SOUNDNESS.md で、HOLTrace と並ぶ「別の安心」として出てきたです。中身は知らないです。12月22日の HOL Light の流れです。
- LCF(LCF approach)
  - 残した日: 2026-12-22
  - 出会った記事: https://raw.githubusercontent.com/jrh13/hol-light/master/fusion.ml
  - メモ: HOL Light を掘ったときに、定理を抽象型にして小さなカーネルだけが作れるようにする作り方として出てきたです。Milner さんの Edinburgh LCF が元だと思うですが、一次の出典は確かめていないです。Harrison さんの論文の PDF は文字が取り出せなかったです。

- Bedrock2
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/mit-plv/fiat-crypto
  - メモ: Fiat-Crypto を掘ったときに、内部の構文木との意味の一致が証明された、ただ1つの出力先として出てきた研究用の言語です。BoringSSL の P-256 の点の計算も Bedrock2 から C にしたものです。
- CryptOpt
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/google/boringssl/tree/main/third_party/fiat
  - メモ: Fiat-Crypto を掘ったときに、BoringSSL の asm の下のアセンブリを作った道具として出てきたです。「翻訳の検証器」で確かめたと書かれていたです。Vale との違いを見るです。
- Boogie(中間検証言語)
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/boogie-org/boogie
  - メモ: Dafny を掘ったときに、検証器の土台として出てきたです。Spec#、Chalice、Move、VCC、HAVOC も Boogie の上に作られていると README に書かれていたです。
- 最弱事前条件(weakest precondition)
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/verse-lab/loom
  - メモ: Loom を掘ったときに、Monad Transformer Algebras で自動で作るものとして出てきたです。Dijkstra さんの述語変換子が元だと思うですが、確かめていないです。Hoare 論理との関係も見るです。
- Project Everest
  - 残した日: 2026-12-21
  - 出会った記事: https://www.microsoft.com/en-us/research/?p=570825
  - メモ: EverCrypt を掘ったときに、検証された HTTPS の通信の土台を作る、何年もの共同の企てとして出てきたです。HACL*、Vale、EverParse、EverCrypt がどう並ぶかの全体の地図になりそうです。

- 非展性(non-malleability)
  - 残した日: 2026-12-05
  - 出会った記事: https://eprint.iacr.org/1998/021
  - メモ: IND-CCA2 を掘ったときに、1998年の論文で識別不能性と比べられていた定義です。OAEP の証明の歴史(Shoup さん、Fujisaki さんたち)も一緒に見るです(HPKE を掘った回では見ていないです)。
- Ring-LWE
  - 残した日: 2026-12-14
  - 出会った記事: https://arxiv.org/abs/2105.03219
  - メモ: イデアル格子を掘ったときに、安全性の還元が Ideal-SVP からの一方向だけ、と書かれていたです。Lyubashevsky さんたちの2010年の論文は、eprint・iacr・Springer がどれも取れなかったです(eprint と iacr は 403、Springer はログインへの転送)。Module-LWE との違い(Module-SVP とは同じ難しさ)も見るです。
- BDD(Bounded Distance Decoding)
  - 残した日: 2026-12-14
  - 出会った記事: https://ar5iv.arxiv.org/html/1112.1564
  - メモ: unique-SVP を掘ったときに、Lyubashevsky さんと Micciancio さんの2009年の論文で、uSVP・GapSVP と帰着でつながる問題として出てきたです。帰着の向きと倍率は検索の要約でしか見ていないです。著者の PDF(cseweb.ucsd.edu/~daniele/papers/uSVP-BDD.pdf)は取得の道具で文字が取り出せなかったです。Liu さんたちの2006年の論文の頁 https://cseweb.ucsd.edu/~daniele/papers/BDD.html は取れたです。2026年11月の arXiv 2611.09497 にも BDD の NP 困難さが出てくるです。
- primal attack(LWE への)
  - 残した日: 2026-12-14
  - 出会った記事: https://ir.cwi.nl/pub/36238
  - メモ: unique-SVP を掘ったときに、LWE を uSVP に帰着して基底を簡約する攻撃として出てきたです。Kannan の埋め込み、2008年と2016年の見積もり(Gama-Nguyen と ADPS16)、BKZ も一緒に見るです。eprint と iacr は 403 が多いので、arXiv と CWI を当たるとよいです。
- private set intersection(PSI)
  - 残した日: 2026-12-28
  - 出会った記事: https://www.usenix.org/conference/usenixsecurity21/presentation/heinrich
  - メモ: AirDrop の検証レコードを掘ったときに、PrivateDrop が AirDrop の連絡先の照合を置き換える案として出てきたです。論文の PDF は文字が取り出せなかったです(tuprints は bot よけで拒まれ、eprint 2021/481 は 403)。
- hash-and-sign(格子の署名の)
  - 残した日: 2026-12-14
  - 出会った記事: https://ar5iv.arxiv.org/html/2009.12118
  - メモ: Fiat-Shamir with Aborts を掘ったときに、格子の署名のもう1つの作り方として違いを確かめたかった語です。Falcon(FN-DSA)と GPV の trapdoor も一緒に見るです。論文の書誌は Crossref の API(api.crossref.org/works/DOI)で取れるです。
