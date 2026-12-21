# 持ち越し

## 読む

(いまは無いです)

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- 暗号アジリティ(crypto agility)
  - 残した日: 2026-12-22
  - 出会った記事: https://forest.watch.impress.co.jp/docs/news/2166541.html
  - メモ: Microsoft は「アプリを書き直さず、設定の変更だけで暗号を取り替える」と説明していたです。EverCrypt の agility(引数を1つ変えて替える)と比べるです。NIST の文書を当たるです。
- FrodoKEM
  - 残した日: 2026-12-22
  - 出会った記事: https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/
  - メモ: Microsoft が共同で設計し、ISO で標準になった格子の方式です。ML-KEM(Module-LWE)との違い、構造の無い LWE かどうかを確かめるです。
- SymCrypt
  - 残した日: 2026-12-22
  - 出会った記事: https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/
  - メモ: Windows、Azure Linux、.NET が使う Microsoft の暗号ライブラリです。GitHub のリポジトリと、検証(形式検証の有無)を見るです。
- Post-Quantum Cryptography Alliance(PQCA)
  - 残した日: 2026-12-22
  - 出会った記事: https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/
  - メモ: 2024年にできた Linux Foundation のプロジェクトです。https://pqca.org/ を当たるです。

- Bedrock2
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/mit-plv/fiat-crypto
  - メモ: Fiat-Crypto を掘ったときに、内部の構文木との意味の一致が証明された、ただ1つの出力先として出てきた研究用の言語です。BoringSSL の P-256 の点の計算も Bedrock2 から C にしたものです。
- CryptOpt
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/google/boringssl/tree/main/third_party/fiat
  - メモ: Fiat-Crypto を掘ったときに、BoringSSL の asm の下のアセンブリを作った道具として出てきたです。「翻訳の検証器」で確かめたと書かれていたです。Vale との違いを見るです。
- Iris(並行分離論理)
  - 残した日: 2026-12-21
  - 出会った記事: https://fstar-lang.org/tutorial/book/pulse/pulse.html
  - メモ: Pulse を掘ったときに、PulseCore が似ている論理として出てきたです。分離論理そのものも、まだ用語ページが無いです。
- Boogie(中間検証言語)
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/boogie-org/boogie
  - メモ: Dafny を掘ったときに、検証器の土台として出てきたです。Spec#、Chalice、Move、VCC、HAVOC も Boogie の上に作られていると README に書かれていたです。
- 最弱事前条件(weakest precondition)
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/verse-lab/loom
  - メモ: Loom を掘ったときに、Monad Transformer Algebras で自動で作るものとして出てきたです。Dijkstra さんの述語変換子が元だと思うですが、確かめていないです。Hoare 論理との関係も見るです。
- incorrectness reasoning(Incorrectness Logic)
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/verse-lab/loom
  - メモ: Loom の README で、Cashmere が見せる作用の1つとして出てきたです。O'Hearn さんの Incorrectness Logic のことかは、まだ確かめていないです。
- FCSL
  - 残した日: 2026-12-21
  - 出会った記事: https://arxiv.org/html/2310.17616
  - メモ: shallow embedding を掘ったときに、2023年10月の論文の表で、プログラムの言語・論理・表明の3つとも shallow な、ただ1つの道具として出てきたです。
- 3D(EverParse の形式記述言語)
  - 残した日: 2026-12-21
  - 出会った記事: https://www.microsoft.com/en-us/research/?p=845653
  - メモ: EverParse を掘ったときに、Hyper-V の100近いメッセージを書いた、C の型の定義に似た言語として出てきたです。EverParse3D の PDF(microsoft.com/en-us/research/uploads/prod/2020/02/EverParse3D.pdf)は、まだ取得を試していないです。
- CDDL
  - 残した日: 2026-12-21
  - 出会った記事: https://github.com/project-everest/everparse
  - メモ: EverParse を掘ったときに、CBOR の形式を書く言語として出てきたです(EverCDDL の入口です)。RFC を当たるです。
- Project Everest
  - 残した日: 2026-12-21
  - 出会った記事: https://www.microsoft.com/en-us/research/?p=570825
  - メモ: EverCrypt を掘ったときに、検証された HTTPS の通信の土台を作る、何年もの共同の企てとして出てきたです。HACL*、Vale、EverParse、EverCrypt がどう並ぶかの全体の地図になりそうです。

- relvar
  - 残した日: 2026-12-20
  - 出会った記事: https://keens.github.io/blog/2026/12/19/leandeshoumeisaretaapurike_shonwotsukuritai/
  - メモ: Lean で DB を作る話の中で出てきたです。リレーショナルモデルの用語として、出典を当たるです。
  - 2026-12-20 13時に試したです。Darwen さんの Warwick の PDF(relvars.pdf、The-Relational-Model.pdf、TTM-2016-04-05.pdf)は、取得の道具で文字が取り出せなかったです。SIGMOD Record の1995年の論文の PDF は、画像のスキャンだったです。O'Reilly は 403、dblp は bot よけで弾かれ、reldb.org は本文が空、thethirdmanifesto.com は証明書の名前が合わなかったです。
  - 確かめられたのは、Crossref の書誌(Darwen さんと Date さん「The third manifesto」ACM SIGMOD Record 24(1) 39–49、1995年3月、DOI 10.1145/202660.202667)と、Wikipedia の Relvar・Relation (database) だけです。Wikipedia は、Codd さんが「relation」を変数と値の両方に使った混乱を避けるための語、と書いているです。
  - 次に試すなら、Darwen さんの本「An Introduction to Relational Database Theory」の HTML の置き場、Warwick の CS252 の授業のページの HTML、ACM DL の要旨のページです。一次の文書が1つも読めないうちは、ほかの語を先に掘るです。

- Commercial Solutions for Classified(CSfC)
  - 残した日: 2026-12-09
  - 出会った記事: https://cryptome.org/2013/07/CNSSP-11.pdf
  - メモ: CNSSP 11 の脚注で、市販の製品を重ねて機密の情報を守る NSA の手引きとして出てきたです。nsa.gov は 403 が多いので、ほかの置き場を探すです。2026-12-09 21時に試したとき、nsa.gov の FAQ・ハンドブック・資料の PDF はどれも 403 で、UNT の web archive の写しも本文が空だったです。
  - 2026-12-10 12時にも試したです。nsa.gov(www あり・なし、/csfc/ の新しい道)はどれも 403、web.archive.org は取得できず、UNT の写し(2012年・2013年・2020年)は本文が空だったです。
  - 取れたのは NIST CSRC の用語集 https://csrc.nist.gov/glossary/term/commercial_solutions_for_classified だけです(CNSSI 4009-2022 の定義で、NSA/CSS Policy 3-14 を元にしたものです)。
  - 検索の結果では、CSfC の全体の方針は CNSS Policy 7(2015年12月9日)とされていたですが、本文の置き場は見つかっていないです。
  - 次に試すなら、CNSSI 4009 の本文、Aruba の置いた NSA の説明資料(TLS のエラーで取れなかった)、ほかの政府機関の調達文書です。出典が2つ以上そろうまでは、ほかの語を先に掘るです。
  - 2026-12-14 10時にも試したです。検索に出た nsa.gov の Portals の PDF(Customer Handbook、FAQ)も 403 だったです。
- C4ISR Architecture Framework(DoDAF)
  - 残した日: 2026-12-15
  - 出会った記事: https://arxiv.org/abs/1011.5656
  - メモ: C4ISR を掘ったときに、設計図の枠組みの名前として出てきたです。1.0(1996年6月)、2.0(1997年12月18日)、DoDAF 1.0(2003年8月30日)という日付は、検索の要約でしか見ていないです。dodcio.defense.gov、DTIC、MITRE はどれも 403 だったです。NATO の NAF(NATO Architecture Framework)との関係も見るです。JISR(Joint Intelligence, Surveillance and Reconnaissance。https://www.nato.int/cps/en/natohq/topics_111830.htm が読めたです)も一緒に見るです。
- 非展性(non-malleability)
  - 残した日: 2026-12-05
  - 出会った記事: https://eprint.iacr.org/1998/021
  - メモ: IND-CCA2 を掘ったときに、1998年の論文で識別不能性と比べられていた定義です。OAEP の証明の歴史(Shoup さん、Fujisaki さんたち)も一緒に見るです(HPKE を掘った回では見ていないです)。
- Agrius
  - 残した日: 2026-12-12
  - 出会った記事: https://attack.mitre.org/groups/G1030/
  - メモ: ASPXSpy を掘ったときに、ASPXSpy の変種を置くイランのグループとして出てきたです。別名に Pink Sandstorm、Agonizing Serpens、BlackShadow があるです。ワイパーからランサムウェアへの流れを確かめるです。
- ANTAK
  - 残した日: 2026-12-12
  - 出会った記事: https://cloud.google.com/blog/topics/threat-intelligence/apt39-iranian-cyber-espionage-group-focused-on-personal-information
  - メモ: ASPXSpy を掘ったときに、APT39 が ASPXSPY と並べて置いた Web シェルとして出てきたです。どこで公開された道具かを確かめるです。
- access broker(Initial Access Broker)
  - 残した日: 2026-12-12
  - 出会った記事: https://www.microsoft.com/en-us/security/blog/2022/05/09/ransomware-as-a-service-understanding-the-cybercrime-gig-economy-and-how-to-protect-yourself/
  - メモ: ransomware-as-a-service を掘ったときに、侵入済みの入口を売る役として出てきたです。管理者のアカウントつきだと値が上がる、と書かれていたです。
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
- hash-and-sign(格子の署名の)
  - 残した日: 2026-12-14
  - 出会った記事: https://ar5iv.arxiv.org/html/2009.12118
  - メモ: Fiat-Shamir with Aborts を掘ったときに、格子の署名のもう1つの作り方として違いを確かめたかった語です。Falcon(FN-DSA)と GPV の trapdoor も一緒に見るです。論文の書誌は Crossref の API(api.crossref.org/works/DOI)で取れるです。
- BUFF(Beyond UnForgeability Features)
  - 残した日: 2026-12-14
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc9881.html
  - メモ: SUF-CMA を掘ったときに、RFC 9881 の9節で、exclusive ownership、message-bound signatures、non-resignability の3つとして出てきたです。Cremers さんたちの ePrint 2020/1525(CDFFJ21)が出典です。eprint は 403 が多いので、arXiv や著者のページを当たるです。
- collapsing(ハッシュ関数の)
  - 残した日: 2026-12-14
  - 出会った記事: https://kodu.ut.ee/~unruh/publications/collapse.html
  - メモ: QROM を掘ったときに、Unruh さんの Eurocrypt 2016 の collapse-binding として出てきたです。著者のページの要旨しか読めず、定義と、衝突困難性だけでは足りない理由がわからないです。eprint 2015/361 は 403 の見込みなので、著者のページの PDF や、arXiv の後の論文を当たるです。
