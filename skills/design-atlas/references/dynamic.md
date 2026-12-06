# Dynamic 図（C4 のダイナミック図）の描き方

共通の決まりは `common.md` にある。描く前に、「すべての図」と「C4 の図だけ」の節を読む。

## この図が目指すもの

1つのユースケースが動くとき、どの要素がどの順で何をやり取りするかを伝えること。静的な図のすべての関係ではなく、そのユースケースで起きるやり取りだけを順番付きで描く。Usecase 図で選んだユースケースから来て、ここから Flowchart 図へズームする。

## 公式の定義

https://c4model.com/diagrams/dynamic による。

- 範囲（Scope）: 「A particular feature, story, use case, etc.」
- 要素: 「Your choice - you can show software systems, containers, or components interacting at runtime.」
- 読み手: チームの内外の、技術者と技術者でない人
- 推奨: いいえ。「dynamic diagrams should be used sparingly to show interesting/recurring patterns」
- UML のコミュニケーション図がもとで、「a free-form arrangement of diagram elements with numbered interactions to indicate ordering」。協調（collaboration）の形とシーケンスの形の2つの見本があり、同じ情報を違う見せ方で示す。

公式の見本は、矢印のラベルを「1: Submits credentials to」のように番号とコロンで始め、技術を次の行に `[JSON/HTTP]` と書いている。協調の形の見本では、要素をソフトウェアシステムとコンテナの境界で囲んでいる。

## 形の選び方

協調の形（フローチャートに番号付きの矢印）で描く。公式は2つの形を同等としていて、協調の形なら、ほかの C4 の図と同じ要素の種類、色、枠、矢印の書き方がそのまま使えるため。シーケンスの形がほしいと言われたら、Mermaid の `sequenceDiagram` で別に出してよい。

描く要素の段階は1つにそろえる。

| 描く要素 | 枠 | 次にズームする図 |
| --- | --- | --- |
| ソフトウェアシステムと人 | 作らない | Container の段階の Dynamic 図 |
| コンテナ（と人、ほかのシステム） | 範囲のシステム | Component の段階の Dynamic 図 |
| コンポーネント（と同じシステムのコンテナ、人、ほかのシステム） | 範囲のシステムと、その中のコンテナ | Flowchart 図 |

Flowchart 図へズームするなら、コンポーネントの段階で描く。

## 進め方

1. ユースケースを1つに決め、その処理を、入口（画面の操作、API のルート、タイマー）から順にコードで追う。呼び出しの順と、どこで別のプロセスやデータストアに出るかを確かめる。名前や要約だけで順番を決めない。
2. 描く要素の段階を決め、そのユースケースに出てくる要素だけを選ぶ（下の「要素の決め方」）。
3. Mermaid を書き（下の「書式」）、`common.md` の確認の一覧と、下の「この図で確かめること」で確かめて直す。
4. 図、凡例、根拠にしたファイル（処理を追った関数の並びと `file:line`）、推論で決めたこと、省いたやり取りを伝える。

## 要素の決め方

- 1つの図に描く要素の段階は1つにそろえる。補助として、同じシステムのコンテナ、人、ほかのシステムは置いてよい。
- そのユースケースのやり取りに出てこない要素は描かない。
- 通信の中継は要素にせず、関係の技術に書く（`common.md` の「要素の種類を決める基準」）。
- 戻り（応答）の矢印は、ふつう描かない。応答で受け取るものは、行きの矢印の説明に含める（「支払いを依頼し、結果を受け取る」）。同じ2つの要素のあいだの逆向きの矢印は、ツールによっては重なってラベルが読めなくなるため。公式の見本は戻りを別の矢印で描いているので、描かなかったことを図の外の文で伝える。
- 戻りが、まったく別の要素への新しいやり取りなら（結果を別のサービスへ通知するなど）、普通の矢印として番号を付けて描く。
- タイマーやワーカーのように、人の操作と別に動き出す処理は、その起点の要素からの矢印として番号を続ける。起点（タイマーの間隔など）は図の外の文に書く。

## 書式

要素と枠の書き方は、選んだ段階の図（Container 図、Component 図）と同じにする。

- 矢印のラベルは `"<番号>: <説明>"` にする。番号は1から順に、Mermaid の行の順もその順にする。技術があれば次の行に書く（`"5: 図を書き込む<br/>[IndexedDB API]"`）。
- 矢印は一方向にする。同じ2つの要素のあいだに逆向きの矢印を足さない。
- タイトルは `ダイナミック図: <システム名> - <ユースケースの名前>`。

見本（コンポーネントの段階）は `sample-online-shop.md` の「2. Dynamic 図」にある。コンテナの段階なら、次のように書く。

```mermaid
---
title: "ダイナミック図: 注文システム - 注文する"
---
flowchart LR
  subgraph order_system["注文システム [ソフトウェアシステム]"]
    web_app@{ shape: rounded, label: "Web アプリ<br/>[コンテナ: React]<br/>注文画面をブラウザに表示する" }
    api@{ shape: rounded, label: "API<br/>[コンテナ: Node.js]<br/>注文を受け付ける" }
    order_db@{ shape: cyl, label: "注文データベース<br/>[コンテナ: PostgreSQL]<br/>注文を保存する" }
  end
  customer@{ shape: stadium, label: "顧客<br/>[人]<br/>商品を注文する人" }
  payment@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カード決済を代行する" }
  customer -->|"1: 注文を確定する"| web_app
  web_app -->|"2: 注文を送る<br/>[JSON/HTTPS]"| api
  api -->|"3: 支払いを依頼する<br/>[HTTPS]"| payment
  api -->|"4: 注文を保存する<br/>[SQL]"| order_db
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

## この図で確かめること

確認の一覧に加えて、次を確かめる。

- すべての矢印に番号があり、1から抜けなく続き、行の順と番号の順が合っているか
- 番号の順が、コードで追った処理の順と合っているか
- タイトルに、範囲のユースケースが書いてあるか
- そのユースケースに出てこない要素や矢印が入っていないか
- 要素の段階が1つにそろっているか
- 別のプロセスやデータストアに出る矢印に、技術があるか
- 同じ2つの要素のあいだに逆向きの矢印が無いか
