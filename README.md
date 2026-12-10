# design-atlas

「構造と流れのズーム地図」（設計の地図帳）を描くための Agent Skill です。システムを、C4 モデルの構造の図から、ユースケース、関数の流れ、状態の型、値の例まで、段階を追ってズームしながら Mermaid の図にします。

An Agent Skill (written in Japanese) that draws a "design atlas": twelve kinds of Mermaid diagrams that zoom from C4 model views down to use cases, function flows, state types and example values, plus reachability and permission matrices (Markdown tables, with diffs between two revisions) and network access (AWS security groups, NACLs, Kubernetes NetworkPolicy) and permission (AWS IAM, Kubernetes RBAC) diagrams read from infrastructure code.

> [!NOTE]
> 個人用に作ったものを公開しています。サポートや要望への対応はしません。Issue と Pull Request は受け付けていません。使う場合は、自分の責任で中身を確かめてから使ってください。

## 概要

1枚の図に多くの見方を詰めず、2つの柱でシステムを理解します。

- 構造の柱：どんな部品でできているか。
- 流れの柱：1つのユースケースで何が起きるか。

2本の柱は State Type 図で合流し、最後に Example 図で具体的な値を見ます。Deployment 図からは、通信の許可と権限にズームします。どちらも、まず行列（Markdown の表）で「どの組が通るか」「誰が何をできるか」に答え、次に図でその配置を説明します。地図に載っているのは、次の12種類の図と2つの行列です。

| 図 | 答える問い |
| --- | --- |
| Landscape 図 | 会社や部門の範囲に、どんな人とシステムがあり、どうつながるか |
| System Context 図 | 対象のシステムを誰が使い、どの外のシステムとつながるか |
| Container 図 | システムがどのアプリとデータストアでできていて、何で通信するか |
| Component 図 | 1つのコンテナが、どんな責任を持つ部品に分かれるか |
| Deployment 図 | 1つの環境で、どの実行基盤に何を置くか |
| 到達の行列 | 1つの環境で、どの送り元からどの宛先へ通信が通るか。通らない組は、どの関門が止めたか（AWS の SG・NACL、Kubernetes の NetworkPolicy） |
| 通信の許可図 | 到達の行列のうち Deployment 図にある通信が、どの区切りのどのルールで許されているか |
| 権限の行列 | 1つの環境で、どの主体がどのリソースに、読む・書く・消す・管理するのどれをできるか（AWS の IAM、Kubernetes の RBAC） |
| 権限図 | 権限の行列の主体が、どのコンテナのもので、誰が引き受け、どのポリシーで許されたか |
| Usecase 図 | 人がこのシステムで何をするか |
| Dynamic 図 | 1つのユースケースで、どの要素がどの順でやり取りするか |
| Flowchart 図 | 1つのコンポーネントで、どの関数がどの順で呼ばれ、どの型が流れるか |
| State Type 図 | ユースケースが通る状態はどんな型で、どの関数が状態を変えるか |
| Example 図 | 状態の型に、実際にどんな値が入るか |

```mermaid
flowchart TB
  landscape["Landscape 図"] --> context["System Context 図"]
  context -->|"内部構成"| container["Container 図"]
  container --> component["Component 図"]
  container -->|"環境毎の差異表現"| deployment["Deployment 図"]
  deployment -->|"通り道の許可"| reachability["到達の行列"]
  reachability -->|"配置の説明"| network_access["通信の許可図"]
  deployment -->|"動く身元の権限"| permission_matrix["権限の行列"]
  permission_matrix -->|"配置の説明"| permission["権限図"]
  component --> state_type["State Type 図"]
  context -->|"ドメインの分析"| usecase["Usecase 図"]
  usecase -->|"特定のユースケースの流れ"| dynamic["Dynamic 図"]
  dynamic --> flow["Flowchart 図"]
  flow --> state_type
  state_type -->|"具体的な値の例"| example["Example 図"]
```

図は標準の Mermaid で、行列は Markdown の表で出力します。2つの版（git のリビジョンなど）を比べるときは、行列の変わったマスだけを `＋`（新しく通る・できる）、`−`（通らなくなる・できなくなる）、`△`（条件が変わる）の印で示します。図ごとの描き方は [skills/design-atlas/references/](skills/design-atlas/references/) に1図1ファイルで置き、架空のネットショップを題材にした見本を付けています。入口は [skills/design-atlas/SKILL.md](skills/design-atlas/SKILL.md) です。

地図帳を HTML にまとめるときは、flowchart の図とクラス図（State Type 図と Example 図）を、箱をドラッグで動かせる図にできます（`skills/design-atlas/assets/atlas-canvas.js`）。動かした位置は、Mermaid のコメント行（`%% layout <ノードまたはクラスの ID> <x> <y>`）としてコピーし、図に戻せます。`atlas-canvas.js` は、jsDelivr の CDN からタグで版を固定した URL（`https://cdn.jsdelivr.net/gh/makkenno/design-atlas@<タグ>/skills/design-atlas/assets/atlas-canvas.js`）で読むか、HTML と同じフォルダに写して読みます。使い方は [skills/design-atlas/references/html.md](skills/design-atlas/references/html.md) にあります。

## 入れ方

[skills CLI](https://github.com/vercel-labs/skills)（`npx skills`）で入れます。Node.js が必要です。

```sh
# 中身を確かめる
npx skills add makkenno/design-atlas --list

# Claude Code と Codex のユーザー用に入れる
npx skills add makkenno/design-atlas --skill design-atlas -g -a claude-code -a codex
```

プロジェクトの中だけで使う場合は、そのリポジトリで `-g` を外して実行します。更新は `npx skills update -g`、削除は `npx skills remove design-atlas -g` です。

skills CLI を使わない場合は、このリポジトリの `skills/design-atlas/` を、使うエージェントのスキルのフォルダ（Claude Code なら `.claude/skills/design-atlas/`）に写してください。

## atlas-canvas.js を差し替えるとき（メンテナー向け）

jsDelivr は、タグの URL のファイルをずっと同じ中身で配ります。一度 push したタグは動かさず、差し替えるたびに新しいタグを打ちます。

1. 作り直した `atlas-canvas.js` と、同梱したライブラリが変わったときは `THIRD_PARTY_LICENSES.md` を `skills/design-atlas/assets/` に置く。
2. `skills/design-atlas/references/html.md`、`skills/design-atlas/assets/atlas-example.html` の CDN の URL とライセンスのリンクのタグを、次のタグ（`v0.1.0` の次なら `v0.2.0` など）に上げる。`grep -rn "design-atlas@v" skills` と `grep -rn "blob/v" skills` で漏れを探す。
3. 1と2を1つの commit にして main に push し、その commit に次のタグを打って push する（`git tag -a v0.2.0 -m v0.2.0 && git push origin v0.2.0`）。
4. `curl -sI https://cdn.jsdelivr.net/gh/makkenno/design-atlas@v0.2.0/skills/design-atlas/assets/atlas-canvas.js` で、状態コードが 200 になることを確かめる。jsDelivr は GitHub から1ファイル 20MB までしか配らない。

## 出典とライセンス

このリポジトリは [MIT License](LICENSE) で公開しています。

もとにした考え方と、引用した資料は次のとおりです。

- C4 モデル（Simon Brown、https://c4model.com/ ）：c4model.com のページと見本の図は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開されています。スキルの中の英語の引用はそれぞれのページからのものです。`references/system-context.md` の見本の図は、c4model.com のシステムコンテキスト図の見本を日本語に訳し、Mermaid に描き直したものです。これらの部分には MIT ではなく CC BY 4.0 が当てはまります。
- SUDO モデリング（little-hands' note「10分でわかるドメインモデリング」、https://little-hand-s.notion.site/10-f79853f8e1e54f429e14ad9cecc87f35 ）：ユースケース図とオブジェクト図の考え方を参考にしました。
- 関数型ドメインモデリング（Scott Wlaschin『Domain Modeling Made Functional』、https://pragprog.com/titles/swdddf/domain-modeling-made-functional/ ）：状態ごとに型を分ける考え方を参考にしました。
- 通信の許可図と権限図、到達の行列と権限の行列：C4 モデルには無い、このスキルが足したものです。AWS（https://docs.aws.amazon.com/ ）と Kubernetes（https://kubernetes.io/docs/ ）の公式ドキュメントの定義に沿っています。引用した英語はそれぞれのページからのもので、ページの URL は `references/network-access.md` と `references/permission.md` にあります。
- 埋め込み用の図（`skills/design-atlas/assets/atlas-canvas.js`）：React、React Flow、Mermaid などのライブラリを1つのファイルに同梱しています。同梱したライブラリは、それぞれのライセンス（MIT、ISC、BSD-3-Clause、Apache-2.0 など）に従います。名前、版、ライセンスの本文は [skills/design-atlas/assets/THIRD_PARTY_LICENSES.md](skills/design-atlas/assets/THIRD_PARTY_LICENSES.md) にあります。atlas-canvas.js を写して人に渡すときは、THIRD_PARTY_LICENSES.md も一緒に渡してください。CDN から読む HTML では、同じタグの THIRD_PARTY_LICENSES.md へのリンクを書いてください。
- 行列と差分の形：cyclonus の probe の真理値表（https://github.com/mattfenwick/cyclonus ）、np-guard の netpol-analyzer の list と diff の出力（https://github.com/np-guard/netpol-analyzer ）、rakkess の表（https://github.com/corneliusweig/rakkess ）を参考にしました。コードや出力は取り込んでいません。

このスキルは、上のどの作者や団体とも関係がなく、認められたものでもありません。
