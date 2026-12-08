# Deployment 図（C4 のデプロイメント図）の描き方

共通の決まりは `common.md` にある。描く前に、「すべての図」と「C4 の図だけ」の節を読む。

## この図が目指すもの

1つの環境で、システムのコンテナがどの実行基盤の上で動き、どこを通ってつながるかを、技術者と運用の担当に伝えること。Container 図から、環境ごとの違いを見せるためにズームする。ここから、到達の行列と通信の許可図（`network-access.md`）、権限の行列と権限図（`permission.md`）へズームする。

## 公式の定義

https://c4model.com/diagrams/deployment による。

- 範囲（Scope）: 「One or more software systems within a single deployment environment (e.g. production, staging, development, etc).」
- 主な要素: 「Deployment nodes, software system instances, and container instances.」
- 補助の要素: 「Infrastructure nodes used in the deployment of the software system.」
- 読み手: チームの内外の技術者（アーキテクト、開発者、インフラのアーキテクト、運用・保守の担当）
- 推奨: はい
- デプロイメントノードは「where an instance of a software system/container is running」で、物理サーバー、仮想マシン、Docker のコンテナ、実行環境（Web サーバー、JVM など）。「Deployment nodes can be nested.」
- DNS、ロードバランサー、ファイアウォールのようなインフラノードを含めてよい。

公式の見本は、デプロイメントノードを入れ子の実線の枠で描き、枠の名前の下に `[Deployment Node: nginx]` のように種類と技術を書いている。コンテナのインスタンスは、コンテナ図と同じ書き方で、ノードの枠の中に置いている。本番環境の見本の図のタイトルは「Deployment View: Internet Banking System - Live」（システムと環境）。見本には、ノードの台数（「x4」など）と、ノードではないまとまりを表す点線の「Group」の枠もある。

## 進め方

1. IaC（Terraform、CloudFormation、CDK）、`docker-compose.yml`、Kubernetes のマニフェスト、CI/CD の設定、開発サーバーの設定など、直接の根拠を読む。根拠に無い環境は描かない。
2. 環境を1つ決める。複数の環境を1枚に混ぜない。環境ごとの違いを見せたいときは、環境ごとに1枚ずつ描き、違いを図の外の文にまとめる。
3. デプロイメントノードの入れ子、その中のコンテナのインスタンス、インフラノードを決める（下の「要素の決め方」）。
4. Mermaid を書き（下の「書式」）、`common.md` の確認の一覧と、下の「この図で確かめること」で確かめて直す。
5. 図、凡例、根拠にしたファイル、推論で決めたこと、描かなかったものを伝える。

## 要素の決め方

- デプロイメントノード: 物理マシン、仮想マシン、OS、Docker のコンテナ、Kubernetes の Pod、実行環境（JVM、Node.js、nginx）、ブラウザ、クラウドのリージョンやサービス。外側から内側へ入れ子にする。
- コンテナのインスタンス: Container 図に出てくるコンテナを、それが動くノードの中に置く。名前と技術は Container 図と同じにする。
- ソフトウェアシステムのインスタンス: 中身を描かないほかのシステムは、`[ソフトウェアシステム]`（`c4ExternalSystem`）として置く。
- インフラノード: ロードバランサー、DNS、ファイアウォール、配信用のサーバーのように、コンテナではないが通り道になるもの。通信の中継（Cloudflare Tunnel、ngrok、リバースプロキシなど）も、この図ではインフラノードとして描く。
- 台数を示すときは、ノードの名前に「x 3」のように書く。
- 人は置かない。公式の主な要素と補助の要素に人が無いため。
- クラウドの事業者のような、ノードではないまとまりは、リージョンなどのデプロイメントノードの名前や技術に書く（`ap-northeast-1 [デプロイメントノード: AWS のリージョン]`）。1つの図の中で、意味の違う枠（ノードとグループ）を混ぜない。

## 書式

- デプロイメントノードは `subgraph <ID>["<名前> [デプロイメントノード: <技術>]"]` から `end`。入れ子にする。技術が無いときは `[デプロイメントノード]` と書く。
- インフラノードは `<ID>@{ shape: rect, label: "<名前><br/>[インフラノード: <技術>]<br/><説明>" }`。
- すべての枠を `class <ID>,<ID>... c4DeploymentNode`（ID の辞書順）でまとめ、その classDef を書く。
- 1つの枠の中は、子のノードの枠を先に、要素を後に書く。
- 矢印には、ノードやコンテナの間の通信の技術・プロトコルを書く（`"注文を送る<br/>[JSON/HTTPS]"`）。
- タイトルは `デプロイメント図: <システム名> - <環境の名前>`。

```mermaid
---
title: "デプロイメント図: 注文システム - 本番環境"
---
flowchart LR
  subgraph region["ap-northeast-1 [デプロイメントノード: AWS のリージョン]"]
    subgraph ecs_cluster["API サーバー x 2 [デプロイメントノード: Amazon ECS on Fargate]"]
      api@{ shape: rounded, label: "API<br/>[コンテナ: Node.js]<br/>注文を受け付ける" }
    end
    subgraph rds["データベースサーバー [デプロイメントノード: Amazon RDS]"]
      order_db@{ shape: cyl, label: "注文データベース<br/>[コンテナ: PostgreSQL]<br/>注文を保存する" }
    end
    load_balancer@{ shape: rect, label: "ロードバランサー<br/>[インフラノード: Application Load Balancer]<br/>HTTPS を受けて API サーバーに振り分ける" }
  end
  subgraph browser["顧客の Web ブラウザ [デプロイメントノード: Chrome, Safari など]"]
    web_app@{ shape: rounded, label: "Web アプリ<br/>[コンテナ: React]<br/>注文画面をブラウザに表示する" }
  end
  web_app -->|"注文を送る<br/>[JSON/HTTPS]"| load_balancer
  load_balancer -->|"要求を振り分ける<br/>[HTTP]"| api
  api -->|"注文を読み書きする<br/>[SQL/TLS]"| order_db
  class browser,ecs_cluster,rds,region c4DeploymentNode
  classDef c4DeploymentNode fill:none,stroke:#444444,color:#444444
  class api c4Container
  class load_balancer c4InfrastructureNode
  class order_db c4Database
  class web_app c4Container
  classDef c4Container fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Database fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4InfrastructureNode fill:#ffffff,stroke:#444444,color:#000000
```

## この図で確かめること

確認の一覧に加えて、次を確かめる。

- 環境が1つで、タイトルに環境の名前があるか
- すべての枠のラベルに `[デプロイメントノード: 技術]` があるか
- すべての要素のラベルに種類の行（コンテナ、インフラノード、ソフトウェアシステム）があるか
- コンテナのインスタンスが、すべてどれかのデプロイメントノードの中にあるか
- コンテナの名前と技術が、Container 図と同じか
- ノードやコンテナの間のプロセス間通信に、技術やプロトコルがあるか
- 人を置いていないか
