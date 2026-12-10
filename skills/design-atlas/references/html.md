# 地図帳を HTML にまとめるとき

共通の決まりは `common.md` の「すべての図」にある。位置の行（`%% layout`）の意味と、図を作り直すときの決まりは、`common.md` の「位置の行」にある。

## この形が目指すもの

地図帳の図を1つの HTML にまとめ、人が flowchart の図とクラス図（State Type 図と Example 図）の箱をドラッグで動かして、読みやすい配置を決められるようにすること。決めた配置は、Mermaid の位置の行（`%% layout`）として取り出し、元の図に戻す。HTML にまとめるのは、依頼されたときだけにする。

## 使うもの

- `assets/atlas-canvas.js`: 埋め込み用の図。1ファイルで動き、file:// で開いた HTML でも動く。大きさは約 4.2MB（gzip で約 1.2MB）。大半は Mermaid のパーサーである。
- `assets/THIRD_PARTY_LICENSES.md`: `atlas-canvas.js` に同梱したライブラリ（React、React Flow、Mermaid など）のライセンス。
- `assets/atlas-example.html`: 見本。架空のネットショップの「注文する」の Dynamic 図、Flowchart 図、State Type 図、Example 図を載せている。

## atlas-canvas.js の読み込み方

読み込み方は2つある。基本は CDN から読む形にする。

### 基本の形：CDN から読む

jsDelivr が配信する GitHub のファイルを、タグで版を固定して読む。HTML は1つのファイルだけで渡せる。

```html
<script src="https://cdn.jsdelivr.net/gh/makkenno/design-atlas@v0.1.0/skills/design-atlas/assets/atlas-canvas.js"></script>
<!-- atlas-canvas.js が同梱するライブラリのライセンス: https://github.com/makkenno/design-atlas/blob/v0.1.0/skills/design-atlas/assets/THIRD_PARTY_LICENSES.md -->
```

- URL の `@` の後ろには、タグ（`v0.1.0` など）を書く。使えるタグは https://github.com/makkenno/design-atlas/tags で確かめ、新しいものを使う。
- `@main` のようなブランチの名前は使わない。jsDelivr はブランチの URL を最大12時間キャッシュするので、新しい `atlas-canvas.js` がいつ届くか読めない。タグの URL の中身は変わらないので、HTML を開くたびに同じ図になる。
- 開く人のブラウザが cdn.jsdelivr.net につながる必要がある。

### もう一つの形：同じフォルダに写す

ネットにつながらない場所で開く HTML では、`assets/atlas-canvas.js` を HTML と同じフォルダに写し、相対パスで読む。

```html
<script src="atlas-canvas.js"></script>
```

- HTML を渡すときは、`atlas-canvas.js` と `THIRD_PARTY_LICENSES.md` も同じフォルダに入れて一緒に渡す。

### どちらを選ぶか

- 開く人がネットにつながり、HTML を1つのファイルで渡したいときは、CDN の形にする。たいていはこちらでよい。
- ネットにつながらない場所で開く、または外のサーバーに頼りたくないときは、同じフォルダの形にする。渡すものは3つのファイルになる。
- どちらか決められないときは、CDN の形にする。

### ライセンスの扱い

`atlas-canvas.js` は、同梱したライブラリのライセンスに従う。

- CDN の形では、HTML にライブラリのコードを入れず、jsDelivr が GitHub の公開されたファイルを配る。同じタグには `THIRD_PARTY_LICENSES.md` もある。HTML に `THIRD_PARTY_LICENSES.md` を添える必要はないが、上の例のように、`<script>` の近くに同じタグの `THIRD_PARTY_LICENSES.md` へのリンクをコメントで書く。
- 同じフォルダの形では、`atlas-canvas.js` を写して渡すことになるので、`THIRD_PARTY_LICENSES.md` も必ず一緒に渡す。

## 進め方

1. 図を描く。図の決まりは、それぞれの図のファイルに従う。
2. HTML を書く。flowchart の図とクラス図（State Type 図と Example 図）は `<pre class="atlas-diagram">` に入れる（下の「書式」）。
3. 読み込み方を決める（上の「どちらを選ぶか」）。HTML の `<body>` の最後で `atlas-canvas.js` を `<script src>` で読む。同じフォルダの形では、`assets/atlas-canvas.js` と `assets/THIRD_PARTY_LICENSES.md` を HTML と同じフォルダに写す。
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
<script src="https://cdn.jsdelivr.net/gh/makkenno/design-atlas@v0.1.0/skills/design-atlas/assets/atlas-canvas.js"></script>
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
- CDN の形では、`<script src>` の URL がブランチ（`@main` など）でなくタグを指しているか。`THIRD_PARTY_LICENSES.md` へのリンクも同じタグか
- 同じフォルダの形では、`atlas-canvas.js` と `THIRD_PARTY_LICENSES.md` が HTML と同じフォルダにあり、`<script src>` の名前と合っているか
- 図の Mermaid の中の `<` が `&lt;` になっているか（クラス図の `<<interface>>` を含む）
- 位置の行がある図を作り直したとき、位置の行が残り、ノードの ID が変わっていないか
