# 地図帳を HTML にまとめるとき

共通の決まりは `common.md` の「すべての図」にある。位置の行（`%% layout`）の意味と、図を作り直すときの決まりは、`common.md` の「位置の行」にある。

## この形が目指すもの

地図帳の図を1つの HTML にまとめ、人が flowchart の図とクラス図（State Type 図と Example 図）の箱をドラッグで動かして、読みやすい配置を決められるようにすること。決めた配置は、Mermaid の位置の行（`%% layout`）として取り出し、元の図に戻す。HTML にまとめるのは、依頼されたときだけにする。

## 使うもの

- `assets/atlas-canvas.js`: 埋め込み用の図。1ファイルで動き、file:// で開いた HTML でも動く。大きさは約 4.2MB（gzip で約 1.2MB）。大半は Mermaid のパーサーである。
- `assets/THIRD_PARTY_LICENSES.md`: `atlas-canvas.js` に同梱したライブラリ（React、React Flow、Mermaid など）のライセンス。`atlas-canvas.js` を人に渡すときは、このファイルも一緒に渡す。
- `assets/atlas-example.html`: 見本。架空のネットショップの「注文する」の Dynamic 図、Flowchart 図、State Type 図、Example 図を載せている。

## 進め方

1. 図を描く。図の決まりは、それぞれの図のファイルに従う。
2. HTML を書く。flowchart の図とクラス図（State Type 図と Example 図）は `<pre class="atlas-diagram">` に入れる（下の「書式」）。
3. `assets/atlas-canvas.js` を、HTML と同じフォルダに写す。HTML の `<body>` の最後で `<script src="atlas-canvas.js"></script>` と読む。
4. 人に、HTML をブラウザで開き、箱を動かして「Mermaid をコピー」を押すよう伝える。コピーしたテキストには、全部の箱の位置の行が入る。
5. 人が位置の行を含んだ Mermaid を渡したら、それを元の図にする。作り直すときは、`common.md` の「位置の行」の決まりを守る。

## 書式

```html
<pre class="atlas-diagram">
flowchart LR
  web@{ shape: rounded, label: "Web アプリ&lt;br/&gt;[コンテナ: React]" }
  api@{ shape: rounded, label: "API&lt;br/&gt;[コンテナ: Node.js]" }
  web -->|"注文を送る"| api
  %% layout web 0 200
  %% layout api 320 40
</pre>
<script src="atlas-canvas.js"></script>
```

- `<pre class="atlas-diagram">` の中身は、図の Mermaid そのもの（フロントマターの `title` も含める）。`<pre>` の中の `<` と `&` は、HTML の決まりどおり `&lt;` と `&amp;` にする。ラベルの `<br/>` は `&lt;br/&gt;` と書く。クラス図の `<<interface>>` は `&lt;&lt;interface&gt;&gt;` と書く（そのまま書くと、ブラウザが HTML のタグとして読み、図が壊れる）。
- flowchart の図か、クラス図かは、図の最初の行（`flowchart` / `graph` か `classDiagram`）で決まる。
- 1ページに何枚でも置ける。`<pre class="atlas-diagram">` が、動かせる図に置き換わる。
- 図の高さは、ページの CSS で `.atlas-canvas { height: 600px; }` のように決める。決めなければ 480px。図は Shadow DOM の中に描くので、ページの CSS と図の CSS は互いに影響しない。
- 動かしてまだコピーしていない位置は、ブラウザの localStorage に下書きとして残り、再読み込みしても戻る。コピーすると消える。元の Mermaid が変わったら、古い下書きは使わない。
- 箱の位置を動かせるだけで、名前や線の編集、削除はできない。
- 読み込めない図は `<pre>` のまま残り、すぐ後ろに理由が出る。

クラス図の書式の例：

```html
<pre class="atlas-diagram">
---
title: "State Type 図: 注文する - 注文（Order）"
---
classDiagram
  class PendingOrder {
    status: pending
  }
  class AuthorizingOrder {
    status: authorizing
  }
  PendingOrder ..> AuthorizingOrder : startAuthorization
  %% layout PendingOrder 80 80
</pre>
```

## 動かせる図にしないもの

到達の行列と権限の行列は、HTML の表にする。`class="atlas-diagram"` を付けない。

## 確かめること

- flowchart の図とクラス図（State Type 図と Example 図）がすべて `<pre class="atlas-diagram">` に入っているか
- `atlas-canvas.js` が HTML と同じフォルダにあり、`<script src>` の名前と合っているか
- 図の Mermaid の中の `<` が `&lt;` になっているか（クラス図の `<<interface>>` を含む）
- 位置の行がある図を作り直したとき、位置の行が残り、ノードの ID が変わっていないか
