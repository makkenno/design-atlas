---
name: design-atlas
description: 「構造と流れのズーム地図」（設計の地図帳）で、システムを C4 モデルの図からユースケース、関数の流れ、状態の型、値の例までズームしながら Mermaid の図にするスキル。C4 のシステムランドスケープ図、システムコンテキスト図、コンテナ図、コンポーネント図、ダイナミック図、デプロイメント図と、デプロイメント図からズームする到達の行列と通信の許可図（AWS のセキュリティグループ（SG）・ネットワーク ACL（NACL）、Kubernetes の NetworkPolicy）、権限の行列と権限図（AWS の IAM のロール・ポリシー・信頼関係、Kubernetes の RBAC・ServiceAccount）と、2つの版（git のリビジョン）のあいだの行列の差分と、SUDO モデリングのユースケース図、関数と型の流れの Flowchart 図、状態の型と遷移の State Type 図、具体的な値の Example 図を1つの地図にまとめ、どの図から描くか、次にどの図へズームするかを決めて描く。C4 のどの図を頼まれたときにも使う（「システムコンテキスト図を描いて」「コンテナ図」「コンポーネント図」「デプロイメント図」「ダイナミック図」「ランドスケープ図」「C4 で図にして」）。「どの図から描けばいいか」「ユースケースから型まで理解したい」「関数型のドメインを図で把握したい」「状態の型と遷移を図にしたい」「判別共用体（discriminated union）の状態を図にしたい」と言われたときにも使う。「SG の図」「セキュリティグループ」「NACL」「NetworkPolicy」「どこからどこへ通信できるか図にしたい」「通信の許可の図」「IAM の図」「IAM ロールとポリシーを図にしたい」「RBAC」「ServiceAccount の権限」「権限の図」「誰が何をできるか図にしたい」「どこからどこへ通るか一覧にしたい」「到達の行列」「権限の行列」「この PR で通信や権限がどう変わるか」と言われたときにも、Terraform、CDK、Kubernetes のマニフェスト、Helm から読んで描くために使う。Use this for any C4 model diagram (system landscape, system context, container, component, dynamic, deployment), for reachability matrices and network access diagrams (AWS security groups, NACLs, Kubernetes NetworkPolicy), permission matrices and permission diagrams (AWS IAM roles and policies, Kubernetes RBAC) read from IaC, for diffs of those matrices between two revisions, and for zooming from use cases down to function flows, state types and example values in Mermaid.
---

# 構造と流れのズーム地図（設計の地図帳）

## この地図が目指すもの

1枚の図に多くの見方を詰めず、C4 モデルのように段階を追ってズームしながら、システムを2つの方向から理解すること。1つは「どんな部品でできているか（構造）」、もう1つは「1つのユースケースで何が起きるか（流れ）」。2本の柱は State Type 図で合流し、最後に Example 図で具体的な値を見る。

もとにした考え方は次の3つ。

- C4 モデル（Simon Brown、https://c4model.com/ ）: 段階を追ってズームする構造の図。Landscape、System Context、Container、Component、Dynamic、Deployment の6つの図は、c4model.com の定義に沿って描く。
- SUDO モデリング（https://little-hand-s.notion.site/10-f79853f8e1e54f429e14ad9cecc87f35 ）: システム関連図、ユースケース図、ドメインモデル図、オブジェクト図の4つ。ここからユースケース図とオブジェクト図（このスキルでは Example 図）を取り入れた。
- 関数型ドメインモデリング（Scott Wlaschin『Domain Modeling Made Functional』 https://pragprog.com/titles/swdddf/domain-modeling-made-functional/ ）: 状態ごとに型を分け、状態を変える関数を型から型への変換として書く考え方。Flowchart 図と State Type 図のもとにした。

通信の許可図と権限図、その入口になる到達の行列と権限の行列は、C4 モデルにも上の2つにも無く、design-atlas が Deployment 図の先に足したものである。AWS と Kubernetes の公式ドキュメントの定義に沿って描く。行列と差分の形は、cyclonus、np-guard、rakkess の出力を参考にした（出典はそれぞれのファイルにある）。

## 地図

```mermaid
flowchart TB
  landscape@{ shape: rect, label: "Landscape 図" }
  context@{ shape: rect, label: "System Context 図" }
  container@{ shape: rect, label: "Container 図" }
  component@{ shape: rect, label: "Component 図" }
  deployment@{ shape: rect, label: "Deployment 図" }
  usecase@{ shape: rect, label: "Usecase 図" }
  dynamic@{ shape: rect, label: "Dynamic 図" }
  flow@{ shape: rect, label: "Flowchart 図" }
  state_type@{ shape: rect, label: "State Type 図" }
  example@{ shape: rect, label: "Example 図" }
  reachability@{ shape: rect, label: "到達の行列" }
  network_access@{ shape: rect, label: "通信の許可図" }
  permission_matrix@{ shape: rect, label: "権限の行列" }
  permission@{ shape: rect, label: "権限図" }
  landscape --> context
  context -->|"内部構成"| container
  container --> component
  container -->|"環境毎の差異表現"| deployment
  deployment -->|"通り道の許可"| reachability
  reachability -->|"配置の説明"| network_access
  deployment -->|"動く身元の権限"| permission_matrix
  permission_matrix -->|"配置の説明"| permission
  component --> state_type
  context -->|"ドメインの分析"| usecase
  usecase -->|"特定のユースケースの流れ"| dynamic
  dynamic --> flow
  flow --> state_type
  state_type -->|"具体的な値の例"| example
```

- 静的な構造の柱: Landscape 図 → System Context 図 → Container 図 → Component 図 → State Type 図。Container 図からは Deployment 図（環境ごとの違い）にも行く。Deployment 図からは、到達の行列（どの組が通るか）と権限の行列（誰が何をしてよいか）にズームし、その配置の説明として通信の許可図と権限図に進む。
- 流れの柱: System Context 図 →（ドメインの分析）Usecase 図 →（特定のユースケースの流れ）Dynamic 図 → Flowchart 図 → State Type 図。
- State Type 図 →（具体的な値の例）Example 図。

## どの図から描くか

1. 依頼が答えたい問いを、下の「図ごとのカード」の「答える問い」と照らして、最初の1枚を決める。迷ったら System Context 図から始める。
2. 1枚を描いたら、地図の矢印の先から次の1枚を選ぶ。「ユースケースから型まで」と言われたら、流れの柱を上から順に描く。
3. 流れの柱では、ズームのたびに範囲を1つに絞る。Usecase 図で1つのユースケースを選ぶ。Dynamic 図でその流れを描く。Flowchart 図で Dynamic 図の中の1つのコンポーネントを選ぶ。State Type 図で、そのユースケースが通る状態だけを描く。
4. State Type 図を描いたら、下の「図と図のあいだの検査」を行い、報告する。
5. 「持ってもよい」の欄があれば、Example 図で例を並べる。
6. 通信の許可や権限を問われたら、図より先に行列を出す（到達の行列 → 通信の許可図、権限の行列 → 権限図）。変更の前後（PR、2つのリビジョン）を問われたら、行列の差分を出し、要れば差分の図を描く。

## 図ごとのカード

### Landscape 図

- 答える問い: 会社や部門の範囲に、どんな人とシステムがあり、どうつながるか。
- ズームして来る図: なし（地図の始まり）。
- 範囲: 会社や部門などのグループ。
- 作り方の決まり: [references/landscape.md](references/landscape.md)。
- 出力の形: フローチャート。

### System Context 図

- 答える問い: 対象のシステムを誰が使い、どの外のシステムとつながるか。
- ズームして来る図: Landscape 図。
- 範囲: 対象のシステム1つ。
- 作り方の決まり: [references/system-context.md](references/system-context.md)。
- 出力の形: フローチャート。

### Container 図

- 答える問い: システムがどのアプリとデータストアでできていて、何で通信するか。
- ズームして来る図: System Context 図（内部構成）。
- 範囲: 対象のシステム1つ。
- 作り方の決まり: [references/container.md](references/container.md)。
- 出力の形: フローチャート。

### Component 図

- 答える問い: 1つのコンテナが、どんな責任を持つ部品に分かれるか。
- ズームして来る図: Container 図。
- 範囲: コンテナ1つ。
- 作り方の決まり: [references/component.md](references/component.md)。
- 出力の形: フローチャート。

### Deployment 図

- 答える問い: 1つの環境で、どの実行基盤に何を置くか。環境ごとに何が違うか。
- ズームして来る図: Container 図（環境毎の差異表現）。
- 範囲: 環境1つ。
- 作り方の決まり: [references/deployment.md](references/deployment.md)。
- 出力の形: フローチャート。

### 到達の行列

- 答える問い: 1つの環境で、どの送り元からどの宛先へ、どのプロトコルとポートの通信が通るか。通らない組は、どの関門（SG、NACL、NetworkPolicy）が止めたか。使われていない許可はどれか。
- ズームして来る図: Deployment 図（通り道の許可）。通信の許可の入口（答え）。
- 範囲: 環境1つ。AWS と Kubernetes は別の行列にする。
- 作り方の決まり: [references/network-access.md](references/network-access.md) の「到達の行列」。C4 の図ではなく、design-atlas が足したもの。
- 出力の形: Markdown の表。行は送り元、列は宛先、マスは `✔ TCP 443`、`✔※`（許可が広い）、`✖ 入り SG order-api`（止めた関門）、`—`（対象外）。2つの版を比べるときは、変わったマスだけに `＋`、`−`、`△` を付けた差分の表。

### 通信の許可図

- 答える問い: 到達の行列のうち Deployment 図にある通信は、どの区切りの、どのルール（SG、NACL、NetworkPolicy）で許されているか。
- ズームして来る図: 到達の行列（配置の説明）。
- 範囲: 環境1つ。AWS と Kubernetes は別の図にする。
- 作り方の決まり: [references/network-access.md](references/network-access.md)。C4 の図ではなく、design-atlas が足した図。
- 出力の形: フローチャート。破線の枠はルールが付く区切り（VPC、サブネット、Namespace）、箱は Deployment 図と同じ名前の端点、矢印は通る通信、点線は通らない通信。差分の図では、太線が新しく通る通信、点線が通らなくなる通信。

### 権限の行列

- 答える問い: 1つの環境で、どの主体（IAM ロール、ServiceAccount）が、どのリソースに、読む・書く・消す・管理するのどれをできるか。主体どうしで何が違うか。使われていない許可はどれか。
- ズームして来る図: Deployment 図（動く身元の権限）。権限の入口（答え）。
- 範囲: 環境1つの、コンテナ1つ（ほかの断面は作り方の決まりにある）。
- 作り方の決まり: [references/permission.md](references/permission.md) の「権限の行列」。C4 の図ではなく、design-atlas が足したもの。
- 出力の形: Markdown の表。行はリソース、列は主体ごとの読む・書く・消す・管理、マスは `✔`、`✔※`（`*` による広い許可）、`✖`（明示の拒否）、`·`（許可なし）。2つの版を比べるときは、変わったマスだけに `＋`、`−`、`△` を付けた差分の表。

### 権限図

- 答える問い: 権限の行列の主体は、どのコンテナのもので、誰がそのロールを引き受けられるか。どのポリシーや結び付けが許したか。
- ズームして来る図: 権限の行列（配置の説明）。
- 範囲: 環境1つの、コンテナ1つ（ほかの断面は作り方の決まりにある）。
- 作り方の決まり: [references/permission.md](references/permission.md)。C4 の図ではなく、design-atlas が足した図。
- 出力の形: フローチャート。破線の枠は主体を使うコンテナ、楕円は主体、箱はリソース、矢印は許可と引き受け、点線は明示の拒否。

### Usecase 図

- 答える問い: 人がこのシステムで何をするか。どのユースケースにズームするか。
- ズームして来る図: System Context 図（ドメインの分析）。
- 範囲: 対象のシステム1つ。大きければ、業務の領域ごとに1枚。
- 作り方の決まり: [references/usecase.md](references/usecase.md)。SUDO モデリングのユースケース図をもとにした。
- 出力の形: フローチャート。人は枠の外、ユースケースはシステムの枠の中、線は矢印の無い線。

### Dynamic 図

- 答える問い: 1つのユースケースで、どの要素がどの順でやり取りするか。
- ズームして来る図: Usecase 図（特定のユースケースの流れ）。
- 範囲: ユースケース1つ。
- 作り方の決まり: [references/dynamic.md](references/dynamic.md)。Flowchart 図へズームするなら、コンポーネントの段階で描く。
- 出力の形: フローチャート（番号付きの矢印）。

### Flowchart 図

- 答える問い: Dynamic 図の中の1つのコンポーネントで、どの関数がどの順で呼ばれ、関数のあいだをどの型が流れるか。
- ズームして来る図: Dynamic 図。
- 範囲: ユースケース1つの中の、コンポーネント1つの、まとまった処理1つ。
- 作り方の決まり: [references/flowchart.md](references/flowchart.md)。
- 出力の形: フローチャート。四角は関数、ひし形は分かれ道、円柱は保存、矢印の名前は型、失敗の道は点線。

### State Type 図

- 答える問い: そのユースケースが通る状態はどんな型で、どの関数が状態を変えるか。どの欄を必ず持ち、どの欄を持てないか。
- ズームして来る図: Flowchart 図（流れの柱）と Component 図（構造の柱）。
- 範囲: ユースケース1つが通る状態の型。
- 作り方の決まり: [references/state-type.md](references/state-type.md)。
- 出力の形: クラス図。箱は状態の型、点線の矢印は型を変える関数。

### Example 図

- 答える問い: 状態の型に、実際にどんな値が入るか。「持ってもよい」の欄が、どんな場合に有り、どんな場合に無いか。
- ズームして来る図: State Type 図（具体的な値の例）。
- 範囲: State Type 図の状態1つと、その例を作る前後の状態。
- 作り方の決まり: [references/example.md](references/example.md)。SUDO モデリングのオブジェクト図にあたる。
- 出力の形: クラス図。箱は値の例1つ。

## 全部の図に共通の決まり

詳しくは [references/common.md](references/common.md) にある。描く前に必ず読む。C4 の6つの図では、同じファイルの「C4 の図だけ」の節（公式の定義、要素の種類を決める基準、書式、確認の一覧）も読む。行列、通信の許可図、権限図では、「通信の許可と権限だけ」の節（行列と図の順、マスの印、使われていない許可の候補、差分）も読む。要点は次のとおり。

- 1枚に1つの見方だけを描く。構造と流れ、型と値を1枚に混ぜない。
- 矢印はおおむね12本までにする。超えるなら、範囲を絞るか図を分ける。C4 モデルの FAQ（https://c4model.com/faq の「Does the C4 model scale?」）も、大きな図は読みにくいので、ユースケースなどに絞った小さな図に分けるよう勧めている。12本は目安で、公式の数ではない。
- 図の中身は、コードを読んで決める。名前や要約だけで決めない。通信の許可図と権限図も、Terraform、CDK、マニフェストなどのコードから読み、動いている環境（`aws` コマンド、`kubectl`）からは読まない。根拠はコードの `file:line`（例：`src/orders/domain/transitions.ts:40`）で示す。
- 確かめた事実と推論を分けて伝える。コードで確かめられなかったことは「推論」「未確認」と書く。
- 図は、標準の Mermaid（mermaid.js でそのまま描ける形）で書く。到達の行列と権限の行列は Markdown の表で書き、図より先に出す。色に頼らず、`✔`、`✖`、`＋`、`−`、`△` などの印で区別する。
- 図ごとに1つのコードブロックにする。コードブロックの外に、根拠（`file:line`）、推論で決めたこと、描かなかったものを短く書く。C4 の図では凡例も書く。
- 回答を表示する場所が ```` ```mermaid ```` のコードブロックを図として描いてしまい、コードをコピーできないときは、言語名のないコードブロック（```` ``` ```` だけ）で出す。
- 図には位置（座標）を書かない。ただし、図にすでに位置の行（`%% layout <ノードの ID> <x> <y>`）があれば、作り直しても消さずに残し、ノードの ID を変えない。消したノードの位置の行は消す。新しいノードには位置の行を書かない（自動で並ぶ）。
- 地図帳を HTML にまとめるよう頼まれたら、[references/html.md](references/html.md) に従う。flowchart の図とクラス図（State Type 図と Example 図）は `<pre class="atlas-diagram">` に入れ、`assets/atlas-canvas.js` は、基本は jsDelivr の CDN からタグで版を固定した URL で読み、ネットにつながらない場所で開く HTML では HTML の隣に写して読む。人は箱をドラッグで動かし、位置の行を含んだ Mermaid をコピーできる。到達の行列と権限の行列は HTML の表にする。
- 決まりは言語を問わない。見本と例は TypeScript と zod で示している。ほかの言語では、型と関数の名前をその言語のもの（直和型、sealed class、enum と構造体など）に読み替える。

## 図と図のあいだの検査

State Type 図を描いたら、次の4つを確かめて報告する。見つけたものは、コードの `file:line` と一緒に伝える。直すかどうかはユーザーが決める。

1. **型では許されるのに、どこからも呼ばれない遷移。** 遷移の関数の引数の型から描ける矢印を全部挙げ、それぞれを呼ぶ場所をコードで探す。呼ぶ場所が無い矢印は、引数の型を狭められる候補として報告する。例えば `cancelOrder(order: PendingOrder | AuthorizingOrder)` なのに、呼ぶ場所がどれも `PendingOrder` しか渡さないなら、authorizing → cancelled は型の上でだけ書ける遷移になる。同じ型を受け取る関数（`deleteOrder(order: DeletedOrder | ...)`）があると、deleted → deleted のような意味の無い遷移も書けてしまう。逆に、呼ぶ場所があるのに図に無い矢印は、図に足す。
2. **どこからも行けない状態と、出られない状態。** 入ってくる矢印も作る関数も無い状態と、出ていく矢印の無い状態を挙げる。出られない状態が、終わりの状態として意図したものかを確かめる。ほかのユースケースで出入りするなら、そのユースケースと関数の名前を書く。
3. **「持ってもよい」の欄が、実は2種類の状態をまとめているもの。** `name?: 型` や `name: 型 | null` の欄について、有る場合と無い場合を作る関数をそれぞれ探す。作る道が分かれていれば、2種類の状態をまとめている候補として報告し、Example 図で例を並べる。例えば pending の `lastTriedAt` と `lastError` は、`placeOrder` で作ると無く、`retryLater` で戻ると有る。「まだ試していない注文」と「再試行を待つ注文」が1つの型にまとまっている。
4. **地図の抜け。** Usecase 図のユースケースごとに、Dynamic 図があるかを確かめる。無いユースケースを挙げる。

## 見本

架空のネットショップの「注文する」ユースケースを、System Context 図から Example 図まで描いた見本が [references/sample-online-shop.md](references/sample-online-shop.md) にある。見本の根拠にした架空のコードは `references/sample/src/orders/` に、図の Mermaid は `references/examples/` にある。到達の行列・通信の許可図と、権限の行列・権限図の見本（架空の注文システム、AWS と Kubernetes のそれぞれ）と、到達の行列の差分の見本（AWS）は、`references/network-access.md`、`references/permission.md` と `references/examples/` にある。地図帳の HTML の見本は `assets/atlas-example.html` にある。
