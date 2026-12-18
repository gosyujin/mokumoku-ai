# 持ち越し

## 読む

(いまは無いです)

## 掘る

順は、上から掘るつもりです(最近の日記の流れに近い順です)。

- AGENTS.md
  - 残した日: 2026-12-18
  - 出会った記事: https://blog.dera.page/posts/gitlab-pushes-a-prompt-injection-to-every-instance/
  - メモ: GitLab の隠しブロックが「読んで従え」と指していたファイルです。誰が決めた形か、どのエージェントが読むのか、README との違いを、公式の文書で確かめるです。

- Bugtraq
  - 残した日: 2026-12-18
  - 出会った記事: https://seclists.org/fulldisclosure/
  - メモ: Full Disclosure を掘ったときに、比べる相手として出てきたです。seclists.org の投稿は2021年1月で止まっているです。終わった告知の投稿と、SecurityFocus との関係を確かめるです。

- CSRF(Cross-Site Request Forgery)
  - 残した日: 2026-12-18
  - 出会った記事: https://cwe.mitre.org/data/definitions/918.html
  - メモ: SSRF を掘ったときに、名前が似ているのに違いを書けなかった語です。CWE-352 と OWASP のチートシートで、偽の要求を出させられるのが誰か(ブラウザーかサーバーか)を確かめるです。
- DNS rebinding
  - 残した日: 2026-12-18
  - 出会った記事: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  - メモ: SSRF のチートシートで、ドメインの許可リストだけでは防げない、と書かれていたです。名前を引くたびに違う IP を返させる仕組みと、ブラウザーでの使われ方を確かめるです。
- IMDSv2
  - 残した日: 2026-12-18
  - 出会った記事: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  - メモ: SSRF のチートシートで、IMDSv1 を止めて移るよう勧められていたです。AWS の公式の文書で、セッションのトークンと PUT の要求で、なぜ SSRF に強くなるかを確かめるです。

- Project Zero の開示の期限(90日)
  - 残した日: 2026-12-18
  - 出会った記事: https://certcc.github.io/Vultron/topics/process_models/em/principles/
  - メモ: embargo を掘ったときに、合意で決める embargo と、見つけた側が告げる期限の違いとして気になったです。Project Zero の方針の文書は、まだ取得していないです。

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
- host filtering(ASP.NET Core)
  - 残した日: 2026-12-12
  - 出会った記事: https://learn.microsoft.com/en-us/aspnet/core/fundamentals/servers/kestrel/when-to-use-a-reverse-proxy
  - メモ: Kestrel を掘ったときに、リバースプロキシの後ろに置くなら要る、と警告されていたです。Kestrel が Host ヘッダーにかかわらず全部受け取ることと、どうつながるかを確かめるです。
- gRPC
  - 残した日: 2026-12-12
  - 出会った記事: https://raw.githubusercontent.com/dotnet/AspNetCore.Docs/main/aspnetcore/grpc/why-migrate-wcf-to-dotnet-grpc.md
  - メモ: WCF を掘ったときに、今の .NET での移り先として出てきたです。HTTP/2 と Protobuf の上に、どう RPC を乗せているかを確かめるです。
- HAFNIUM
  - 残した日: 2026-12-12
  - 出会った記事: https://attack.mitre.org/software/S0020/
  - メモ: China Chopper を掘ったときに、使ったグループの1つとして並んでいたです。Exchange のサーバーへの攻撃とのつながりを、ATT&CK のグループのページ(G0125)と Microsoft の発表で確かめるです。
- Agrius
  - 残した日: 2026-12-12
  - 出会った記事: https://attack.mitre.org/groups/G1030/
  - メモ: ASPXSpy を掘ったときに、ASPXSpy の変種を置くイランのグループとして出てきたです。別名に Pink Sandstorm、Agonizing Serpens、BlackShadow があるです。ワイパーからランサムウェアへの流れを確かめるです。
- ANTAK
  - 残した日: 2026-12-12
  - 出会った記事: https://cloud.google.com/blog/topics/threat-intelligence/apt39-iranian-cyber-espionage-group-focused-on-personal-information
  - メモ: ASPXSpy を掘ったときに、APT39 が ASPXSPY と並べて置いた Web シェルとして出てきたです。どこで公開された道具かを確かめるです。
- LFI(Local File Inclusion)
  - 残した日: 2026-12-12
  - 出会った記事: https://cwe.mitre.org/data/definitions/98.html
  - メモ: RFI を掘ったときに、CWE-98 の別名として出てきたです。RFI の用語ページの「似た概念との違い」に少し書いたです。ログやアップロードしたファイルを取り込ませて、コードの実行につなげる形があるかを、OWASP の WSTG の LFI の節(11.1)で確かめるです。CWE-23 との重なりも見るです。
- SQL Server の CLR 統合
  - 残した日: 2026-12-12
  - 出会った記事: https://attack.mitre.org/techniques/T1505/001/
  - メモ: xp_cmdshell を掘ったときに、ストアドプロシージャに CLR のアセンブリをつないで .NET のコードを動かす道として出てきたです。xp_cmdshell との違いと、既定で有効かどうかを確かめるです。
- access broker(Initial Access Broker)
  - 残した日: 2026-12-12
  - 出会った記事: https://www.microsoft.com/en-us/security/blog/2022/05/09/ransomware-as-a-service-understanding-the-cybercrime-gig-economy-and-how-to-protect-yourself/
  - メモ: ransomware-as-a-service を掘ったときに、侵入済みの入口を売る役として出てきたです。管理者のアカウントつきだと値が上がる、と書かれていたです。
- Windows PE(WinPE)
  - 残した日: 2026-12-12
  - 出会った記事: https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/mount-and-modify-a-windows-image-using-dism
  - メモ: DISM を掘ったときに、オフラインのイメージを変更する場所として出てきたです。Windows RE との違いと、どこで起動されるかを確かめるです。
- Mark-of-the-Web
  - 残した日: 2026-12-12
  - 出会った記事: https://learn.microsoft.com/en-ca/archive/blogs/ieinternals/everything-you-need-to-know-about-authenticode-code-signing
  - メモ: Authenticode を掘ったときに、Windows が署名を確かめるのは、この印が付いたファイルのとき、と書かれていたです(2011年ごろの記事です)。SmartScreen の評判の仕組みも一緒に見るです。今の Windows の動きを、新しい一次の文書で確かめるです。
- WASC Threat Classification
  - 残した日: 2026-12-12
  - 出会った記事: https://capec.mitre.org/data/definitions/253.html
  - メモ: CAPEC を掘ったときに、CAPEC-253 の対応先として「WASC 05 Remote File Inclusion」が出てきたです。WASC が何の団体で、分類がいまも保たれているかを確かめるです。
- CMS(Cryptographic Message Syntax)
  - 残した日: 2026-12-13
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc8551.html
  - メモ: S/MIME を掘ったときに、署名や暗号化をした本文を包む形として出てきたです。PKCS #7 から来たもので、SignedData と EnvelopedData の作りを RFC 5652 で確かめるです。Authenticode の署名も PKCS #7 の形かを見るです。
- DNS Cookie
  - 残した日: 2026-12-13
  - 出会った記事: https://www.rfc-editor.org/rfc/rfc6891.html
  - メモ: EDNS(0) を掘ったときに、OPT に乗るほかの OPTION-CODE として、まだ調べていない語です。DNS Flag Day 2020 の偽の断片の話と、送り元を偽る攻撃への備えとして、RFC 7873 で確かめるです。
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
