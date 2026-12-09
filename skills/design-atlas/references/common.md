# 全部の図に共通の決まり

design-atlas の12種類の図と2つの行列が共通で使う決まり。図ごとの決まりは、それぞれのファイル（`landscape.md` など）にある。節の見出しに「C4 の図だけ」とあるものは、Landscape、System Context、Container、Component、Dynamic、Deployment の6つの図にだけ当てはめる。通信の許可図と権限図は C4 の図ではないので、「C4 の図だけ」の節は当てはめず、それぞれのファイルの書式に従う。見出しに「通信の許可と権限だけ」とある節は、到達の行列、権限の行列、通信の許可図、権限図と、その差分に当てはめる。

## すべての図

### 1枚に1つの見方

- 1枚には、地図の1つの図の種類だけを描く。構造と流れ、型と値を1枚に混ぜない。
- 範囲は、カードの「範囲」に書いたものを1つだけにする。

### 根拠

- 図の中身は、コード、設定、README、IaC など、直接の根拠を読んで決める。名前や要約だけで決めない。
- 根拠は `file:line` で示す（例：`src/orders/application/payment-worker.ts:6`）。
- 確かめた事実と推論を分けて伝える。コードで確かめられなかったことは「推論」「未確認」と書く。
- 根拠の中で見つからない要素やつながりを、推測で足さない。

### 図が混みそうなときの対処

矢印がおおむね12本を超えたら、1枚に詰め込まずに減らすか分ける。12本は経験からの目安で、公式の数ではない。例えば、32本の矢印があるコンポーネント図は、見せたい関係の種類ごとに12本・10本・10本の3枚に分けると読めるようになる。

根拠にする公式の記述は、https://c4model.com/faq の「Does the C4 model scale?」。

- 「large diagrams are usually hard to interpret and comprehend because the cognitive load is too high」
- 「don't be afraid to split that single complex diagram into a larger number of simpler diagrams」
- 「each with a specific focus around a business area, functional area, functional grouping, bounded context, use case」
- 「The key is to ensure that each of the separate diagrams tells a different part of the same overall story」
- 「The trade-off here is that we lose the "big picture".」

減らし方と分け方は次のとおり。下の4つは、公式の分け方の例（業務の領域、機能、境界づけられたコンテキスト、ユースケース）を図の種類ごとに具体にしたもの。横断的関心事の扱いは、公式のページには書かれていない。

1. **横断的関心事は、注記して省くか、記号で示す。** ログ、認証、同期、設定、画面の外枠のように、ほぼすべての要素とつながる要素は、矢印を全部描くと図が読めなくなる。
   - 省く場合：要素ごと、またはその矢印を描かず、図の外の文に「〇〇は図のすべての要素が使う。図では省いた」と書く。
   - 記号で示す場合：その要素とつながる要素の名前の後に、同じ記号を付ける（例：「注文 ※認証」）。記号の意味は図の外の文に書く。独自の色や形は足さない。
2. **Landscape 図は、システムのグループごとに1枚にする。** グループは、同じ部門が持つ、同じ境界づけられたコンテキストの一部である、同じプロダクトの領域の機能を提供する、のどれかでそろえる。
3. **System Context 図は、ビジネスの機能ごとに1枚にできる。** 対象のシステムの1つの機能について、その機能に関わるつながりだけを描く。
4. **Container 図と Component 図は、断面（スライス）ごとに1枚にする。** 1つの機能、ユースケース、利用者の操作、機能の領域のどれかに絞る。「単位どうしのやり取り」「外のシステムとの通信」「画面の入口」のように、見せたい関係の種類で分けてもよい。

分けるときは、次を守る。

- 分けた図は、どれも同じ全体の話の別の一部にする。タイトルの範囲に「（1/3：単位どうしのやり取り）」のように、何枚目で何に絞ったかを書く。
- どの図にも描かなかった関係があれば、図の外の文で補う。
- 全体像が見えにくくなるので、全体を見せる1枚（要素だけで矢印を絞ったもの）が要るかを考え、要るなら一緒に出す。

Flowchart 図は、処理の区切り（「注文を取る」と「支払いを確かめる」など）で分ける。State Type 図は、ユースケースで分ける。通信の許可図は、外からの入口・中のやり取り・外への出口・端点1つのどれかで分ける（`network-access.md`）。権限図は、コンテナ1つ・リソース1つ・人と CI・AWS と Kubernetes のどれかで分ける（`permission.md`）。

### Mermaid の書き方

- 標準の Mermaid（mermaid.js でそのまま描ける形）で書く。フローチャートの要素は `<ID>@{ shape: <形>, label: "<ラベル>" }` の形（Mermaid v11.3 以降）で書く。
- 1行目にフロントマターの `title` を書く。タイトルは「<図の種類>: <範囲>」にする（`"State Type 図: 注文する - 注文（Order）"`）。`"` と `\` は `\"`、`\\` に直す。
- ID は英小文字、数字、`_` にする（`order_db`）。`-` や Mermaid の予約語（`end`、`graph`、`subgraph`、`class` など）を ID にしない。
- ラベルの改行は `<br/>` で書く。ラベルの中の `"` は `#quot;` にするか、言い換える。
- 字下げは2つの空白。枠（subgraph）の中は、さらに2つずつ下げる。
- 位置（座標）は書かない。ただし、図にすでに位置の行（`%% layout`）があれば残す（下の「位置の行」）。

### 位置の行（`%% layout`）

地図帳の HTML で flowchart の図とクラス図の箱を動かすと、人は「Mermaid をコピー」で、位置の行を含んだ Mermaid を得る（`html.md`）。位置の行は次の形のコメント行である。

```
  %% layout <ノードまたはクラスの ID> <x> <y>
```

- `<x>` と `<y>` は、箱の左上の位置（図の中の座標）。
- Mermaid は `%%` の行を読み飛ばすので、位置の行があっても、標準の Mermaid としてそのまま描ける。
- 埋め込み用の図（`assets/atlas-canvas.js`）は、位置の行がある箱をその位置に置き、位置の行が無い箱だけを自動で並べる。
- 位置の行は flowchart（`flowchart` / `graph`）の図と、クラス図（`classDiagram`。State Type 図と Example 図）で使う。クラス図では、クラスの ID（`class` の後ろに書いた名前）を書く。

位置の行がある図を作り直すときは、次を守る。人が手で決めた配置を、作り直しで崩さないため。

- 位置の行を消さずに残す。図の最後にまとめて置く。
- ノード（クラス）の ID を変えない。名前やラベルを直すときも、ID はそのままにする。ID が変わると、その箱の位置の行が使われなくなる。
- 図から消したノードの位置の行は消す。
- 新しく足したノードには、位置の行を書かない。位置の行が無いノードは自動で並ぶ。
- 位置の行を自分で作ったり、数を変えたりしない。位置は人がドラッグで決める。

### 出力の形

- 図ごとに1つのコードブロックにする。ふつうは ```` ```mermaid ```` にする。回答を表示する場所が ```` ```mermaid ```` を図として描いてしまい、コードをコピーできないときは、言語名のないコードブロック（```` ``` ```` だけ）にする。
- コードブロックの外に、根拠（`file:line`）、推論で決めたこと、描かなかったものを短く書く。C4 の図では、凡例も書く（下の「凡例」）。
- ファイルへの保存は、依頼されたときだけにする。

## 通信の許可と権限だけ：行列と図の順

通信の許可と権限は、行列を入口（答え）にし、図をその配置の説明にする。行列は「どの組が通るか、誰が何をできるか」を、通らない組とできない組も含めて抜けなく見せる。図は、そのうち Deployment 図にある通信や、コンテナが使う主体が、どの区切りのどのルールで許されているかを見せる。

- 出力の順は、行列 → 図にする。行列の後に、行列の根拠（マスごとのルールと `file:line`）、使われていない許可の候補を書き、その後に図を出す。
- 行列は Markdown の表で書く。Mermaid にしない。
- 図の矢印は、行列のマスから選ぶ。行列に無い矢印を図に足さない。
- 行列の書き方は、到達の行列が `network-access.md`、権限の行列が `permission.md` にある。

### マスの印

行列のマスは、次の印で書き始める。Markdown では色が使えないので、色に頼らず印で区別する。

| 印 | 到達の行列 | 権限の行列 |
| --- | --- | --- |
| `✔` | 通る。後にプロトコルとポートを書く | できる |
| `✔※` | 通るが、許可が広い。後にプロトコルとポートを書く | できるが、`*` による広い許可 |
| `✖` | 通らない。後に止めた関門を書く | 明示の拒否がある |
| `·` | 使わない | 許可が無い |
| `—` | 対象外（同じ端点どうし、外の端点どうし） | 使わない |

行列の後に、凡例を1行で書く（例は各ファイルの見本にある）。

### 使われていない許可の候補

行列の `✔` と `✔※` のマスごとに、そのマスを使うもの（到達の行列では Deployment 図とどれかの Dynamic 図の通信、権限の行列では Dynamic 図の手順とアプリのコードの呼び出し）があるかを確かめる。どれにも無いマスは、行列や図の中に印を足さず、図の外の文に「使われていない許可の候補（広すぎる許可の候補）」として、マスの位置、許したルールやポリシー、`file:line` と一緒に挙げる。Dynamic 図がまだ無いユースケースもあるので、コードだけでは使われていないと言い切れない。候補として伝え、消すかどうかはユーザーが決める。

### 差分

2つの版（git の2つのリビジョン、ブランチと main など）を比べるときは、版ごとに行列を作り、変わったマスだけを示す。図だけを見比べると、描いていない組の変化（通るようになった組）を見落とすため、差分も行列から作る。

版ごとの読み方:

- 作業中の版はそのまま読み、ほかの版は `git show <リビジョン>:<path>` か、別の作業ツリー（`git worktree add`）で読む。今のブランチを切り替えない。
- 根拠の `file:line` には、どの版のものかを添える（`main:infra/sg.tf:12`）。

印の決まり:

| 印 | 意味 | 前 → 後 |
| --- | --- | --- |
| `＋` | 新しく通る、新しくできる | `✖`・`·`・無い → `✔`・`✔※` |
| `−` | 通らなくなる、できなくなる | `✔`・`✔※` → `✖`・`·`・無い |
| `△` | 条件が変わる | `✔` のまま、または `✔※` のまま、ポート、`※` の有無、許したルールが変わる。`✔` と `✔※` のあいだの変化も含む。権限の行列では、拒否の有無が変わったときも含む |

- `✖` のまま止めた関門だけが変わったマスには、印を付けない。下の一覧の最後に「止める関門が変わった」として書く。守りの層が1つ減ったことに気づけるようにするため。
- `＋` と `△` には、新しく足した `✔※` があれば、図の外の文で広い許可の候補として伝える。

差分の行列の書き方:

- 表のタイトルは `<行列の名前>の差分: <範囲>（<前の版> → <後の版>）`。
- 行と列は、2つの版の行と列を合わせたものにする。後の版で足した端点・主体・リソースは名前の後に「（新規）」、消したものは「（削除）」と書く。
- 変わったマスには `<印> <後のマス>（前: <前のマス>）` と書く（`＋ ✔ TCP 6379（前: 無し）`）。変わらないマスは空にする。
- 表の後に、変わったマスの一覧を印の順（`＋`、`−`、`△`）に書く。1行は `<印> <行> → <列>: <後のマス>（前: <前のマス>）。<変えたルールと file:line>` にする。
- 変わったマスが無ければ、表を出さず「行列は変わらない」と書く。

差分の図（Mermaid）は、変わったマスだけを矢印にして描く。元の図の書式（`network-access.md`、`permission.md`）をそのまま使い、線と印だけを足す。

| 印 | 線 | ラベルの1行目 |
| --- | --- | --- |
| `＋` | 太線の矢印 `==>` | `＋ <プロトコルとポート、または操作>` |
| `−` | 点線の矢印 `-.->` | `− <前のプロトコルとポート、または操作>` |
| `△` | 実線の矢印 `-->` | `△ <後の値>（前: <前の値か、変わった点>）` |

- 線の色（`linkStyle`）や独自の class は足さない。印とラベルで区別する。Markdown の表と同じく、色は表示する場所（白黒の印刷、Mermaid を読み込む編集ツールなど）で消えることがあるが、線の種類（実線、点線、太線）と文字は残るため。
- 権限の差分の図では、点線が「拒否」と「できなくなる」の両方に使われる。ラベルの頭の印（`−`、または `＋ 拒否:`）で区別する。
- 端点・主体・リソースは、変わった矢印の両端だけを置く。足したものは名前の後に「＋新規」、消したものは「−削除」と書く。
- タイトルは `<図の名前>の差分: <範囲>（<前の版> → <後の版>）`。
- 変わったマスが12本を超えたら、元の図と同じ断面で分ける。

## C4 の図だけ：根拠にする公式の記述

図を描く前と、描いた後の確認で、次のページを根拠にする。要約や記憶で判断せず、迷ったらページを読み直す。

- 抽象化（要素の種類）: https://c4model.com/abstractions
  - ソフトウェアシステム: https://c4model.com/abstractions/software-system
  - コンテナ: https://c4model.com/abstractions/container
  - コンポーネント: https://c4model.com/abstractions/component
  - キューとトピック: https://c4model.com/abstractions/queues-and-topics
- 表記: https://c4model.com/diagrams/notation
- 確認の一覧: https://c4model.com/diagrams/checklist
- よくある質問: https://c4model.com/faq

C4 モデルは Simon Brown によるもの。c4model.com のページと見本の図は Creative Commons Attribution 4.0 International（CC BY 4.0、https://creativecommons.org/licenses/by/4.0/ ）で公開されている。このスキルの英語の引用は、上のそれぞれのページからのもので、日本語の説明はこのスキルの作者による要約と訳である。

### 要素の種類（abstractions）

- 人（Person）: 「people (actors, roles, personas, named individuals, etc) use the software systems that we build」。利用者、役割、担当者。
- ソフトウェアシステム（Software System）: 「the highest level of abstraction and describes something that delivers value to its users」。1つのチームが作り、所有し、責任を持つ単位。
- コンテナ（Container）: 「essentially a runtime boundary around some code that is being executed or some data that is being stored」。Docker のコンテナのことではない。公式の例は、サーバー側の Web アプリ、ブラウザで動く Web アプリ、デスクトップアプリ、モバイルアプリ、コンソールアプリ、サーバーレス関数、データベース、Blob やコンテンツの置き場、ファイルシステム、シェルスクリプト。
- コンポーネント（Component）: 「a grouping of related functionality encapsulated behind a well-defined interface」。単独では配置できない（「components are not separately deployable units」）。

データベースはコンテナとして描く。S3 や RDS のようなクラウドの置き場所もコンテナとして描く。キューやトピックは1つずつコンテナとして描き、メッセージ基盤（ブローカー）そのものをコンテナにしない（queues-and-topics のページ）。

### 表記（Notation）

図について:
- 「Every diagram should have a title describing the diagram type and scope」
- 「Every diagram should have a key/legend explaining the notation being used」
- 「Acronyms and abbreviations ... should be understandable by all audiences, or explained in the diagram key/legend」

要素について:
- 「The type of every element should be explicitly specified (e.g. Person, Software System, Container or Component)」
- 「Every element should have a short description」
- 「Every container and component should have a technology explicitly specified」

関係について:
- 「Every line should represent a unidirectional relationship」
- 「Every line should be labelled, the label being consistent with the direction and intent of the relationship」。「使う」のような一語のラベルは避ける。
- 「Relationships between containers (typically these represent inter-process communication) should have a technology/protocol explicitly labelled」

色は自由だが、図の中と図のあいだで一貫させる。

## C4 の図だけ：要素の種類を決める基準

迷いやすいのは、自分たちで動かしているが自分たちで作ってはいない部品と、通信を中継するサービス。

### 根拠にする公式の記述

- ソフトウェアシステム（https://c4model.com/abstractions/software-system ）: 「a software system is something a single software development team is building, owns」「can see the internal implementation details of」。「everything inside the boundary of a software system is deployed at the same time」とも書かれている。
- コンテナ（https://c4model.com/abstractions/container ）: 「A container is something that needs to be running in order for the overall software system to work.」。データベースの例として MySQL や MongoDB のような製品を挙げている。他者が作った製品でも、自分たちのシステムの一部として動かすならコンテナになる。
- 同じページの FAQ「Should data storage services be shown as software systems or containers?」: S3 のようなサービスは「external services that most of us don't own or run ourselves」だが、「you do have ownership and responsibility for the buckets you are using」なので「treat them as containers because they are an integral part of your software architecture」とする。決め手は、作ったのが誰かではなく、所有と責任が誰にあるか。
- 同じページの FAQ「Is a Java JAR, C# assembly, DLL, module, etc a container?」: 「Typically not.」「A container is a runtime construct, like an application」。
- ライブラリやフレームワーク（https://c4model.com/faq の「Using C4 to describe libraries, frameworks and SDKs?」）: C4 よりも UML のほうが向くとしている。
- デプロイメント図（https://c4model.com/diagrams/deployment ）: 「You may also want to include infrastructure nodes such as DNS services, load balancers, firewalls, etc.」。コンテナ図（https://c4model.com/diagrams/container ）は、クラスタやロードバランサーのような配置の細部を描かず、デプロイメント図に任せるとしている。

### 自分たちで動かす他者の製品

| 状況 | 描き方 |
| --- | --- |
| 別のプロセスとして自分たちが起動・設定・更新し、止まるとシステムが動かない（同じサーバーで動かす検索エンジン、音声合成のエンジン、AI の CLI など） | 対象のシステムのコンテナ。技術に製品名を書く（`[コンテナ: Elasticsearch]`） |
| 自分たちのプロセスの中にライブラリとして組み込む | 要素にしない。組み込んだコンテナやコンポーネントの技術に書く（`[コンテナ: Python, SQLite]`） |
| 別のチームや会社が動かし、自分たちは API を呼ぶだけ（SaaS、他部署のサーバー） | 外部のソフトウェアシステム |
| 他者が動かすサービスの中に、自分たちが所有するデータを置く（S3 のバケット、RDS のデータベース） | コンテナ（公式の FAQ のとおり） |
| 他者のサービスに、バックアップの控えだけを置く。止まってもシステムは動く | 外部のソフトウェアシステム。コンテナの定義は「needs to be running in order for the overall software system to work」なので、動くのに要らない控えの置き場はこれに当たらない（推論） |

自分たちで動かす部品をコンテナにすると、System Context 図には出てこない。System Context 図に出るのは、範囲の外の人とシステムだけ。

迷ったら、「止まったとき、誰が直すか」で決める。自分たちのチームが起動し直したり設定を直したりするなら、コンテナにする。他者に問い合わせるしかないなら、外部のシステムにする。これは公式の「owns」「ownership and responsibility」からの推論で、公式がこの言い方をしているわけではない。決めた理由は、図の外の文で伝える。

### 通信を中継するサービス（Cloudflare Tunnel、ngrok、リバースプロキシ、ロードバランサーなど）

- System Context 図、Container 図、Component 図、Dynamic 図には、要素として描かない。中継は、アプリケーションでもデータストアでもなく、配置の細部に当たるため。代わりに、関係の技術に書く（`"音声を送る<br/>[HTTPS, Cloudflare Tunnel 経由]"`）。
- Deployment 図では、インフラノードとして描く。公式がロードバランサーやファイアウォールをインフラノードの例に挙げているため。
- 例外: システムが中継サービスの API を自分で呼ぶ（トンネルを作る API を呼ぶなど）なら、その API を外部のソフトウェアシステムとして描く。
- 公式のページには、中継やトンネルについての記述は無い。上の決め方は、コンテナの定義とデプロイメント図の記述からの推論。決めた理由は、図の外の文で伝える。

## C4 の図だけ：Mermaid の書式

C4 の6つの図は、Mermaid のフローチャートで描く。

### 全体の並び

1. フロントマターの `title`
2. `flowchart LR`
3. 枠（subgraph）と、その中の要素。枠の外の要素は、枠の後に書く。枠の中は、子の枠を先に、要素を後に書く
4. 関係（矢印）
5. 枠の `class` と `classDef`
6. 要素の `class`（要素の ID の辞書順）と、使った種類の `classDef`

```mermaid
---
title: "コンテナ図: 注文システム"
---
flowchart LR
  subgraph order_system["注文システム [ソフトウェアシステム]"]
    web_app@{ shape: rounded, label: "Web アプリ<br/>[コンテナ: React]<br/>注文画面をブラウザに表示する" }
    api@{ shape: rounded, label: "API<br/>[コンテナ: Node.js]<br/>注文を受け付ける" }
    order_db@{ shape: cyl, label: "注文データベース<br/>[コンテナ: PostgreSQL]<br/>注文を保存する" }
  end
  customer@{ shape: stadium, label: "顧客<br/>[人]<br/>商品を注文する人" }
  payment@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カード決済を代行する" }
  customer -->|"商品を選んで注文する"| web_app
  web_app -->|"注文を送る<br/>[JSON/HTTPS]"| api
  api -->|"注文を読み書きする<br/>[SQL]"| order_db
  api -->|"支払いを依頼する<br/>[HTTPS]"| payment
  class order_system c4Boundary
  classDef c4Boundary fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
  class api c4Container
  class customer c4Person
  class order_db c4Database
  class payment c4ExternalSystem
  class web_app c4Container
  classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
  classDef c4Container fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Database fill:#438dd5,stroke:#3c7fc0,color:#ffffff
```

### 要素

`<ID>@{ shape: <形>, label: "<名前><br/>[<種類>: <技術>]<br/><説明>" }` の1行で書く。

- ラベルは「名前」「[種類: 技術]」「説明」の3行を `<br/>` でつなぐ。技術を持たない種類（人とソフトウェアシステム）は `[人]`、`[ソフトウェアシステム]` と書く。技術を持つ種類（コンテナ、コンポーネント、インフラノード）で技術が無ければ `[コンテナ]` のように書く。説明が空なら3行目を省く。
- 種類の行は、下の表の名前で正確に書く。
- 技術に `[` `]` や改行を入れない。

| 種類 | class | 書く種類の行 | 形（shape） | 技術 |
| --- | --- | --- | --- | --- |
| 人 | `c4Person` | `[人]` | `stadium` | 書かない |
| ソフトウェアシステム（対象、範囲の中） | `c4System` | `[ソフトウェアシステム]` | `rounded` | 書かない |
| ソフトウェアシステム（外部、範囲の外） | `c4ExternalSystem` | `[ソフトウェアシステム]` | `rounded` | 書かない |
| コンテナ | `c4Container` | `[コンテナ: 技術]` | `rounded` | 書く |
| コンテナ（データベース） | `c4Database` | `[コンテナ: 技術]` | `cyl` | 書く |
| コンテナ（キュー・トピック） | `c4Queue` | `[コンテナ: 技術]` | `h-cyl` | 書く |
| コンポーネント | `c4Component` | `[コンポーネント: 技術]` | `rounded` | 書く |
| インフラノード | `c4InfrastructureNode` | `[インフラノード: 技術]` | `rect` | 書く |

Container 図、Component 図、Deployment 図には「ソフトウェアシステム（対象）」を置かない。対象のシステムは枠（Deployment 図ではコンテナのインスタンス）として描き、ほかのシステムは、同じ組織のものでも `c4ExternalSystem` にする。Landscape 図では、範囲の中のシステムを `c4System`、範囲の外のシステムを `c4ExternalSystem` にする。

`classDef` の値は次のとおり。図で使った種類の分だけ、この順で書く。

```text
classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
classDef c4System fill:#1168bd,stroke:#0b4884,color:#ffffff
classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
classDef c4Container fill:#438dd5,stroke:#3c7fc0,color:#ffffff
classDef c4Database fill:#438dd5,stroke:#3c7fc0,color:#ffffff
classDef c4Queue fill:#438dd5,stroke:#3c7fc0,color:#ffffff
classDef c4Component fill:#85bbf0,stroke:#78a8d8,color:#000000
classDef c4InfrastructureNode fill:#ffffff,stroke:#444444,color:#000000
```

要素の `class` の行は、要素の ID の辞書順に1行ずつ書く（`class api c4Container`）。

### 枠（subgraph）

`subgraph <ID>["<ラベル>"]` から `end` まで。枠が表すものは図の種類で決まる。

| 図 | 枠が表すもの | ラベル | class |
| --- | --- | --- | --- |
| System Context 図 | 枠を作らない | - | - |
| Container 図 | ソフトウェアシステムの境界 | `名前 [ソフトウェアシステム]` | `c4Boundary`（破線） |
| Component 図 | ソフトウェアシステムとコンテナの境界 | 外側が `名前 [ソフトウェアシステム]`、内側が `名前 [コンテナ]` | `c4Boundary`（破線） |
| Dynamic 図 | 描く段階に合わせて、Container 図か Component 図と同じ | 同じ | 同じ |
| Landscape 図 | 範囲（会社、部門など）のグループ | `名前`（種類を付けない） | `c4Group`（点線） |
| Deployment 図 | デプロイメントノード（入れ子にできる） | `名前 [デプロイメントノード: 技術]` | `c4DeploymentNode`（実線） |

枠の後ろに `class <ID>[,<ID>...] <class>`（ID の辞書順）と、その classDef を1行書く。

```text
classDef c4Boundary fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
classDef c4Group fill:none,stroke:#444444,stroke-dasharray:2 4,color:#444444
classDef c4DeploymentNode fill:none,stroke:#444444,color:#444444
```

### 関係（矢印）

`<元の ID> -->|"<説明><br/>[<技術>]"| <先の ID>` の形にする。

- 技術は説明の次の行に `[HTTPS]` のように書く（c4model.com の見本の形）。技術が無ければ `-->|"<説明>"|` にする。
- 演算子は `-->` だけ。双方向の矢印、矢印の無い線、点線、太線は使わない。行きと帰りがあるなら、2本の矢印に分けて、それぞれに向きに合ったラベルを書く。
- 説明は矢印の向きに合わせ、元の要素を主語にして読める文にする（「注文を送る」「支払いを依頼する」）。「使う」「呼ぶ」の一語にしない。Notation の「Try to be as specific as possible with the label, ideally avoiding single words like, "Uses"」による。
- 1本の矢印には1つの目的だけを書く。目的を「と」や「、」で2つ以上つなげた長い文になるなら、矢印を分けるか、要素の分け方を見直す。目安として、説明は全角20文字程度に収める。
- 同じ2つの要素のあいだに逆向きの矢印を2本描くと、ツールによっては線とラベルが重なって読めなくなる。本当に2本要るかを見直す。

### 凡例

標準の Mermaid には、C4 の凡例を自動で出す仕組みが無い。Notation の「Every diagram should have a key/legend」を満たすため、図の外の文に、その図で使った種類の凡例を書く。

```text
凡例: 濃い青の楕円＝人、青の角丸＝対象のシステム、灰の角丸＝外部のシステム、
水色の角丸＝コンテナ、円柱＝データベース、薄い水色の角丸＝コンポーネント、
白の四角＝インフラノード、破線の枠＝境界、点線の枠＝グループ、実線の枠＝デプロイメントノード、
矢印＝一方向の関係（[ ] の中は技術やプロトコル）
```

使っていない種類は凡例から外す。公式の見本にあるブラウザ型・人型・フォルダ型のような形は使わず、上の表の形だけを使う。

## C4 の図だけ：確認の一覧（Review checklist）

描いた図を、https://c4model.com/diagrams/checklist の項目で1つずつ確かめる。「いいえ」があれば直してから出す。

一般:
- 図にタイトルがあるか（フロントマターの `title`）
- 図の種類が分かるか（タイトルの「〜図」）
- 図の範囲が分かるか（タイトルの「: 範囲」）
- 凡例があるか（図の外の文）

要素:
- すべての要素に名前があるか
- すべての要素の種類（抽象化の段階）が分かるか（種類の行と class）
- すべての要素が何をするか分かるか（説明の行）
- 当てはまる要素で、技術が分かるか（コンテナとコンポーネントの技術）
- 略語の意味が分かるか（分からない略語は名前か説明で言い換える）
- 色、形、アイコン、枠線、大きさの意味が分かるか（決まった class と形だけを使い、独自の色や形を足さない）

関係:
- すべての矢印に、関係の意図を表すラベルがあるか
- ラベルが矢印の向きに合っているか
- 当てはまる関係で、技術が分かるか（コンテナどうしのプロセス間通信にはプロトコルを書く）
- 略語、色、矢印の先、線の種類の意味が分かるか（`-->` だけを使う）

混み具合:
- 矢印がおおむね12本を超えていないか。超えるなら「図が混みそうなときの対処」で分けるか減らしたか
- 横断的関心事への矢印が図を埋めていないか
