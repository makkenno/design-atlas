# System Context 図（C4 のシステムコンテキスト図）の描き方

共通の決まりは `common.md` にある。描く前に、「すべての図」と「C4 の図だけ」の節を読む。

## この図が目指すもの

1つのソフトウェアシステムについて、誰が使い、ほかのどのシステムとつながっているかを、技術者でない人にも1枚で伝えること。技術やプロトコルの細部は描かない。ここから、構造の柱（Container 図）と流れの柱（Usecase 図）の2つへズームする。

## 公式の定義

https://c4model.com/diagrams/system-context による。

- 範囲（Scope）: 「A single software system.」
- 主な要素: 範囲の中のソフトウェアシステム（1つ）
- 補助の要素: 範囲のシステムに直接つながる人とソフトウェアシステム。ほかのシステムは、範囲の外にあり、自分たちが責任を持たないもの。
- 読み手: 技術者も技術者でない人も含む全員
- 推奨: すべてのチームに推奨されている
- 技術、プロトコル、低い段階の細部ではなく、人とソフトウェアシステムに焦点を当てる。

## 進め方

1. コード、設定、README、説明文など、直接の根拠を読む。外部の API を呼んでいるかは、設定のファイルや HTTP クライアントを呼ぶコードで確かめる。
2. 範囲と要素を決める（下の「要素の決め方」）。
3. Mermaid を書き（下の「書式」）、`common.md` の確認の一覧と、下の「この図で確かめること」で確かめて直す。
4. 図、凡例、根拠にしたファイル、推論で決めたこと、描かなかったものを伝える。

## 要素の決め方

- 対象のシステムは1つだけにし、`c4System` にする。
- 人は、システムを直接使う人や役割だけにする。人ごとに `c4Person` で1つ描く。
- ほかのシステムは、対象のシステムと直接やり取りするものだけにする。同じ組織のシステムでも、対象でなければ `c4ExternalSystem` にする。
- 対象のシステムの中身（Web アプリ、データベース、キュー）は描かない。それは Container 図で描く。
- ライブラリやフレームワークは要素にしない。
- 根拠の中でつながりが見つからない相手は描かない。つながる相手が無いなら、人と対象のシステムだけの図でよい。
- 自分たちが起動して動かす他者の製品と、通信の中継は描かない（`common.md` の「要素の種類を決める基準」）。
- 外部のシステムが人へ直接届けるもの（Eメールなど）や、人が外部のシステムを直接使うこと（外部のログイン画面など）があれば、外部のシステムと人のあいだの矢印も描く。対象のシステムの働きが、利用者にどう届くかが分かる。
- 説明は1文にする。人は「どんな人か」、対象のシステムは「利用者に何をできるようにするか」、外部のシステムは「何の役割のサービスか」を書く。実装や端末、技術は書かない。
- 外部のシステムの名前には、製品やサービスの名前をそのまま使い、説明は製品を知らない人にも分かる一般的な役割にする。
- 外のシステムや人が多くて図が混むなら、ビジネスの機能ごとに分ける（`common.md` の「図が混みそうなときの対処」の3）。

## 書式

- 枠（subgraph）を作らない。組織の枠や、社内と社外の枠も描かない。会社や部門の枠で囲んだ図がほしいときは、Landscape 図にする。
- 関係のラベルには、ふつう技術を書かない（公式が「rather than technologies, protocols」としているため）。
- タイトルは `システムコンテキスト図: <システム名>`。

```mermaid
---
title: "システムコンテキスト図: インターネットバンキングシステム"
---
flowchart LR
  customer@{ shape: stadium, label: "個人銀行顧客<br/>[人]<br/>一つ以上の銀行口座を持つ銀行の顧客" }
  banking_system@{ shape: rounded, label: "インターネットバンキングシステム<br/>[ソフトウェアシステム]<br/>顧客に口座の情報を見せ、Web で支払いができるようにする" }
  core_banking@{ shape: rounded, label: "コアバンキングシステム<br/>[ソフトウェアシステム]<br/>顧客情報や口座の管理など、銀行の中心の機能を提供する" }
  email_service@{ shape: rounded, label: "Amazon Web Services SES<br/>[ソフトウェアシステム]<br/>クラウドの Eメール配信サービス" }
  customer -->|"口座の残高を見て、支払いをする"| banking_system
  banking_system -->|"口座の情報を取り、支払いを実行する"| core_banking
  banking_system -->|"顧客への Eメールを頼む"| email_service
  email_service -->|"Eメールを届ける"| customer
  class banking_system c4System
  class core_banking c4ExternalSystem
  class customer c4Person
  class email_service c4ExternalSystem
  classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef c4System fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
```

この見本は、Simon Brown による c4model.com のシステムコンテキスト図の見本「System Context View: Internet Banking System」（https://c4model.com/diagrams/system-context ）をもとにしている。元の図は Creative Commons Attribution 4.0 International（CC BY 4.0、https://creativecommons.org/licenses/by/4.0/ ）で公開されている。ここでは、要素の名前、説明、関係のラベルを日本語に訳し、言い回しを短くし、Mermaid の形に描き直した。元の図からの変更であり、Simon Brown や c4model.com がこの図を作ったり認めたりしたものではない。読み取れる決まりは次のとおり。

- 要素を少なく保つ。人1つ、対象のシステム1つ、外部のシステム2つの計4つ。
- 同じ組織のシステムでも、対象でなければ外部のシステムにする（コアバンキングシステム）。
- 外部のシステムが人へ直接届けるもの（Eメール）の矢印も描く。

## この図で確かめること

確認の一覧に加えて、次を確かめる。

- `c4System` がちょうど1つか
- 人とほかのシステムが、すべて対象のシステムと直接つながっているか。つながりの無い要素が浮いていないか
- コンテナ（アプリやデータベース）や技術の細部が入っていないか
- 枠（subgraph）が無いか
- 技術者でない人が読める言葉になっているか。略語が説明なしで残っていないか
- 説明が1文で、実装や端末、技術の話になっていないか
