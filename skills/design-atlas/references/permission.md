# 権限の行列と権限図の描き方

共通の決まりは `common.md` の「すべての図」と「通信の許可と権限だけ」にある。

## この行列と図が目指すもの

1つの環境で、誰（主体）がどのリソースに何をしてよいかを、ポリシーの設定から読み取って伝えること。Deployment 図で「どこで何が動くか」を見たあと、動いているコンテナがどの身元で、何を許されているかを見るためにズームする。

伝え方は2段にする。

1. 権限の行列（入口、答え）: リソースと主体のすべての組について、読む・書く・消す・管理するのどれができるかを表にする。主体どうしを横に並べて比べられ、「消せる」「管理できる」が列で拾える。
2. 権限図（配置の説明）: 主体がどのコンテナのものか、誰がそのロールを引き受けるか、どのポリシーや結び付けが許したかを矢印で見せる。

出力の順は、行列 → 図にする。2つの版を比べるときは、行列の差分を作る（下の「差分」）。

この図は C4 モデルの図ではない。c4model.com には無く、design-atlas が Deployment 図の先に足した図である。C4 の確認の一覧（`common.md` の「C4 の図だけ」）は当てはめない。コンテナの名前は Deployment 図にそろえるが、書式はこのファイルの決まりに従う。

扱う仕組みは次の2つ。

- AWS の IAM: IAM ロールに付く許可のポリシー（何をしてよいか）と、信頼ポリシー（誰がそのロールを引き受けてよいか）。S3 のバケットポリシーのような、リソースに付くポリシーも含む。
- Kubernetes の RBAC: ServiceAccount などの主体に、RoleBinding・ClusterRoleBinding で Role・ClusterRole を結び付けて、Kubernetes の API のリソースへの操作を許す。

## 根拠にする公式の記述

- IAM ロール（https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html ）: 「The permissions policy grants the user of the role the needed permissions to carry out the intended tasks on the resource. The trust policy specifies which trusted account members are allowed to assume the role.」
- ポリシーの評価（https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html ）: 「If an action is allowed by an identity-based policy, a resource-based policy, or both, then AWS allows the action. An explicit deny in either of these policies overrides the allow.」
- ECS のタスクロール（https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html ）: 「This role allows your application code (running in the container) to use other AWS services.」
- ECS のタスク実行ロール（https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_execution_IAM_role.html ）: 「The task execution role grants the Amazon ECS container and Fargate agents permission to make AWS API calls on your behalf.」
- EKS の ServiceAccount 用の IAM ロール（https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html 、https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html ）: ServiceAccount に `eks.amazonaws.com/role-arn` の注釈を付け、IAM ロールと結び付ける。
- RBAC（https://kubernetes.io/docs/reference/access-authn-authz/rbac/ ）:
  - 「Permissions are purely additive (there are no "deny" rules).」
  - 「A Role always sets permissions within a particular namespace」
  - 「A RoleBinding grants permissions within a specific namespace whereas a ClusterRoleBinding grants that access cluster-wide.」
- ServiceAccount（https://kubernetes.io/docs/concepts/security/service-accounts/ ）: 「A service account is a type of non-human account that, in Kubernetes, provides a distinct identity in a Kubernetes cluster.」

英語の引用はそれぞれのページからのもので、日本語の説明はこのスキルの作者による要約と訳である。

## 何を描き、何を描かないか

描くもの:

- 主体。コンテナのインスタンスが使う IAM ロールと ServiceAccount。どのコンテナのものかが分かるように、Deployment 図のコンテナのインスタンスの枠の中に置く。
- 信頼する主体。ロールを引き受けてよいもの（`ecs-tasks.amazonaws.com` のような AWS のサービス、ServiceAccount、CI の主体、別のアカウント）。
- リソース。主体が操作してよいもの（S3 のバケット、シークレット、キュー、ConfigMap、Secret など）。
- 許可。主体からリソースへの矢印1本に、操作と、許したポリシーを書く。
- 明示の拒否（AWS だけ）。点線の矢印で描く。
- 引き受け。信頼する主体からロールへの矢印。

描かないもの:

- 組織のサービスコントロールポリシー（SCP）、アクセス許可の境界、セッションポリシー。コードにあれば、図の外の文に「上限を絞るものがある」と名前と `file:line` を書く。
- サービスにひも付いたロール（service-linked role）と、Kubernetes の `system:` で始まる既定のロールと結び付け。
- 人と CI の権限。アプリの権限とは別の断面として、別の図に描く（下の「断面で分ける決まり」）。

## AWS と Kubernetes の対応

| 図の部品 | AWS（IAM） | Kubernetes（RBAC） |
| --- | --- | --- |
| 主体 | IAM ロール（ECS のタスクロールとタスク実行ロール、Lambda の実行ロール、EC2 のインスタンスプロファイルのロール） | ServiceAccount（人なら User、Group） |
| コンテナとの結び付き | タスク定義の `taskRoleArn`、`executionRoleArn` など | Pod の `spec.serviceAccountName` |
| 許可の中身 | 許可のポリシー（`Action`、`Resource`、`Condition`） | Role・ClusterRole の `rules`（`apiGroups`、`resources`、`resourceNames`、`verbs`） |
| 許可と主体の結び付け | ロールに付けたポリシー（インライン、カスタマー管理、AWS 管理） | RoleBinding・ClusterRoleBinding の `subjects` と `roleRef` |
| リソースの側の許可 | バケットポリシー、キーポリシーなど | 無い |
| 拒否 | `Effect: Deny` が許可より優先 | 無い（許可を足し合わせる） |
| 引き受け | 信頼ポリシーの `Principal` と `sts:AssumeRole` など | 無い。EKS では ServiceAccount が IAM ロールを引き受ける（`sts:AssumeRoleWithWebIdentity`） |
| 範囲 | アカウント、リソースの ARN | Namespace（Role、RoleBinding）か、クラスタ全体（ClusterRoleBinding） |

## コードの読み方

動いている環境（`aws` コマンド、`kubectl`）からは読まない。コードとマニフェストだけを根拠にし、根拠は `file:line` で示す。Helm のチャートは、`values.yaml` とテンプレートを読むか、手元で `helm template` を実行して出したマニフェストを読む。

### Terraform

| 設定 | 図のどこか |
| --- | --- |
| `aws_iam_role` | 主体。`assume_role_policy` の `Principal` が信頼する主体 |
| `aws_iam_role_policy`、`aws_iam_policy` と `aws_iam_role_policy_attachment`、`aws_iam_policy_document` | 主体からリソースへの矢印。`actions` が操作、`resources` が矢印の先、`condition` は図の外の文 |
| `managed_policy_arns`、AWS 管理ポリシーの ARN | 矢印のラベルの `[AWS 管理ポリシー: 名前]` |
| `aws_s3_bucket_policy`、`aws_kms_key` の `policy` など | リソースの側の許可。主体が自分たちのロールなら、その主体からの矢印にする |
| `effect = "Deny"` | 点線の矢印 |
| `aws_ecs_task_definition` の `task_role_arn`、`execution_role_arn` | どのコンテナのインスタンスの枠に、どのロールを置くか |

### CDK

| 書き方 | 図のどこか |
| --- | --- |
| `new iam.Role(..., { assumedBy: ... })` | 主体と、信頼する主体 |
| `bucket.grantRead(role)`、`grantReadWrite`、`secret.grantRead`、`queue.grantSendMessages` など | 主体からリソースへの矢印。`grant*` が作る操作の一覧は、CDK のコードか `cdk synth` で出したテンプレートで確かめる |
| `role.addToPolicy(new iam.PolicyStatement(...))` | 主体からリソースへの矢印 |
| `taskDefinition.taskRole`、`executionRole` | どのコンテナのインスタンスの枠に置くか。書かなければ CDK が作るので、図の外の文にそう書く |

### Kubernetes のマニフェストと Helm

| 設定 | 図のどこか |
| --- | --- |
| `ServiceAccount` | 主体。注釈 `eks.amazonaws.com/role-arn` があれば、IAM ロールへの引き受けの矢印 |
| Deployment や StatefulSet の `spec.template.spec.serviceAccountName` | どのコンテナのインスタンスの枠に置くか。書かなければ Namespace の `default` |
| `Role`、`ClusterRole` の `rules` | 矢印のラベルの操作（`verbs`）と、矢印の先（`resources`、`resourceNames`） |
| `RoleBinding`、`ClusterRoleBinding` の `subjects`、`roleRef` | 矢印の元（`subjects`）と、ラベルの `[RoleBinding 名前: Role 名前]` |
| `automountServiceAccountToken: false` | 主体が Kubernetes の API を使えない。図の外の文に書く |

## 権限の行列

rakkess（https://github.com/corneliusweig/rakkess/blob/master/doc/USAGE.md ）の、リソースを行、操作を列にした表を参考にした。rakkess は1つの主体の Kubernetes の権限を1枚にするが、このスキルでは主体を横に並べ、AWS の IAM にも同じ形を使う。

### 行と列

- 行はリソース。権限図のリソースと同じ名前とまとめ方（`*` は「全部の ECR リポジトリ（*）」のように1行）にする。
- 列は、主体ごとの「読む」「書く」「消す」「管理」の4つ。主体の名前は長いので、表の前の1行で `A＝order-api-task（タスクロール）` のように記号を決め、列の見出しを `A 読む` のように書く。
- 1枚に並べる主体は、権限図と同じ断面（コンテナ1つ、リソース1つ、人と CI）のものにし、おおむね3つ（12列）までにする。リソースがおおむね10行を超えたら、断面で分ける。
- 引き受け（信頼ポリシー）は行列に入れない。ほかの主体から引き受けるロールは、記号の定義に「（A が引き受ける）」と書く。誰が引き受けるかは権限図で見せる。

### 4つのまとめ

| まとめ | AWS の操作 | Kubernetes の `verbs` |
| --- | --- | --- |
| 読む | `Get*`、`List*`、`Describe*`、`BatchGet*` など、中身や一覧を読む操作 | `get`、`list`、`watch` |
| 書く | `Put*`、`Create*`、`Update*`、`Send*` など、中身を作る・変える操作 | `create`、`update`、`patch` |
| 消す | `Delete*`、`Remove*`、`Terminate*` など | `delete`、`deletecollection` |
| 管理 | リソースの権限や鍵を変える操作（`*Policy`、`*Acl`、`iam:PassRole`、`kms:CreateGrant` など） | `bind`、`escalate`、`impersonate` と、Role・RoleBinding への書く操作 |

どれに入るか迷う操作は、図の外の文にどのまとめに入れたかを書く。

### マスの決め方

| マス | 書く場合 |
| --- | --- |
| `✔` | そのまとめの操作を、リソースを名前で指して許している |
| `✔※` | `*` による広い許可で許している（`Resource: "*"`、`resourceNames` の無いルール、`Action: "s3:*"`、`verbs: ["*"]`）。操作の `*` は4つの列すべてを `✔※` にする |
| `✖` | 明示の拒否（`Effect: Deny`）がある。許可の有無を問わない。RBAC には無い |
| `·` | 許可が無い |

- 同じマスに許可と拒否の両方があるときは、拒否が許可をすべて消していれば `✖`、許可が残れば `✔` にし、拒否は行列の後の根拠に書く。
- `Condition` の付いた許可は `✔` にし、行列の後の根拠に条件を書く。
- 行列の後に、`✔`、`✔※`、`✖` のマスごとに、操作、許したポリシー（拒否したポリシー）、`file:line` を一覧にする。
- 使われていない許可の候補は、`common.md` の「使われていない許可の候補」で探す。タスク実行ロールのマスは、アプリのコードではなく ECS が使うので外す。

### 書式

表の前の1行に、太字でタイトル `**権限の行列: <システム名> - <環境の名前> - <断面>（<AWS か Kubernetes>）**` を書き、次の行に主体の記号を書く。表の後に凡例を書く。

```text
凡例: ✔＝できる、✔※＝できるが範囲が広い（*）、✖＝明示の拒否、·＝許可が無い
```

### 見本（AWS）

架空の「注文システム」の本番環境で、API のコンテナの権限（下の「見本」の権限図と同じもの）。

**権限の行列: 注文システム - 本番環境 - API（AWS）**

A＝order-api-task（タスクロール）、B＝order-api-exec（タスク実行ロール）

| リソース | A 読む | A 書く | A 消す | A 管理 | B 読む | B 書く | B 消す | B 管理 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| order-receipts（S3 バケット） | ✔ | ✔ | ✖ | · | · | · | ✖ | · |
| order/payment-api-key（シークレット） | ✔ | · | · | · | · | · | · | · |
| order/db-password（シークレット） | · | · | · | · | ✔ | · | · | · |
| 全部の ECR リポジトリ（*） | · | · | · | · | ✔※ | · | · | · |
| 全部のロググループ（*） | · | · | · | · | · | ✔※ | · | · |

凡例: ✔＝できる、✔※＝できるが範囲が広い（*）、✖＝明示の拒否、·＝許可が無い

行列の後に書く文の例:

- A 読む・書く × order-receipts: `s3:GetObject`、`s3:PutObject`（ポリシー order-api-receipts）。
- A 消す・B 消す × order-receipts: バケットポリシーが、すべての主体に `s3:DeleteObject` を拒否している。どちらの主体にも削除の許可は無いが、拒否があることを `✖` で示した。
- B 読む × 全部の ECR リポジトリ、B 書く × 全部のロググループ: AWS 管理ポリシー AmazonECSTaskExecutionRolePolicy が `Resource: "*"` で許す（`✔※`）。
- 使われていない許可の候補: A 読む × order-receipts（`s3:GetObject`）。見本では、領収書を書く手順（Dynamic 図「注文する」）はあるが、読む手順もコードの呼び出しも無いとした。読む許可を外せる候補になる。

この行列のうち、主体がどのコンテナのものか、誰が引き受けるかを描いたのが、下の「見本」の権限図である。

同じシステムを EKS で動かした検証環境の権限の行列は `examples/permission-matrix-k8s.md` にある。

## 量が多いときに省いてまとめる決まり

- **広い許可（`*`）は、矢印の先を1つのリソースにまとめる。** `Resource: "*"`、`resourceNames` の無いルール、`resources: ["*"]` は、「全部の ECR リポジトリ（*）」「order の全部の Secret」のような1つのリソースにする。`Action: "s3:*"`、`verbs: ["*"]` のような広い操作は、ラベルの頭に「※全部」と付ける。どちらも図の外の文で危うさを伝える。
- **操作は、読む・書く・消す・管理するの4つでまとめる。** ラベルは「読む・書く: s3:GetObject, s3:PutObject」のように、まとめの言葉と操作を書く。操作が3つを超えたら「s3:GetObject ほか 4 件」と書き、全部の一覧は図の外の文に書く。
- **AWS 管理ポリシーは中身を広げない。** ラベルに名前を書き、そのポリシーが許すリソースの範囲（多くは `*`）を矢印の先にする。中身を確かめた場合は、そのページの URL を図の外の文に書く。
- **同じポリシーが同じ形で許すリソースはまとめる。** 1つのポリシーが10個のキューに同じ操作を許すなら、「注文のキュー x 10」のように1つのリソースにする。
- **条件（`Condition`）は記号で示す。** ラベルに「条件あり」と書き、条件の中身は図の外の文に書く。
- **使われない許可は、矢印にせず一覧にする。** 権限の行列の `✔` と `✔※` のマスと、許可された操作ごとに、アプリのコードでその操作を呼ぶ場所（AWS の SDK の呼び出し、Kubernetes のクライアントの呼び出し）を探す。呼ぶ場所が見つからない操作は、図の外の文に「使われていない許可の候補」として、ポリシーの `file:line` と一緒に挙げる。タスク実行ロールの操作は、アプリのコードではなく ECS が使うので、この確かめ方から外す。

## 断面で分ける決まり

矢印がおおむね12本を超えたら、次のどれかの断面で図を分ける。タイトルの範囲に「（1/2：API）」のように、何枚目で何に絞ったかを書く。

1. コンテナ1つ: 1つのコンテナのインスタンスが使う主体と、その許可だけ。まずはこの断面で描く。
2. リソース1つ: 1つのリソース（シークレット、バケットなど）を、誰が何をしてよいか。リソースの側のポリシーを確かめるときに使う。
3. 人と CI: 開発者、運用の担当、デプロイの CI が引き受けるロールと、その許可。アプリの権限と混ぜない。
4. AWS と Kubernetes: EKS で両方の権限があり、1枚に収まらないときは、IAM と RBAC を分ける。分けたときは、ServiceAccount から IAM ロールへの引き受けの矢印を両方の図に描き、つながりを見せる。

## 進め方

1. その環境の Deployment 図を確かめ、描くコンテナのインスタンスを選ぶ。
2. コードから、そのコンテナに結び付く主体（タスクロール、タスク実行ロール、ServiceAccount）を探す（上の「コードの読み方」）。
3. 主体ごとに、信頼ポリシー（誰が引き受けるか）と、許可のポリシー・RoleBinding（何をしてよいか）を集める。リソースの側のポリシーで、その主体を名前で指すものも集める。
4. 権限の行列を作る（上の「権限の行列」）。リソースと主体の組ごとに、4つのまとめのマスを決める。
5. 行列の `✔` と `✔※` のマスを、Dynamic 図の手順とアプリのコードの呼び出しと照らし、使われていない許可の候補を挙げる。
6. 行列の `✔`、`✔※`、`✖` のマスを、主体とリソースの組の矢印にまとめ、上の「量が多いときに省いてまとめる決まり」で広い許可と多い操作を扱う。
7. 矢印が12本を超えたら、上の「断面で分ける決まり」で分ける。
8. Mermaid を書き（下の「書式」）、下の「この図で確かめること」で確かめて直す。
9. 行列、凡例、マスごとの操作とポリシーと `file:line`、使われていない許可の候補、図、推論で決めたこと、描かなかったもの（SCP など）を、この順で伝える。

コードが無いとき（設計の段階、手で管理している環境）は、ユーザーから聞いた権限を表（主体、どのコンテナのものか、リソース、操作、ポリシーの名前）に書き出し、ユーザーに確かめてもらってから描く。根拠の欄には「聞き取り（日付）」と書く。

## 書式

標準の Mermaid のフローチャートで描く。

| 要素 | 書き方 | class |
| --- | --- | --- |
| 主体を使うコンテナ | `subgraph <ID>["<Deployment 図の名前> [コンテナのインスタンス: <動く基盤>]"]` | `pmOwner`（破線） |
| 主体 | `<ID>@{ shape: stadium, label: "<名前><br/>[IAM ロール: <役目>]" }`。Kubernetes では `[ServiceAccount: <Namespace>]` | `pmPrincipal` |
| 信頼する主体 | `<ID>@{ shape: stadium, label: "<名前><br/>[信頼する主体: <種類>]" }` | `pmTrusted` |
| リソース | `<ID>@{ shape: rounded, label: "<名前><br/>[<リソースの種類>]" }`。データの置き場は `shape: cyl`。Kubernetes では `[<種類>: <Namespace>]` | `pmResource` |
| 許可 | `<主体> -->|"<まとめ>: <操作><br/>[<ポリシーや結び付け>]"| <リソース>` | - |
| 拒否 | `<主体> -.->|"拒否: <操作><br/>[<ポリシー>]"| <リソース>` | - |
| 引き受け | `<信頼する主体> -->|"ロールを引き受ける<br/>[信頼ポリシー: <操作>]"| <主体>` | - |

- 主体は、それを使うコンテナのインスタンスの枠の中に置く。コンテナに結び付かない主体（ServiceAccount から引き受ける IAM ロールなど）は、枠の外に置く。
- リソースの名前は、コードの中の名前（バケット名、シークレット名）にする。アカウント ID、リージョン、ARN の全体は書かない。
- 向きは `flowchart LR`。枠を先に、枠の外の要素を後に書き、矢印、枠の `class`、要素の `class`（ID の辞書順）、`classDef` の順にする。
- タイトルは `権限図: <システム名> - <環境の名前> - <断面>（<AWS か Kubernetes>）`。

```text
classDef pmOwner fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
classDef pmPrincipal fill:#08427b,stroke:#073b6f,color:#ffffff
classDef pmTrusted fill:#999999,stroke:#8a8a8a,color:#ffffff
classDef pmResource fill:#438dd5,stroke:#3c7fc0,color:#ffffff
```

凡例は図の外の文に書く。

```text
凡例: 破線の枠＝主体を使うコンテナのインスタンス（Deployment 図と同じ名前）、
濃い青の楕円＝主体（IAM ロール、ServiceAccount）、灰の楕円＝信頼する主体、青の角丸と円柱＝リソース、
実線の矢印＝許可か引き受け（[ ] の中は許したポリシーや結び付け）、点線の矢印＝明示の拒否、
※全部＝広い許可（図の外の文で説明する）
```

## 見本

架空の「注文システム」（`deployment.md` の見本と同じもの）の本番環境で、API のコンテナの権限を AWS で描いた見本。

```mermaid
---
title: "権限図: 注文システム - 本番環境 - API（AWS）"
---
flowchart LR
  subgraph api["API x 2 [コンテナのインスタンス: Amazon ECS on Fargate]"]
    task_role@{ shape: stadium, label: "order-api-task<br/>[IAM ロール: タスクロール]" }
    exec_role@{ shape: stadium, label: "order-api-exec<br/>[IAM ロール: タスク実行ロール]" }
  end
  ecs_tasks@{ shape: stadium, label: "ecs-tasks.amazonaws.com<br/>[信頼する主体: AWS のサービス]" }
  receipts@{ shape: cyl, label: "order-receipts<br/>[S3 バケット]" }
  payment_key@{ shape: rounded, label: "order/payment-api-key<br/>[Secrets Manager のシークレット]" }
  db_password@{ shape: rounded, label: "order/db-password<br/>[Secrets Manager のシークレット]" }
  all_ecr@{ shape: rounded, label: "全部の ECR リポジトリ（*）<br/>[ECR のリポジトリ]" }
  all_logs@{ shape: rounded, label: "全部のロググループ（*）<br/>[CloudWatch Logs]" }
  ecs_tasks -->|"ロールを引き受ける<br/>[信頼ポリシー: sts:AssumeRole]"| task_role
  ecs_tasks -->|"ロールを引き受ける<br/>[信頼ポリシー: sts:AssumeRole]"| exec_role
  task_role -->|"読む・書く: s3:GetObject, s3:PutObject<br/>[ポリシー: order-api-receipts]"| receipts
  task_role -.->|"拒否: s3:DeleteObject<br/>[バケットポリシー]"| receipts
  task_role -->|"読む: secretsmanager:GetSecretValue<br/>[ポリシー: order-api-secrets]"| payment_key
  exec_role -->|"読む: secretsmanager:GetSecretValue<br/>[ポリシー: order-api-exec-secrets]"| db_password
  exec_role -->|"※全部 読む: ecr:BatchGetImage ほか 3 件<br/>[AWS 管理ポリシー: AmazonECSTaskExecutionRolePolicy]"| all_ecr
  exec_role -->|"※全部 書く: logs:PutLogEvents ほか 1 件<br/>[AWS 管理ポリシー: AmazonECSTaskExecutionRolePolicy]"| all_logs
  class api pmOwner
  classDef pmOwner fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
  class all_ecr pmResource
  class all_logs pmResource
  class db_password pmResource
  class ecs_tasks pmTrusted
  class exec_role pmPrincipal
  class payment_key pmResource
  class receipts pmResource
  class task_role pmPrincipal
  classDef pmPrincipal fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef pmTrusted fill:#999999,stroke:#8a8a8a,color:#ffffff
  classDef pmResource fill:#438dd5,stroke:#3c7fc0,color:#ffffff
```

図の外に書く文の例:

- タスクロールはアプリのコードが使い、タスク実行ロールは ECS がイメージの取得、ログの送信、シークレットの受け渡しに使う。
- ※全部: AWS 管理ポリシー AmazonECSTaskExecutionRolePolicy は、ECR とログの操作を `Resource: "*"` で許す。リポジトリとロググループを絞るなら、カスタマー管理ポリシーに置き換える。
- バケットポリシーは、すべての主体に `s3:DeleteObject` を拒否している。タスクロールのポリシーに削除の許可は無いが、明示の拒否があることを示すために点線で描いた。

同じシステムを EKS で動かした検証環境の見本は `examples/permission-k8s.mmd` にある。API の Pod の ServiceAccount が、RBAC で ConfigMap と Secret を読み、注釈で結び付けた IAM ロールを引き受けて S3 のバケットを読み書きする。Role に `resourceNames` が無いので、Secret は「order の全部の Secret」にまとめ、※全部を付けている。

## 差分

2つの版を比べるときの決まり（印、差分の行列、差分の図）は、`common.md` の「差分」にある。rakkess の `--diff-with`（https://github.com/corneliusweig/rakkess/blob/master/doc/USAGE.md ）は、別の主体や別のコンテキストと比べ、違いの無い行と操作を出さない。このスキルでは同じ考え方で、2つの版の行列を比べ、変わったマスだけを出す。

- 権限の行列のマスは記号だけなので、記号が同じでも、許す操作やポリシーが変わったマスは `△` にする（`△ ✔（前: ✔）` と書き、変わった操作を一覧に書く）。
- 拒否を足したマスは `−`（できなくなる）か `△`（もともと許可が無かった）にし、一覧に拒否のポリシーを書く。
- 差分の図では、点線が「拒否」と「できなくなる」の両方に使われる。ラベルの頭を `− <操作>` か `＋ 拒否: <操作>` にして区別する。
- 引き受け（信頼ポリシー）の変化は行列に出ないので、一覧の最後に「引き受けが変わった」として書き、差分の図には引き受けの矢印として描く。

## この行列で確かめること

- タイトルに行列の種類、システム、環境、断面、AWS か Kubernetes かがあるか
- 表の前に主体の記号の定義があり、引き受けるロールにはそれが書いてあるか
- 行のリソースの名前とまとめ方が、権限図と同じか
- すべてのマスが `✔`、`✔※`、`✖`、`·` のどれかか
- `*` による許可が `✔※` になっているか。RBAC に `✖` を書いていないか
- マスごとの操作、ポリシー、`file:line` を、行列の後に示したか
- 使われていない許可の候補を、図の外の文に挙げたか（タスク実行ロールを除く）
- 行列を図より先に出したか
- 差分では、変わったマスだけに `＋`、`−`、`△` と「（前: …）」があるか

## この図で確かめること

- タイトルに図の種類、システム、環境、断面、AWS か Kubernetes かがあるか
- 図の許可と拒否の矢印が、権限の行列のマス（実線は `✔` か `✔※`、点線は `✖`）と合っているか
- すべての主体が、Deployment 図と同じ名前のコンテナのインスタンスの枠の中にあるか（コンテナに結び付かない主体を除く）
- すべての主体に、引き受けの矢印（IAM ロール）か、コンテナとの結び付き（ServiceAccount）があるか
- すべての許可の矢印に、操作と、許したポリシーや結び付けがあるか
- 明示の拒否が点線になっているか。RBAC に拒否を描いていないか
- 広い許可（`*`、`resourceNames` の無いルール）に ※全部 を付け、図の外の文で伝えたか
- 使われない許可の候補を、図の外の文に挙げたか
- アカウント ID、ARN の全体、認証情報の値を書いていないか
- 矢印が12本以下か。超えるなら断面で分けたか
- ポリシーと結び付けごとに `file:line` を示せるか
