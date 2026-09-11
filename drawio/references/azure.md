# Azure 構成図

Azure アイコン（`azure2`）で構成図を描くときの規約。

## AWS との決定的な違い

Azure のアイコンは **SVG 画像への参照**であり、AWS のようなステンシル形状ではない。

| | AWS (`mxgraph.aws4`) | Azure (`azure2`) |
|---|---|---|
| 実体 | ステンシル形状 | SVG 画像 |
| style | `shape=mxgraph.aws4.<name>` | `image=img/lib/azure2/<cat>/<Name>.svg` |
| 色指定 | `fillColor` でカテゴリ色を指定 | **できない**。色は SVG に焼き込み済み |
| カテゴリ色表 | ある | **存在しない** |
| グループ/コンテナ形状 | `mxgraph.aws4.group` 系がある | **1つも無い**（新旧パレット両方とも） |

つまり Azure では **カテゴリ色を自分で設定してはいけない**（設定しても効かない）。
境界は**すべて自前の矩形**で描く。

## 原則

- **3層レンダリング + 座標手置き**（`zone_layer` → `edge_layer` → `shape_layer`）。
  ELK 自動レイアウト（`--layout`）は**使わない**（複数レイヤーがあると全ノードが
  (0,0) に潰れる）。詳細は `references/aws.md` の「3層レンダリング」「座標の決め方」
  と同じ運用にする。
- **Subscription は `zone_layer` に置く。** VNet は `fillColor=#E6F2FB` を持つので、
  境界を `shape_layer` に置くとその塗りが `edge_layer` を覆い、VNet 内部の線が消える。
- アイコンのパスは**推測しない**。`references/azure-icons.tsv` を grep して実在を確かめる。
- 画像の解決には draw.io Desktop が必要。CLI エクスポートでは正しく描画される。

## アイコンの探し方

```bash
awk -F'\t' 'tolower($2) ~ /cosmos/ {print $2"\t"$1}' references/azure-icons.tsv
grep -iP '\tKubernetes Services\t' references/azure-icons.tsv
```

TSV の列は `image / label / category / w / h`。

**label 列は "Azure" 接頭辞が落ちている**ことが多い。ファイル名には残っているので、
ラベルで見つからないときはパス側も見る。

| 探したい名前 | TSV の label | パス |
|---|---|---|
| Azure Cosmos DB | `Cosmos DB` | `databases/Azure_Cosmos_DB.svg` |
| Azure OpenAI | `OpenAI` | `ai_machine_learning/Azure_OpenAI.svg` |
| Azure Active Directory / Entra ID | `Active Directory` | `identity/Azure_Active_Directory.svg` |
| Azure DevOps | `DevOps` | `devops/Azure_DevOps.svg` |
| Blob Storage | `Blob Block` / `Blob Page` | `general/Blob_Block.svg` |

## style テンプレート

```
image;aspect=fixed;html=1;points=[];align=center;fontSize=12;image=img/lib/azure2/<category>/<Name>.svg;
```

- 幅・高さは TSV の `w` / `h` 列をそのまま使う（アイコンごとに縦横比が違う。
  正方形に強制すると潰れる）。`aspect=fixed` が効くので片方だけ合わせてもよい
- ラベルは既定で**画像の下**に出る。`verticalLabelPosition` は不要
- `points=[]` は接続点を固定しない指定。edge は外周の最短点に繋がる
- `fillColor` / `strokeColor` は**付けない**（効かない上に style が汚れる）

## よく使うサービス

| サービス | image パス |
|----------|-----------|
| App Services | `app_services/App_Services.svg` |
| Function Apps | `compute/Function_Apps.svg` |
| Kubernetes Services (AKS) | `compute/Kubernetes_Services.svg` |
| Container Instances | `compute/Container_Instances.svg` |
| Container Registries (ACR) | `containers/Container_Registries.svg` |
| Virtual Machine | `compute/Virtual_Machine.svg` |
| Static Apps | `preview/Static_Apps.svg` |
| Virtual Networks | `networking/Virtual_Networks.svg` |
| Subnet | `networking/Subnet.svg` |
| Load Balancers | `networking/Load_Balancers.svg` |
| Application Gateways | `networking/Application_Gateways.svg` |
| Front Doors | `networking/Front_Doors.svg` |
| Traffic Manager Profiles | `networking/Traffic_Manager_Profiles.svg` |
| CDN Profiles | `app_services/CDN_Profiles.svg` |
| DNS Zones | `networking/DNS_Zones.svg` |
| Firewalls | `networking/Firewalls.svg` |
| Network Security Groups | `networking/Network_Security_Groups.svg` |
| Bastions | `networking/Bastions.svg` |
| Private Endpoint | `networking/Private_Endpoint.svg` |
| ExpressRoute Circuits | `networking/ExpressRoute_Circuits.svg` |
| SQL Database | `databases/SQL_Database.svg` |
| Cosmos DB | `databases/Azure_Cosmos_DB.svg` |
| Database PostgreSQL Server | `databases/Azure_Database_PostgreSQL_Server.svg` |
| Cache Redis | `databases/Cache_Redis.svg` |
| Storage Accounts | `storage/Storage_Accounts.svg` |
| Blob Block | `general/Blob_Block.svg` |
| Key Vaults | `security/Key_Vaults.svg` |
| Active Directory (Entra ID) | `identity/Azure_Active_Directory.svg` |
| Entra Managed Identities | `identity/Entra_Managed_Identities.svg` |
| API Management Services | `app_services/API_Management_Services.svg` |
| Service Bus | `general/Service_Bus.svg` |
| Event Hubs | `analytics/Event_Hubs.svg` |
| Event Grid Topics | `integration/Event_Grid_Topics.svg` |
| Logic Apps | `integration/Logic_Apps.svg` |
| Monitor | `management_governance/Monitor.svg` |
| Application Insights | `devops/Application_Insights.svg` |
| Log Analytics Workspaces | `analytics/Log_Analytics_Workspaces.svg` |
| DevOps | `devops/Azure_DevOps.svg` |
| OpenAI | `ai_machine_learning/Azure_OpenAI.svg` |
| Azure Machine Learning | `ai_machine_learning/Azure_Machine_Learning.svg` |

利用者・外部を表すもの: `identity/Users.svg`, `general/Browser.svg`,
`general/Mobile.svg`, `general/Globe.svg`（インターネット）。

全 701 件は `references/azure-icons.tsv`。

## 境界の描き方

Azure にはグループ形状が無いので、**素の矩形を `container=1` にして**表現する。
Microsoft のアーキテクチャ図の慣例に寄せ、階層は色ではなく**線種とラベル**で読ませる。

| 階層 | style |
|------|-------|
| Subscription | `rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#0078D4;strokeWidth=2;dashed=0;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#0078D4;container=1;collapsible=0;pointerEvents=0;` |
| Resource Group | `rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#888888;strokeWidth=1;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#666666;container=1;collapsible=0;pointerEvents=0;` |
| Virtual Network | `rounded=0;whiteSpace=wrap;html=1;fillColor=#E6F2FB;strokeColor=#0078D4;strokeWidth=2;dashed=0;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#0078D4;container=1;collapsible=0;pointerEvents=0;` |
| Subnet | `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#0078D4;strokeWidth=1;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#0078D4;container=1;collapsible=0;pointerEvents=0;` |
| オンプレ / 外部 | `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#888888;strokeWidth=1;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#666666;container=1;collapsible=0;pointerEvents=0;` |

- ラベルは左上（`verticalAlign=top;align=left;spacingLeft=8`）
- VNet だけ薄い塗り `#E6F2FB` を入れ、ネットワーク境界を一目で分かるようにする
- 子セルは `parent="<container_id>"`、座標はコンテナ左上からの相対
- ラベル行の分だけ上に **28px** 余白を取る（左右下は 24px 以上）

### 入れ子の標準形

```
Subscription
└ Resource Group
  └ Virtual Network
    ├ Subnet (frontend)
    └ Subnet (backend)
```

Entra ID / Key Vault / Monitor のようにリージョン非依存のサービスは、
VNet の外・Resource Group の中に置く。利用者やインターネットは Subscription の外
（`parent="shape_layer"`）に置く。

## edge の既定

```
edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;strokeColor=#5A5A5A;strokeWidth=2;endArrow=blockThin;endFill=1;fontSize=11;fontColor=#5A5A5A;labelBackgroundColor=#ffffff;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;
```
`labelBackgroundColor` と `exitX`/`entryX` は省略しない。理由と間隔の目安は
`SKILL.md` の「線のラベルを読めるようにする」を見ること。


## 落とし穴

| 症状 | 原因 | 対処 |
|------|------|------|
| アイコンが出ない / 壊れた画像 | パスの綴り違い、存在しないファイル | TSV を grep して実在パスを使う |
| アイコンが縦横に潰れる | 正方形サイズを強制した | TSV の w / h をそのまま使う |
| 色を変えたのに反映されない | 画像なので `fillColor` は効かない | 色を変える要件なら別表現を検討する |
| 境界が入れ子にならない | `container=1` を付けていない | コンテナ側に `container=1;collapsible=0;` |
| **線が1本も見えない / 一部だけ見える** | 塗りのある境界を `shape_layer` に置き、`edge_layer` を覆った | 境界を `zone_layer` へ移す |
| 図が (0,0) に潰れた | 複数レイヤー構成に `--layout` を付けた | `--layout` を外す |
