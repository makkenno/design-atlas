# 権限図の描き方

共通の決まりは `common.md` の「すべての図」にある。

## この図が目指すもの

1つの環境で、誰（主体）がどのリソースに何をしてよいかを、ポリシーの設定から読み取って1枚で伝えること。Deployment 図で「どこで何が動くか」を見たあと、動いているコンテナがどの身元で、何を許されているかを見るためにズームする。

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

## 量が多いときに省いてまとめる決まり

- **広い許可（`*`）は、矢印の先を1つのリソースにまとめる。** `Resource: "*"`、`resourceNames` の無いルール、`resources: ["*"]` は、「全部の ECR リポジトリ（*）」「order の全部の Secret」のような1つのリソースにする。`Action: "s3:*"`、`verbs: ["*"]` のような広い操作は、ラベルの頭に「※全部」と付ける。どちらも図の外の文で危うさを伝える。
- **操作は、読む・書く・消す・管理するの4つでまとめる。** ラベルは「読む・書く: s3:GetObject, s3:PutObject」のように、まとめの言葉と操作を書く。操作が3つを超えたら「s3:GetObject ほか 4 件」と書き、全部の一覧は図の外の文に書く。
- **AWS 管理ポリシーは中身を広げない。** ラベルに名前を書き、そのポリシーが許すリソースの範囲（多くは `*`）を矢印の先にする。中身を確かめた場合は、そのページの URL を図の外の文に書く。
- **同じポリシーが同じ形で許すリソースはまとめる。** 1つのポリシーが10個のキューに同じ操作を許すなら、「注文のキュー x 10」のように1つのリソースにする。
- **条件（`Condition`）は記号で示す。** ラベルに「条件あり」と書き、条件の中身は図の外の文に書く。
- **使われない許可は、矢印にせず一覧にする。** 許可された操作ごとに、アプリのコードでその操作を呼ぶ場所（AWS の SDK の呼び出し、Kubernetes のクライアントの呼び出し）を探す。呼ぶ場所が見つからない操作は、図の外の文に「使われていない許可の候補」として、ポリシーの `file:line` と一緒に挙げる。タスク実行ロールの操作は、アプリのコードではなく ECS が使うので、この確かめ方から外す。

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
4. 許可を主体とリソースの組にまとめ、上の「量が多いときに省いてまとめる決まり」で広い許可、多い操作、使われない許可を扱う。
5. 矢印が12本を超えたら、上の「断面で分ける決まり」で分ける。
6. Mermaid を書き（下の「書式」）、下の「この図で確かめること」で確かめて直す。
7. 図、凡例、ポリシーごとの `file:line`、推論で決めたこと、描かなかったもの（SCP など）、広い許可と使われない許可の候補を伝える。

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

## この図で確かめること

- タイトルに図の種類、システム、環境、断面、AWS か Kubernetes かがあるか
- すべての主体が、Deployment 図と同じ名前のコンテナのインスタンスの枠の中にあるか（コンテナに結び付かない主体を除く）
- すべての主体に、引き受けの矢印（IAM ロール）か、コンテナとの結び付き（ServiceAccount）があるか
- すべての許可の矢印に、操作と、許したポリシーや結び付けがあるか
- 明示の拒否が点線になっているか。RBAC に拒否を描いていないか
- 広い許可（`*`、`resourceNames` の無いルール）に ※全部 を付け、図の外の文で伝えたか
- 使われない許可の候補を、図の外の文に挙げたか
- アカウント ID、ARN の全体、認証情報の値を書いていないか
- 矢印が12本以下か。超えるなら断面で分けたか
- ポリシーと結び付けごとに `file:line` を示せるか
