# 到達の行列の見本（Kubernetes）

架空の「注文システム」を Kubernetes で動かした検証環境の到達の行列。通信の許可図 `network-access-k8s.mmd` と同じ環境で、行列 → 図の順に出す。決まりは `../network-access.md` の「到達の行列」にある。

ルールは次のとおり。

| Namespace | NetworkPolicy | 選ぶ Pod | 向き | 許すもの |
| --- | --- | --- | --- | --- |
| ingress-nginx | 無し | - | - | すべて（どのポリシーにも選ばれていない） |
| order | default-deny | `{}`（すべて） | 入り・出 | 無し |
| order | allow-dns | `{}`（すべて） | 出 | UDP・TCP 53 → kube-system の DNS |
| order | api-from-ingress | `app=order-api` | 入り | TCP 8080 ← Namespace ingress-nginx |
| order | api-to-db | `app=order-api` | 出 | TCP 5432 → `app=order-db` |
| order | db-from-api | `app=order-db` | 入り | TCP 5432 ← `app=order-api` |

**到達の行列: 注文システム - 検証環境（Kubernetes）**

| 送り元 ＼ 宛先 | Ingress コントローラー | API | 注文データベース | 決済サービス |
| --- | --- | --- | --- | --- |
| インターネット | ✔※ TCP 443 | ✖ 入り NP default-deny | ✖ 入り NP default-deny | — |
| Ingress コントローラー | — | ✔ TCP 8080 | ✖ 入り NP default-deny | ✔※ TCP 全ポート |
| API | ✖ 出 NP default-deny | — | ✔ TCP 5432 | ✖ 出 NP default-deny |
| 注文データベース | ✖ 出 NP default-deny | ✖ 出 NP default-deny | — | ✖ 出 NP default-deny |

凡例: ✔＝通る（プロトコルとポート）、✔※＝通るが許可が広い、✖＝通らない（最初に止めた関門。SG＝セキュリティグループ、NP＝NetworkPolicy）、—＝対象外

行列の後に書く文の例:

- インターネット → Ingress コントローラー: ingress-nginx の Pod はどの NetworkPolicy にも選ばれていないので、入りはすべて通る（`✔※`）。ポートは、入口の `type: LoadBalancer` の Service が受ける TCP 443 に絞って書いた。
- Ingress コントローラー → API: ingress-nginx の出は絞られていないが、API の入りを api-from-ingress が Namespace ingress-nginx の TCP 8080 に絞っているので `✔` にした。
- API → 決済サービス: API の出は default-deny で隔離され、許す出は allow-dns と api-to-db だけなので止まる。Deployment 図にある通信なので、通信の許可図では点線にする。
- DNS（allow-dns）は横断的な宛先なので列にせず、ここに書いた。order のすべての Pod から kube-system の DNS へ UDP・TCP 53 が通る。
- 使われていない許可の候補: Ingress コントローラー → 決済サービス（`✔※ TCP 全ポート`）。Deployment 図にも、どの Dynamic 図にも、この通信は無い。ingress-nginx に出を絞る NetworkPolicy が無いため、外のどこへでも出られる。
- NetworkPolicy が効くかどうかは、クラスタのネットワークプラグインによる（`../network-access.md` の「Kubernetes のマニフェストと Helm」）。

この行列から、Deployment 図にある4つの通信（インターネット → Ingress コントローラー、Ingress コントローラー → API、API → 注文データベース、API → 決済サービス）を選んで描いたのが `network-access-k8s.mmd` である。
