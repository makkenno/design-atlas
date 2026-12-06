# 見本：ネットショップの「注文する」

架空のネットショップを題材に、System Context 図から Example 図まで、流れの柱を上から順にズームした見本。図の根拠にしたコードは架空のもので、`sample/src/orders/` にある（TypeScript と zod）。`file:line` は、`sample/src/orders/` からの位置を示す。

題材のあらすじ：購入者が注文を確定すると、注文は `pending`（支払い待ち）で保存される。支払いのワーカーが数秒ごとに待っている注文を1件取り、在庫を確かめてから、外部の決済サービスにカードの支払いの承認を頼む。結果に合わせて、注文は `paid`、`declined`、`failed` になるか、もう一度試すために `pending` に戻る。

## 0. System Context 図（地図の入口）

```mermaid
---
title: "システムコンテキスト図: ネットショップ"
---
flowchart LR
  customer@{ shape: stadium, label: "購入者<br/>[人]<br/>Web で商品を注文する人" }
  warehouse_staff@{ shape: stadium, label: "倉庫の担当者<br/>[人]<br/>注文の品を発送する社員" }
  shop@{ shape: rounded, label: "ネットショップ<br/>[ソフトウェアシステム]<br/>商品を探して注文し、配送の状況を見られるようにする" }
  payment_service@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カードの支払いを承認する外部のサービス" }
  customer -->|"商品を探して注文する"| shop
  warehouse_staff -->|"発送した注文を記録する"| shop
  shop -->|"カードの支払いの承認を頼む"| payment_service
  class customer c4Person
  class payment_service c4ExternalSystem
  class shop c4System
  class warehouse_staff c4Person
  classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef c4System fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
```

- 根拠：購入者の入口は `presentation/routes.ts:9`（注文する）と `presentation/routes.ts:10`（取り消す）。決済サービスの呼び出しは `adapters/card-payment-gateway.ts:8`。
- 倉庫の担当者の入口は、見本のコードには無い（推論：発送を記録する画面があるものとした）。
- 凡例：濃い青の楕円＝人、青の角丸＝対象のシステム、灰の角丸＝外部のシステム、矢印＝一方向の関係。

## 1. Usecase 図（ドメインの分析）

```mermaid
---
title: "Usecase 図: ネットショップ - 注文と配送"
---
flowchart LR
  subgraph shop["ネットショップ [システム]"]
    subgraph zoom_scope["ズームする範囲"]
      place_order@{ shape: rounded, label: "注文する" }
    end
    search_items@{ shape: rounded, label: "商品を探す" }
    cancel_order@{ shape: rounded, label: "注文を取り消す" }
    track_delivery@{ shape: rounded, label: "配送の状況を見る" }
    ship_order@{ shape: rounded, label: "注文の品を発送する" }
  end
  customer@{ shape: stadium, label: "購入者" }
  warehouse_staff@{ shape: stadium, label: "倉庫の担当者" }
  customer --- search_items
  customer --- place_order
  customer --- cancel_order
  customer --- track_delivery
  warehouse_staff --- ship_order
```

- 根拠：「注文する」は `presentation/routes.ts:9` → `application/order-service.ts:7`、「注文を取り消す」は `presentation/routes.ts:10` → `application/order-service.ts:14`。
- 「商品を探す」「配送の状況を見る」「注文の品を発送する」は、見本のコードには無い（推論：ネットショップに普通あるものとして置いた）。
- 次にズームするのは「注文する」。

## 2. Dynamic 図（特定のユースケースの流れ）

コンポーネントの段階で描く。次に Flowchart 図へズームするため。

```mermaid
---
title: "ダイナミック図: ネットショップ - 注文する"
---
flowchart LR
  subgraph shop["ネットショップ [ソフトウェアシステム]"]
    subgraph api_server["API サーバー [コンテナ]"]
      order_api@{ shape: rounded, label: "注文の API<br/>[コンポーネント: Hono]<br/>注文を受け付けて保存する" }
      payment_worker@{ shape: rounded, label: "支払いのワーカー<br/>[コンポーネント: TypeScript]<br/>待っている注文の支払いを1件ずつ確かめる" }
      payment_gateway@{ shape: rounded, label: "決済のアダプター<br/>[コンポーネント: TypeScript]<br/>決済サービスの API を呼ぶ" }
    end
    web_app@{ shape: rounded, label: "Web アプリ<br/>[コンテナ: React]<br/>商品と注文の画面を表示する" }
    database@{ shape: cyl, label: "データベース<br/>[コンテナ: PostgreSQL]<br/>注文と在庫を保存する" }
  end
  customer@{ shape: stadium, label: "購入者<br/>[人]<br/>商品を買う人" }
  payment_service@{ shape: rounded, label: "決済サービス<br/>[ソフトウェアシステム]<br/>カードの支払いを承認する" }
  customer -->|"1: 注文を確定する"| web_app
  web_app -->|"2: 注文を送る<br/>[JSON/HTTPS]"| order_api
  order_api -->|"3: 注文を pending で保存する<br/>[SQL]"| database
  payment_worker -->|"4: 次の注文を取り、在庫を確かめる<br/>[SQL]"| database
  payment_worker -->|"5: 支払いの承認を頼む"| payment_gateway
  payment_gateway -->|"6: カードの支払いを承認してもらう<br/>[JSON/HTTPS]"| payment_service
  payment_worker -->|"7: 結果に合わせて注文を保存する<br/>[SQL]"| database
  class api_server,shop c4Boundary
  classDef c4Boundary fill:none,stroke:#444444,stroke-dasharray:6 4,color:#444444
  class customer c4Person
  class database c4Database
  class order_api c4Component
  class payment_gateway c4Component
  class payment_service c4ExternalSystem
  class payment_worker c4Component
  class web_app c4Container
  classDef c4Person fill:#08427b,stroke:#073b6f,color:#ffffff
  classDef c4ExternalSystem fill:#999999,stroke:#8a8a8a,color:#ffffff
  classDef c4Container fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Database fill:#438dd5,stroke:#3c7fc0,color:#ffffff
  classDef c4Component fill:#85bbf0,stroke:#78a8d8,color:#000000
```

- 根拠：1〜3 は `presentation/routes.ts:9` → `application/order-service.ts:7`（`placeOrder` で作り、`application/order-service.ts:9` で保存）。4 は `application/payment-worker.ts:6`（`claimOrder`）。5 は `application/payment-worker.ts:45`。6 は `adapters/card-payment-gateway.ts:8`。7 は `application/payment-worker.ts:46`。
- 支払いのワーカーは、タイマーが数秒ごとに呼ぶ（`application/payment-worker.ts:39` のコメント）。タイマーは要素にしなかった。
- 決済サービスからの応答の矢印は描かず、6 の説明に含めた。
- 凡例：濃い青の楕円＝人、灰の角丸＝外部のシステム、水色の角丸＝コンテナ、円柱＝データベース、薄い水色の角丸＝コンポーネント、破線の枠＝境界。

## 3. Flowchart 図（支払いのワーカーにズーム）

Dynamic 図の「支払いのワーカー」にズームし、処理の区切りで2枚に分けた。

### 注文を取る（claimOrder）

```mermaid
---
title: "Flowchart 図: 注文する - 支払いのワーカー - 注文を取る（claimOrder）"
---
flowchart TB
  next_pending@{ shape: rect, label: "nextPending<br/>アダプター" }
  has_stock@{ shape: diam, label: "hasAll<br/>在庫がある？" }
  start_authorization@{ shape: rect, label: "startAuthorization<br/>ドメイン" }
  cancel_order@{ shape: rect, label: "cancelOrder<br/>ドメイン" }
  save_order@{ shape: cyl, label: "save<br/>アダプター" }
  next_pending -->|"PendingOrder"| has_stock
  has_stock -->|"在庫がある"| start_authorization
  has_stock -.->|"在庫が無い"| cancel_order
  start_authorization -->|"AuthorizingOrder"| save_order
  cancel_order -.->|"CancelledOrder"| save_order
```

- 根拠：`nextPending` は `application/payment-worker.ts:8`、`hasAll` は `application/payment-worker.ts:13`、`cancelOrder` は `application/payment-worker.ts:14` と `domain/transitions.ts:74`、`startAuthorization` は `application/payment-worker.ts:17` と `domain/transitions.ts:40`、`save` は `application/payment-worker.ts:14,18`。
- 待っている注文が無いとき（`nextPending` が null）は、何もせずに終わる。矢印にしなかった。
- 在庫が無い道は、注文の目的どおりに進まないので失敗の道（点線）にした。

### 支払いを確かめる（runPaymentWorker）

```mermaid
---
title: "Flowchart 図: 注文する - 支払いのワーカー - 支払いを確かめる（runPaymentWorker）"
---
flowchart TB
  to_payment_request@{ shape: rect, label: "toPaymentRequest<br/>アプリケーション" }
  authorize@{ shape: rect, label: "authorize<br/>アダプター" }
  result_kind@{ shape: diam, label: "支払いの結果は？" }
  can_retry@{ shape: diam, label: "canRetry<br/>もう一度試せる？" }
  mark_paid@{ shape: rect, label: "markPaid<br/>ドメイン" }
  mark_declined@{ shape: rect, label: "markDeclined<br/>ドメイン" }
  retry_later@{ shape: rect, label: "retryLater<br/>ドメイン" }
  fail_order@{ shape: rect, label: "failOrder<br/>ドメイン" }
  save_order@{ shape: cyl, label: "save<br/>アダプター" }
  to_payment_request -->|"PaymentRequest"| authorize
  authorize -->|"PaymentResult"| result_kind
  result_kind -->|"PaymentId（承認）"| mark_paid
  result_kind -.->|"断られた"| mark_declined
  result_kind -.->|"PaymentError（エラー）"| can_retry
  can_retry -.->|"試せる"| retry_later
  can_retry -.->|"試せない"| fail_order
  mark_paid -->|"PaidOrder"| save_order
  mark_declined -.->|"DeclinedOrder"| save_order
  retry_later -.->|"PendingOrder"| save_order
  fail_order -.->|"FailedOrder"| save_order
```

- 根拠：`toPaymentRequest` は `application/payment-worker.ts:22`、`authorize` は `application/payment-worker.ts:45` と `adapters/card-payment-gateway.ts:5`、分かれ道は `application/payment-worker.ts:29`（`decideAfterPayment`）、`canRetry` は `domain/transitions.ts:93`、`markPaid` は `domain/transitions.ts:58`、`markDeclined` は `domain/transitions.ts:66`、`retryLater` は `domain/transitions.ts:50`、`failOrder` は `domain/transitions.ts:84`、`save` は `application/payment-worker.ts:46`。
- `decideAfterPayment` は、分かれ道をまとめた関数なので、四角にせず「支払いの結果は？」のひし形で表した。
- 再試行（`retryLater`）は、いずれ支払いに進むかもしれないが、この処理の中では目的どおりに進まないので失敗の道（点線）にした。

## 4. State Type 図（状態の型と遷移）

```mermaid
---
title: "State Type 図: 注文する - 注文（Order）"
---
classDiagram
  class PendingOrder {
    status: pending
    cancelledAt: never
    lastError?: PaymentError
    lastTriedAt: Timestamp | null
    paidAt: null
    paymentId: never
  }
  class AuthorizingOrder {
    status: authorizing
    cancelledAt: never
    lastError?: PaymentError
    lastTriedAt: Timestamp
    paidAt: null
    paymentId: never
  }
  class PaidOrder {
    status: paid
    cancelledAt: never
    lastError: never
    lastTriedAt: Timestamp
    paidAt: Timestamp
    paymentId: PaymentId
  }
  class DeclinedOrder {
    status: declined
    cancelledAt: never
    lastError: never
    lastTriedAt: Timestamp
    paidAt: null
    paymentId: never
  }
  class CancelledOrder {
    status: cancelled
    cancelledAt: Timestamp
    lastError?: PaymentError
    lastTriedAt: Timestamp | null
    paidAt: null
    paymentId: never
  }
  class FailedOrder {
    status: failed
    cancelledAt: never
    lastError: PaymentError
    lastTriedAt: Timestamp
    paidAt: null
    paymentId: never
  }
  PendingOrder ..> AuthorizingOrder : startAuthorization
  AuthorizingOrder ..> PendingOrder : retryLater
  AuthorizingOrder ..> PaidOrder : markPaid
  AuthorizingOrder ..> DeclinedOrder : markDeclined
  AuthorizingOrder ..> FailedOrder : failOrder
  PendingOrder ..> CancelledOrder : cancelOrder
```

- 根拠：型は `domain/order.ts:24`（PendingOrder）、`:33`（AuthorizingOrder）、`:42`（PaidOrder）、`:52`（DeclinedOrder）、`:61`（CancelledOrder）、`:70`（FailedOrder）。遷移の関数は `domain/transitions.ts:40,50,58,66,74,84`。
- どの状態も同じ型で持つ欄（`attempts`、`customerId`、`id`、`items`、`placedAt`、`total`。`domain/order.ts:14`）は省いた。
- 注文を作る `placeOrder`（`domain/transitions.ts:22`）は、元の状態が無いので矢印にしなかった。

### 図と図のあいだの検査

1. **型では許されるのに、どこからも呼ばれない遷移**：`cancelOrder` の引数は `PendingOrder | AuthorizingOrder`（`domain/transitions.ts:74`）なので、authorizing → cancelled が型の上では書ける。しかし、呼ぶ場所は `application/payment-worker.ts:14`（`nextPending` の戻り値で PendingOrder）と `application/order-service.ts:15`（引数が PendingOrder）だけで、AuthorizingOrder を渡す場所は無い。引数を `PendingOrder` だけに狭められる候補。図には、呼ぶ場所のある pending → cancelled だけを描いた。
2. **どこからも行けない状態、出られない状態**：行けない状態は無い（pending は `placeOrder` で作られる）。出られない状態は paid、declined、cancelled、failed の4つ。declined、cancelled、failed は終わりの状態として意図したものと読める（推論）。paid は、Usecase 図の「注文の品を発送する」で次の状態へ進むはずだが、見本のコードにはその状態も関数も無い（未確認）。
3. **「持ってもよい」の欄が、2種類の状態をまとめているもの**：pending の `lastTriedAt` と `lastError` は、`placeOrder`（`domain/transitions.ts:22`）で作ると `null` と無しで、`retryLater`（`domain/transitions.ts:50`）で戻ると値を持つ。「まだ試していない注文」と「再試行を待つ注文」が1つの型にまとまっている。authorizing の `lastError` も同じで、1回目の試行と再試行で違う。下の Example 図で例を並べる。
4. **地図の抜け**：Usecase 図の5つのユースケースのうち、Dynamic 図があるのは「注文する」だけ。「商品を探す」「注文を取り消す」「配送の状況を見る」「注文の品を発送する」には Dynamic 図が無い。

## 5. Example 図（具体的な値の例）

検査の3で見つけた pending の2種類を、値で並べる。

```mermaid
---
title: "Example 図: 注文する - PendingOrder の2つの例"
---
classDiagram
  class pending_new {
    status: pending
    attempts: 0
    lastError: 無し
    lastTriedAt: null
  }
  class authorizing_first {
    status: authorizing
    attempts: 1
    lastError: 無し
    lastTriedAt: 2026-01-15T10:00:00Z
  }
  class pending_retry {
    status: pending
    attempts: 1
    lastError: timeout
    lastTriedAt: 2026-01-15T10:00:00Z
  }
  pending_new ..> authorizing_first : startAuthorization
  authorizing_first ..> pending_retry : retryLater
```

- `pending_new` は `placeOrder`（`domain/transitions.ts:22`）で作った例。`lastTriedAt` は `null`、`lastError` は無し。
- `authorizing_first` は `startAuthorization`（`domain/transitions.ts:40`）で1回目の試行に入った例。`lastTriedAt` に試した時刻が入る。
- `pending_retry` は、決済サービスが時間切れになり、`retryLater`（`domain/transitions.ts:50`）で待ちに戻った例。`lastTriedAt` は前の試行の時刻のまま、`lastError` に `timeout` が入る。
- 値は、関数の中身から組み立てた架空のもの。
