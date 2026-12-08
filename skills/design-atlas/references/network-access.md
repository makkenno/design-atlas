# 通信の許可図の描き方

共通の決まりは `common.md` の「すべての図」にある。

## この図が目指すもの

1つの環境で、どこからどこへ、どのプロトコルとポートの通信が通るかを、ルールの設定から読み取って1枚で伝えること。Deployment 図で「どこに何を置くか」を見たあと、その通り道を誰が許しているかを見るためにズームする。

この図は C4 モデルの図ではない。c4model.com には無く、design-atlas が Deployment 図の先に足した図である。C4 の確認の一覧（`common.md` の「C4 の図だけ」）は当てはめない。要素の名前は Deployment 図にそろえるが、書式はこのファイルの決まりに従う。

扱うルールは次の3つ。

- AWS のセキュリティグループ（SG）: ネットワークインターフェース（インスタンス、タスク、ロードバランサーなど）に付く。許可のルールだけを持ち、行きを許せば帰りも通る。
- AWS のネットワーク ACL（NACL）: サブネットに付く。許可と拒否のルールを番号の小さい順に評価し、帰りの通信も別に許す必要がある。
- Kubernetes の NetworkPolicy: Pod のラベルで選んだ Pod に付く。どのポリシーにも選ばれていない Pod は、すべての通信が通る。

経路（ルートテーブル、インターネットゲートウェイ、NAT ゲートウェイ、Service の振り分け）は、Deployment 図の範囲とする。この図では、経路は矢印のラベルに「NAT 経由」のように添えるだけにする。

## 根拠にする公式の記述

- SG（https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html ）: 「Security groups are stateful. For example, if you send a request from an instance, the response traffic for that request is allowed to reach the instance regardless of the inbound security group rules.」
- SG のルール（https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html ）: 「You can specify allow rules, but not deny rules.」
- NACL（https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html ）: 「We evaluate the rules in order, starting with the lowest numbered rule」「If the traffic matches a rule, the rule is applied and we do not evaluate any additional rules.」「NACLs are stateless」
- SG と NACL の使い分け（https://docs.aws.amazon.com/vpc/latest/userguide/infrastructure-security.html ）: 「Use security groups as the primary mechanism for controlling network access to your VPCs. When necessary, use network ACLs to provide stateless, coarse-grain network control.」
- NetworkPolicy（https://kubernetes.io/docs/concepts/services-networking/network-policies/ ）:
  - 「By default, a pod is non-isolated for ingress; all inbound connections are allowed.」
  - 「A pod is isolated for ingress if there is any NetworkPolicy that both selects the pod and has "Ingress" in its policyTypes」
  - 「For a connection from a source pod to a destination pod to be allowed, both the egress policy on the source pod and the ingress policy on the destination pod need to allow the connection.」
  - 「Reply traffic for those allowed connections will also be implicitly allowed. The effects of those egress lists combine additively.」
- デプロイメント図（https://c4model.com/diagrams/deployment ）: 「You may also want to include infrastructure nodes such as DNS services, load balancers, firewalls, etc.」。ファイアウォールのような通り道はデプロイメント図に置ける。通り道を許すルールの中身は、公式のどの図にも無い。

英語の引用はそれぞれのページからのもので、日本語の説明はこのスキルの作者による要約と訳である。

## 何を描き、何を描かないか

描くもの:

- 通信の端点。Deployment 図のコンテナのインスタンスとインフラノードのうち、ルールが付くもの。
- 外の端点。インターネット、外部のシステム、決まった CIDR（社内のネットワーク、VPN など）。
- ルールが付く区切り。AWS は VPC とサブネット、Kubernetes はクラスタと Namespace。
- 通る通信。始める側から受ける側への矢印1本で、プロトコル、ポート、許したルールを書く。
- Deployment 図にある通信なのに、ルールで通らないもの（点線）。

描かないもの:

- 帰りの通信。SG と NetworkPolicy は帰りを自動で許す。NACL の帰り（一時ポート）は、許していれば描かず、許していなければ行きの矢印を点線にする。
- 拒否のルールそのもの。拒否は、通るはずの矢印を点線にすることで示す。
- 経路の細部（ルートテーブル、VPC エンドポイントの設定、Service の種類）。要るときはラベルに「NAT 経由」「VPC エンドポイント経由」と添える。
- 人。人は Deployment 図にも置かないため。人の端末は「社内のネットワーク [CIDR: ...]」のような外の端点にする。

## AWS と Kubernetes の対応

| 図の部品 | AWS | Kubernetes |
| --- | --- | --- |
| 区切り（外側） | VPC | クラスタ |
| 区切り（内側） | サブネット（NACL が付く） | Namespace |
| 端点の見分け方 | 付いている SG | Pod のラベル（`podSelector` で選ばれるもの） |
| 入りの許可 | SG の入りのルール、NACL の入りのルール | `policyTypes: [Ingress]` のポリシーの `ingress` |
| 出の許可 | SG の出のルール、NACL の出のルール | `policyTypes: [Egress]` のポリシーの `egress` |
| 通信が通る条件 | 送り手の SG の出、受け手の SG の入り、別のサブネットなら両方の NACL の出と入り（帰りの一時ポートも） | 送り手の出、受け手の入り（どちらも、選ばれていなければ全部許可） |
| 帰りの通信 | SG は自動、NACL は別に許す | 自動 |
| 拒否のルール | NACL だけ持つ | 無い（許可を足し合わせる） |
| 相手を名前で指す方法 | SG の ID（`referenced_security_group_id` など） | `podSelector`、`namespaceSelector` |
| 相手をアドレスで指す方法 | CIDR、プレフィックスリスト | `ipBlock` |

## コードの読み方

動いている環境（`aws` コマンド、`kubectl`）からは読まない。コードとマニフェストだけを根拠にし、根拠は `file:line` で示す。Helm のチャートは、`values.yaml` とテンプレートを読むか、手元で `helm template` を実行して出したマニフェストを読む。

### Terraform

| 設定 | 図のどこか |
| --- | --- |
| `aws_security_group` | 端点のラベルの `[SG: 名前]` |
| `aws_vpc_security_group_ingress_rule`、`aws_security_group_rule`（`type = "ingress"`）、`aws_security_group` の `ingress` ブロック | 受け手の入りの許可 |
| 同じく `egress` | 送り手の出の許可 |
| `referenced_security_group_id`、`source_security_group_id` | 矢印の元（その SG が付く端点） |
| `cidr_ipv4`、`cidr_blocks`、`prefix_list_id` | 矢印の元か先（外の端点か、その CIDR のサブネット） |
| `ip_protocol`、`protocol`、`from_port`、`to_port` | 矢印のラベルのプロトコルとポート |
| `aws_network_acl`、`aws_network_acl_association`、`subnet_ids` | サブネットの枠の `[サブネット: NACL 名前]` |
| `aws_network_acl_rule`（`egress`、`rule_number`、`rule_action`） | 通るかどうかの判定。番号の小さい順に当てはめる |
| ECS のサービスの `network_configuration.security_groups`、ロードバランサーの `security_groups`、RDS の `vpc_security_group_ids` | どの端点にどの SG が付くか |

### CDK

| 書き方 | 図のどこか |
| --- | --- |
| `new ec2.SecurityGroup(...)`、`securityGroups: [...]` | 端点のラベルの `[SG: 名前]` |
| `sg.addIngressRule(peer, ec2.Port.tcp(5432))` | 受け手の入りの許可。`peer` が矢印の元 |
| `sg.addEgressRule(peer, port)`、`allowAllOutbound` | 送り手の出の許可 |
| `a.connections.allowTo(b, port)`、`b.connections.allowFrom(a, port)`、`allowDefaultPortFrom` | a から b への矢印。両方の SG にルールができる |
| `new ec2.NetworkAcl(...)`、`addEntry(...)` | サブネットの枠の NACL と、通るかどうかの判定 |

CDK は既定の値でルールを作ることがある（`allowAllOutbound` の既定は `true`）。コードに書かれていない既定の値で決めたことは、図の外の文に書く。

### Kubernetes のマニフェストと Helm

| 設定 | 図のどこか |
| --- | --- |
| `metadata.namespace` | 区切りの枠（Namespace） |
| `spec.podSelector` | ルールが付く端点。`{}` なら Namespace のすべての Pod |
| `spec.policyTypes` | 入りと出のどちらを絞るか。ポリシーに選ばれた向きは、許したものだけが通る |
| `ingress[].from[]`、`egress[].to[]` の `podSelector`、`namespaceSelector`、`ipBlock` | 矢印の元か先 |
| `ports[].protocol`、`ports[].port` | 矢印のラベルのプロトコルとポート。Service のポートではなく、Pod のポート（`targetPort`）を書く |
| Deployment や StatefulSet の `spec.template.metadata.labels` | 端点のラベルの `[Pod: app=...]` |
| `Service` の `type: LoadBalancer`、`Ingress` | 外からの入口。ラベルに `[Service: LoadBalancer]` のように書く |

NetworkPolicy が効くかどうかは、クラスタのネットワークプラグインによる。プラグインが NetworkPolicy に対応しているかをコードで確かめられなければ、図の外の文に「未確認」と書く。

## 量が多いときに省いてまとめる決まり

- **広い許可（`*` にあたるもの）は、矢印に広げない。** SG の出が `0.0.0.0/0` の全ポート、どの NetworkPolicy にも選ばれない Pod、`namespaceSelector: {}`、全ポートの許可は、端点や枠の名前の後に「※外向きは全部許可」「※ポリシー無し」と書き、図の外の文で意味を伝える。Deployment 図にある通信のうち、広い許可で通るものだけを矢印にする。
- **横断的な通信は、記号で示す。** DNS（UDP・TCP 53）、時刻の同期、メトリクスの収集、ログの送り先のように、ほぼすべての端点から出る通信は、端点の名前の後に「※DNS」のように記号を付け、図の外の文に宛先とルールを書く。
- **同じ形のものはまとめる。** アベイラビリティゾーンごとに同じ NACL が付く複数のサブネットは、1つの枠にして「x 2」と書く。同じ SG が付く複数のタスクやインスタンスは1つの端点にする。
- **使われない許可は、矢印にせず一覧にする。** Deployment 図のどの通信にも当たらない許可のルール（消し忘れのルール、誰も使わないポート）は、図の外の文に「使われていない許可の候補」として、ルールの `file:line` と一緒に挙げる。コードだけでは使われていないと言い切れないので、候補として伝える。
- **ルールの名前が長いときは、ラベルに1つだけ書く。** 1本の矢印を複数のルールが許すときは、決め手のルール（受け手の入りのルール）だけを書き、残りは図の外の文に書く。

## 断面で分ける決まり

矢印がおおむね12本を超えたら、次のどれかの断面で図を分ける。タイトルの範囲に「（1/3：外からの入口）」のように、何枚目で何に絞ったかを書く。

1. 外からの入口: インターネットや社内のネットワークから、最初の端点まで。
2. 中のやり取り: 端点どうしの通信。
3. 外への出口: 外部のシステムやインターネットへの通信。
4. 端点1つ: 1つのコンテナのインスタンスに入る通信と出る通信だけ。

AWS と Kubernetes の両方を使う環境（EKS で、Pod の SG と NetworkPolicy を両方使うなど）は、AWS の区切りと Kubernetes の区切りを1枚に混ぜず、それぞれの図に分ける。

## 進め方

1. その環境の Deployment 図を確かめる。無ければ先に描くか、少なくとも端点（コンテナのインスタンスとインフラノード）と、端点どうしの通信を書き出す。
2. コード（Terraform、CDK、マニフェスト、Helm）から、SG、NACL、NetworkPolicy と、それが付く先を集める（上の「コードの読み方」）。
3. Deployment 図の通信を1本ずつ取り、上の対応表の「通信が通る条件」をすべて満たすかを確かめる。満たせば実線、1つでも満たさなければ点線にする。
4. 広い許可、横断的な通信、使われない許可を、上の「量が多いときに省いてまとめる決まり」で扱う。
5. 矢印が12本を超えたら、上の「断面で分ける決まり」で分ける。
6. Mermaid を書き（下の「書式」）、下の「この図で確かめること」で確かめて直す。
7. 図、凡例、ルールごとの `file:line`、推論で決めたこと、描かなかったもの、使われない許可の候補を伝える。

コードが無いとき（設計の段階、手で管理している環境）は、ユーザーから聞いたルールを表（元、先、プロトコル、ポート、ルールの名前）に書き出し、ユーザーに確かめてもらってから描く。根拠の欄には「聞き取り（日付）」と書く。

## 書式

標準の Mermaid のフローチャートで描く。

| 要素 | 書き方 | class |
| --- | --- | --- |
| 区切り | `subgraph <ID>["<名前> [<区切りの種類>: <付くルールや既定>]"]` | `naZone`（破線） |
| 端点（自分たちのもの） | `<ID>@{ shape: rounded, label: "<Deployment 図の名前><br/>[SG: <名前>]" }`。データベースは `shape: cyl`。Kubernetes では `[Pod: <ラベル>]` | `naEndpoint` |
| インフラノード | `<ID>@{ shape: rect, label: "<Deployment 図の名前><br/>[SG: <名前>]" }` | `naInfra` |
| 外の端点 | `<ID>@{ shape: rounded, label: "<名前><br/>[CIDR: <範囲>]" }`。宛先が名前でしか決まらなければ `[宛先: <説明>]` | `naOutside` |
| 通る通信 | `<元> -->|"<プロトコル> <ポート><br/>[<許したルール>]"| <先>` | - |
| 通らない通信 | `<元> -.->|"<プロトコル> <ポート><br/>[通らない: <理由>]"| <先>` | - |

- 区切りの種類は、AWS では `VPC`、`サブネット`、Kubernetes では `クラスタ`、`Namespace` と書く。サブネットには付く NACL の名前を、Namespace には既定の扱い（「既定で拒否（入り・出）」「全部許可」）を書く。
- 端点の名前は、Deployment 図のコンテナのインスタンスやインフラノードの名前と同じにする。台数は書かない（Deployment 図で分かるため）。
- 矢印の向きは、通信を始める側から受ける側。ポートは受ける側のポート。範囲は `TCP 1024-65535` のように書き、全ポートは `TCP 全ポート` と書く。
- 向きは `flowchart LR`。区切りの枠を先に、外の端点を後に書き、矢印、枠の `class`、要素の `class`（ID の辞書順）、`classDef` の順にする。
- タイトルは `通信の許可図: <システム名> - <環境の名前>（<AWS か Kubernetes>）`。

```text
classDef naZone fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
classDef naEndpoint fill:#438dd5,stroke:#3c7fc0,color:#ffffff
classDef naOutside fill:#999999,stroke:#8a8a8a,color:#ffffff
classDef naInfra fill:#ffffff,stroke:#444444,color:#000000
```

凡例は図の外の文に書く。

```text
凡例: 破線の枠＝ルールが付く区切り（VPC、サブネット、クラスタ、Namespace）、
青の角丸＝自分たちの端点、円柱＝データベース、白の四角＝インフラノード、灰の角丸＝外の端点、
実線の矢印＝通る通信（始める側から受ける側へ。[ ] の中は許したルール）、
点線の矢印＝Deployment 図にあるのに通らない通信、※＝図の外の文で説明する広い許可や横断的な通信
```

## 見本

架空の「注文システム」（`deployment.md` の見本と同じもの）の本番環境を、AWS で描いた見本。

```mermaid
---
title: "通信の許可図: 注文システム - 本番環境（AWS）"
---
flowchart LR
  subgraph vpc["注文システムの VPC [VPC: 10.0.0.0/16]"]
    subgraph public_subnet["パブリックサブネット x 2 [サブネット: NACL public]"]
      load_balancer@{ shape: rect, label: "ロードバランサー<br/>[SG: order-alb]" }
    end
    subgraph app_subnet["アプリのサブネット x 2 [サブネット: NACL app]"]
      api@{ shape: rounded, label: "API ※外向きは全部許可<br/>[SG: order-api]" }
    end
    subgraph data_subnet["データのサブネット x 2 [サブネット: NACL data]"]
      order_db@{ shape: cyl, label: "注文データベース<br/>[SG: order-db]" }
    end
  end
  internet@{ shape: rounded, label: "インターネット<br/>[CIDR: 0.0.0.0/0]" }
  payment@{ shape: rounded, label: "決済サービス<br/>[宛先: インターネット上の HTTPS]" }
  internet -->|"TCP 443<br/>[SG order-alb: 0.0.0.0/0 から]"| load_balancer
  load_balancer -->|"TCP 8080<br/>[SG order-api: SG order-alb から]"| api
  api -->|"TCP 5432<br/>[SG order-db: SG order-api から]"| order_db
  api -->|"TCP 443<br/>[SG order-api の外向き、NAT 経由]"| payment
  class app_subnet,data_subnet,public_subnet,vpc naZone
  classDef naZone fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
  class api naEndpoint
  class internet naOutside
  class load_balancer naInfra
  class order_db naEndpoint
  class payment naOutside
  classDef naEndpoint fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef naOutside fill:#999999,stroke:#8a8a8a,color:#ffffff
  classDef naInfra fill:#ffffff,stroke:#444444,color:#000000
```

図の外に書く文の例:

- ※外向きは全部許可: SG order-api の出のルールは `0.0.0.0/0` の全ポート（CDK の `allowAllOutbound` の既定）。決済サービスへの通信は、これと NACL app の出のルール（TCP 443）で通る。
- NACL public、app、data は、帰りの一時ポート（TCP 1024-65535）をそれぞれ許している。
- Web アプリ（ブラウザで動く）はルールが付かないので、インターネットの端点にまとめた。

同じシステムを Kubernetes で動かした検証環境の見本は `examples/network-access-k8s.mmd` にある。API から決済サービスへの通信は Deployment 図にあるが、`order` の Namespace は出の通信を既定で拒否していて、API の出の許可に決済サービスの宛先が無いので、点線にしている。DNS への出の許可（`※DNS`）は、図の外の文に書く。

## この図で確かめること

- タイトルに図の種類、システム、環境、AWS か Kubernetes かがあるか
- 端点の名前が、Deployment 図のコンテナのインスタンスやインフラノードの名前と同じか
- すべての端点に `[SG: ...]`、`[Pod: ...]`、`[CIDR: ...]`、`[宛先: ...]` のどれかがあるか
- すべての区切りの枠に、付くルール（NACL の名前、Namespace の既定の扱い）が書いてあるか
- すべての矢印に、プロトコル、ポート、許したルール（または通らない理由）があるか
- 実線の矢印が、送り手の出と受け手の入り（と、AWS で別のサブネットなら NACL の行き帰り）をすべて満たしているか
- Deployment 図の通信が、実線か点線のどちらかで、すべて図にあるか
- 広い許可を矢印に広げず、※と図の外の文で伝えたか
- 使われない許可の候補を、図の外の文に挙げたか
- 矢印が12本以下か。超えるなら断面で分けたか
- 1枚に AWS の区切りと Kubernetes の区切りを混ぜていないか
- ルールごとに `file:line` を示せるか
