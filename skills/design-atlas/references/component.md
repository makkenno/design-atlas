# Component 図（C4 のコンポーネント図）の描き方

共通の決まりは `common.md` にある。描く前に、「すべての図」と「C4 の図だけ」の節を読む。

## この図が目指すもの

1つのコンテナ（アプリやサービス）の中が、どんな責任を持つ部品に分かれ、部品どうしと周りのコンテナがどうつながるかを、開発者に1枚で伝えること。ここから State Type 図へズームする（構造の柱）。

## 公式の定義

https://c4model.com/diagrams/component による。

- 範囲（Scope）: 「A single container.」
- 主な要素: 範囲のコンテナの中のコンポーネント。責任と技術・実装の細部を含めて描く。
- 補助の要素: 同じシステムの中のコンテナと、コンポーネントに直接つながる人とソフトウェアシステム
- 読み手: アーキテクトと開発者
- 推奨: いいえ。「only create component diagrams if you feel they add value」。長く使う文書なら自動で作ることも考える。

コンポーネントの定義は https://c4model.com/abstractions/component による。「a grouping of related functionality encapsulated behind a well-defined interface」で、単独では配置できない。

## 進め方

1. 範囲のコンテナのソースを、フォルダの構成、公開しているもの（export、インターフェース、ルーティング）、依存（import）の順に読む。フォルダ名やファイル名だけでコンポーネントを決めない。依存の向きは import の向きで確かめる。
2. 範囲と要素を決める（下の「要素の決め方」）。
3. Mermaid を書き（下の「書式」）、`common.md` の確認の一覧と、下の「この図で確かめること」で確かめて直す。
4. 図、凡例、根拠にしたファイル、どのフォルダやファイルをどのコンポーネントにまとめたか、推論で決めたこと、描かなかったものを伝える。

## 要素の決め方

- 範囲のコンテナは1つだけにする。
- コンポーネントは、1つのインターフェースの後ろにまとまった機能の単位にする。クラス1つずつにはしない。目安は5〜10個。多すぎるなら、責任でまとめ直す。
- コンポーネントの技術には、実装の技術を書く（`React`、`Express`、`TypeScript` など）。
- 同じシステムのほかのコンテナ（呼び出し元のフロントエンド、データベースなど）、人、ほかのシステムは、コンポーネントと直接つながるものだけを置く。
- ライブラリそのものは要素にしない。使っているライブラリは、コンポーネントの技術に書く。
- 矢印が多くて図が混むなら、`common.md` の「図が混みそうなときの対処」の1と4で減らすか分ける。

## 書式

境界は2段にする。

- 外側: 範囲のシステム。ラベルは `"<システム名> [ソフトウェアシステム]"`。
- 内側: 範囲のコンテナ。ラベルは `"<コンテナ名> [コンテナ]"`。コンポーネントはすべてここに置く。
- 同じシステムのほかのコンテナは、外側の枠の中、内側の枠の外に置く。人とほかのシステムは、外側の枠の外に置く。
- コンポーネントどうしの矢印は、同じプロセスの中の呼び出しなので、技術を書かなくてよい。コンテナや外部のシステムとの矢印には技術を書く。
- タイトルは `コンポーネント図: <システム名> - <コンテナ名>`。

```mermaid
---
title: "コンポーネント図: 注文システム - API"
---
flowchart LR
  subgraph order_system["注文システム [ソフトウェアシステム]"]
    subgraph api["API [コンテナ]"]
      order_controller@{ shape: rounded, label: "注文コントローラー<br/>[コンポーネント: Express]<br/>注文の要求を受け取る" }
      order_service@{ shape: rounded, label: "注文サービス<br/>[コンポーネント: TypeScript]<br/>注文の決まりを守って処理する" }
    end
    web_app@{ shape: rounded, label: "Web アプリ<br/>[コンテナ: React]<br/>注文画面をブラウザに表示する" }
    order_db@{ shape: cyl, label: "注文データベース<br/>[コンテナ: PostgreSQL]<br/>注文を保存する" }
  end
  payment@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カード決済を代行する" }
  web_app -->|"注文を送る<br/>[JSON/HTTPS]"| order_controller
  order_controller -->|"注文の処理を頼む"| order_service
  order_service -->|"注文を読み書きする<br/>[SQL]"| order_db
  order_service -->|"支払いを依頼する<br/>[HTTPS]"| payment
  class api,order_system c4Boundary
  classDef c4Boundary fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
  class order_controller c4Component
  class order_db c4Database
  class order_service c4Component
  class payment c4ExternalSystem
  class web_app c4Container
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
  classDef c4Container fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Database fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Component fill:#85bbf0,stroke:#78a8d8,color:#000000
```

## この図で確かめること

確認の一覧に加えて、次を確かめる。

- コンポーネントが、すべて1つのコンテナの境界の中にあるか
- すべてのコンポーネントに技術と責任（説明）があるか
- コンポーネントがクラスや関数の細かさになっていないか
- 矢印の向きが、コードの依存（呼び出し）の向きと合っているか
- 範囲のコンテナの外にあるものが、どれかのコンポーネントと直接つながっているか
