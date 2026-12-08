# 権限の行列の見本（Kubernetes）

架空の「注文システム」を EKS で動かした検証環境で、API の Pod の権限の行列。権限図 `permission-k8s.mmd` と同じ環境で、行列 → 図の順に出す。決まりは `../permission.md` の「権限の行列」にある。

許可は次のとおり。

| 主体 | 結び付け | 許すもの |
| --- | --- | --- |
| ServiceAccount order-api | RoleBinding order-api → Role config-reader | `configmaps`（`resourceNames: [order-config]`）に `get`、`watch`。`secrets`（`resourceNames` 無し）に `get`、`list` |
| IAM ロール order-api-irsa | ServiceAccount order-api の注釈 `eks.amazonaws.com/role-arn` と信頼ポリシー（`sts:AssumeRoleWithWebIdentity`） | ポリシー order-api-receipts: order-receipts-staging に `s3:GetObject`、`s3:PutObject` |

**権限の行列: 注文システム - 検証環境 - API（Kubernetes）**

A＝order-api（ServiceAccount: order）、B＝order-api-irsa（IAM ロール、A が引き受ける）

| リソース | A 読む | A 書く | A 消す | A 管理 | B 読む | B 書く | B 消す | B 管理 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| order-config（ConfigMap: order） | ✔ | · | · | · | · | · | · | · |
| order の全部の Secret（Secret: order） | ✔※ | · | · | · | · | · | · | · |
| order-receipts-staging（S3 バケット） | · | · | · | · | ✔ | ✔ | · | · |

凡例: ✔＝できる、✔※＝できるが範囲が広い（*）、✖＝明示の拒否、·＝許可が無い

行列の後に書く文の例:

- A 読む × order-config: `get`、`watch`（RoleBinding order-api: Role config-reader）。
- A 読む × order の全部の Secret: Role config-reader の `secrets` のルールに `resourceNames` が無いので、order の Namespace のすべての Secret を `get`、`list` できる（`✔※`）。アプリが読む Secret の名前に絞る候補になる。
- B 読む・書く × order-receipts-staging: `s3:GetObject`、`s3:PutObject`（ポリシー order-api-receipts）。B は A が `sts:AssumeRoleWithWebIdentity` で引き受ける。
- RBAC には拒否が無いので、Kubernetes のリソースの行に `✖` は出ない。
- 使われていない許可の候補: B 読む × order-receipts-staging（`s3:GetObject`）。AWS の本番環境の行列と同じく、見本では読む手順もコードの呼び出しも無いとした。

この行列のうち、主体がどの Pod のものか、どの結び付けで許されたか、誰が IAM ロールを引き受けるかを描いたのが `permission-k8s.mmd` である。
