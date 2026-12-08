# design-atlas

「構造と流れのズーム地図」（設計の地図帳）を描くための Agent Skill です。システムを、C4 モデルの構造の図から、ユースケース、関数の流れ、状態の型、値の例まで、段階を追ってズームしながら Mermaid の図にします。

An Agent Skill (written in Japanese) that draws a "design atlas": twelve kinds of Mermaid diagrams that zoom from C4 model views down to use cases, function flows, state types and example values, plus network access (AWS security groups, NACLs, Kubernetes NetworkPolicy) and permission (AWS IAM, Kubernetes RBAC) diagrams read from infrastructure code.

> [!NOTE]
> 個人用に作ったものを公開しています。サポートや要望への対応はしません。Issue と Pull Request は受け付けていません。使う場合は、自分の責任で中身を確かめてから使ってください。

## 概要

1枚の図に多くの見方を詰めず、2つの柱でシステムを理解します。

- 構造の柱：どんな部品でできているか。
- 流れの柱：1つのユースケースで何が起きるか。

2本の柱は State Type 図で合流し、最後に Example 図で具体的な値を見ます。Deployment 図からは、通信の許可と権限の2つの図にズームします。地図に載っている図は次の12種類です。

| 図 | 答える問い |
| --- | --- |
| Landscape 図 | 会社や部門の範囲に、どんな人とシステムがあり、どうつながるか |
| System Context 図 | 対象のシステムを誰が使い、どの外のシステムとつながるか |
| Container 図 | システムがどのアプリとデータストアでできていて、何で通信するか |
| Component 図 | 1つのコンテナが、どんな責任を持つ部品に分かれるか |
| Deployment 図 | 1つの環境で、どの実行基盤に何を置くか |
| 通信の許可図 | 1つの環境で、どこからどこへ、どのポートとプロトコルの通信が通るか（AWS の SG・NACL、Kubernetes の NetworkPolicy） |
| 権限図 | 1つの環境で、どのコンテナがどの身元で、どのリソースに何をしてよいか（AWS の IAM、Kubernetes の RBAC） |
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
  deployment -->|"通り道の許可"| network_access["通信の許可図"]
  deployment -->|"動く身元の権限"| permission["権限図"]
  component --> state_type["State Type 図"]
  context -->|"ドメインの分析"| usecase["Usecase 図"]
  usecase -->|"特定のユースケースの流れ"| dynamic["Dynamic 図"]
  dynamic --> flow["Flowchart 図"]
  flow --> state_type
  state_type -->|"具体的な値の例"| example["Example 図"]
```

図は標準の Mermaid で出力します。図ごとの描き方は [skills/design-atlas/references/](skills/design-atlas/references/) に1図1ファイルで置き、架空のネットショップを題材にした見本を付けています。入口は [skills/design-atlas/SKILL.md](skills/design-atlas/SKILL.md) です。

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

## 出典とライセンス

このリポジトリは [MIT License](LICENSE) で公開しています。

もとにした考え方と、引用した資料は次のとおりです。

- C4 モデル（Simon Brown、https://c4model.com/ ）：c4model.com のページと見本の図は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開されています。スキルの中の英語の引用はそれぞれのページからのものです。`references/system-context.md` の見本の図は、c4model.com のシステムコンテキスト図の見本を日本語に訳し、Mermaid に描き直したものです。これらの部分には MIT ではなく CC BY 4.0 が当てはまります。
- SUDO モデリング（little-hands' note「10分でわかるドメインモデリング」、https://little-hand-s.notion.site/10-f79853f8e1e54f429e14ad9cecc87f35 ）：ユースケース図とオブジェクト図の考え方を参考にしました。
- 関数型ドメインモデリング（Scott Wlaschin『Domain Modeling Made Functional』、https://pragprog.com/titles/swdddf/domain-modeling-made-functional/ ）：状態ごとに型を分ける考え方を参考にしました。
- 通信の許可図と権限図：C4 モデルには無い、このスキルが足した図です。AWS（https://docs.aws.amazon.com/ ）と Kubernetes（https://kubernetes.io/docs/ ）の公式ドキュメントの定義に沿っています。引用した英語はそれぞれのページからのもので、ページの URL は `references/network-access.md` と `references/permission.md` にあります。

このスキルは、上のどの作者や団体とも関係がなく、認められたものでもありません。
