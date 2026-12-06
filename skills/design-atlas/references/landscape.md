# Landscape 図（C4 のシステムランドスケープ図）の描き方

共通の決まりは `common.md` にある。描く前に、「すべての図」と「C4 の図だけ」の節を読む。

## この図が目指すもの

会社、組織、部門のような範囲に、どんな人とソフトウェアシステムがあり、それらがどうつながっているかの地図を、技術者でない人にも1枚で伝えること。個々のシステムの中身は描かない。地図の始まりの図で、ここから気になるシステムを選んで System Context 図へズームする。

## 公式の定義

https://c4model.com/diagrams/system-landscape による。

- 範囲（Scope）: 「An enterprise/organisation/department/etc.」
- 主な要素: 「People and software systems related to the chosen scope.」
- 読み手: チームの内外の、技術者と技術者でない人
- 推奨: はい。特に大きな組織で。
- 「a system landscape diagram is really just a system context diagram without a specific focus on a particular software system」。

公式の見本は、範囲（銀行）を点線の枠で囲み、社外のサービスを別の点線の枠に置いている。見本の凡例は、この点線の枠を「Group」と呼び、枠のラベルに種類の名前を付けていない。

## 進め方

1. システムの一覧、構成の資料、各システムの README や連携の設定など、直接の根拠を読む。名前や要約だけでつながりを決めない。
2. 範囲（会社、部門など）を決め、範囲の中の人とシステム、範囲の外でつながるシステムを決める（下の「要素の決め方」）。
3. Mermaid を書き（下の「書式」）、`common.md` の確認の一覧と、下の「この図で確かめること」で確かめて直す。
4. 図、凡例、根拠にした資料、推論で決めたこと、描かなかったものを伝える。

## 要素の決め方

- 範囲の中のソフトウェアシステムを、すべて `c4System` にし、範囲のグループの枠の中に置く。どれか1つを特別扱いしない。
- 範囲の中の人（社員、担当部署）も、範囲のグループの枠の中に置く。範囲の外の人（顧客）とシステムは、枠の外に置く。
- 範囲の外のシステムが同じ会社のものなら、その会社の枠をもう1つ作って中に置いてよい。
- 範囲の外で、範囲の中のシステムや人とつながるシステムを `c4ExternalSystem` にする。
- 人は、内外を問わず `c4Person` にし、内外の違いは説明に書く（「注文された商品を出荷する社員」）。
- システムの中身（コンテナ、技術）、通信の中継、システムの中で動かす他者の製品は描かない。
- 矢印は、人とシステム、システムどうしの直接のやり取りだけにする。技術の行は書かない。
- 範囲のシステムが多くて図が混むなら、グループごとに1枚に分ける（`common.md` の「図が混みそうなときの対処」の2）。

## 書式

- 範囲のグループは `subgraph <ID>["<範囲の名前>"]` から `end`。ラベルに `[...]` の種類を付けない。
- グループの後ろに `class <ID>[,<ID>...] c4Group` と、その classDef を書く。
- 矢印は `-->|"<説明>"|` だけにする。
- タイトルは `システムランドスケープ図: <範囲の名前>`。

```mermaid
---
title: "システムランドスケープ図: サンプル商店"
---
flowchart LR
  subgraph sample_shop["サンプル商店"]
    order_system@{ shape: rounded, label: "注文システム<br/>[ソフトウェアシステム]<br/>Web で注文を受け付けて管理する" }
    inventory_system@{ shape: rounded, label: "在庫管理システム<br/>[ソフトウェアシステム]<br/>在庫と出荷の指示を管理する" }
    warehouse_staff@{ shape: stadium, label: "倉庫担当者<br/>[人]<br/>注文された商品を出荷する社員" }
  end
  customer@{ shape: stadium, label: "顧客<br/>[人]<br/>Web で商品を注文する人" }
  payment_service@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カード決済を代行する外部のサービス" }
  customer -->|"商品を選んで注文する"| order_system
  order_system -->|"支払いを依頼する"| payment_service
  order_system -->|"出荷を指示する"| inventory_system
  warehouse_staff -->|"出荷を記録する"| inventory_system
  class sample_shop c4Group
  classDef c4Group fill:none,stroke:#444444,stroke-dasharray:2 4,color:#444444
  class customer c4Person
  class inventory_system c4System
  class order_system c4System
  class payment_service c4ExternalSystem
  class warehouse_staff c4Person
  classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef c4System fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
```

## この図で確かめること

確認の一覧に加えて、次を確かめる。

- 範囲の中のシステムがすべて `c4System`、範囲の外のシステムがすべて `c4ExternalSystem` になっているか
- タイトルの範囲（組織や部門の名前）と、図の中の要素が合っているか
- システムの中身や技術が入っていないか。矢印に技術の行を書いていないか
- どこともつながらない要素が無いか。あるなら、根拠を読み直す
- 範囲の中のシステムと人が、すべて範囲のグループの枠の中にあり、範囲の外のものが枠の外にあるか
