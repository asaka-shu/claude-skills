# AWS 構成図

AWS 2026 アイコン（`mxgraph.aws4`）で構成図を描くときの規約。

## 原則

- **3層レンダリング + 座標手置き**（`zone_layer` → `edge_layer` → `shape_layer`）。
  ELK 自動レイアウト（`--layout`）は**使わない**。複数レイヤーがあると ELK は全ノードを
  (0,0) に潰す。VPC / AZ / Subnet の入れ子はどのみち ELK が意図を汲めないので、
  座標は自分で決めて PNG 検証で直す。
- アイコン名は**推測しない**。`references/aws-icons.tsv` を grep して実在を確かめる。
- ラベルはアイコンの**下**に置く（`verticalLabelPosition=bottom;verticalAlign=top`）。

## アイコンの探し方

```bash
grep -iP '\t[^\t]*lambda' references/aws-icons.tsv
grep -iP '\tCloudWatch\t' references/aws-icons.tsv
```

TSV の列は `kind / name / label / category / fillColor / strokeColor`。
**label 列で引く**こと。name は上流の都合で `cloudwatch_2` `sagemaker_2`
`certificate_manager_3` のように連番が付いていることがあり、素直な名前では当たらない。

`kind` が 2 種類あり、style の組み立て方が違う。

| kind | 件数 | 用途 | shape 指定 |
|------|------|------|-----------|
| `resource` | 329 | AWS サービス本体（角丸の色付き四角） | `shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.<name>;` |
| `shape` | 571 | User / Users / Client / Internet / Internet Gateway / NAT Gateway など、枠なしの線画 | `shape=mxgraph.aws4.<name>;` |

## style テンプレート

### kind=resource（サービスアイコン）

```
sketch=0;points=[[0,0,0],[0.25,0,0],[0.5,0,0],[0.75,0,0],[1,0,0],[0,1,0],[0.25,1,0],[0.5,1,0],[0.75,1,0],[1,1,0],[0,0.25,0],[0,0.5,0],[0,0.75,0],[1,0.25,0],[1,0.5,0],[1,0.75,0]];outlineConnect=0;fontColor=#232F3E;fillColor=<CATEGORY_COLOR>;strokeColor=#ffffff;dashed=0;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;fontSize=12;fontStyle=0;aspect=fixed;shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.<name>;
```

サイズは **60×60**（大きめにしたいときは 78×78）。

- `strokeColor=#ffffff` は必須。省略すると線画が黒くなる
- `fillColor` は TSV の fillColor 列をそのまま使う

### kind=shape（線画アイコン）

```
sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=none;fillColor=<FILL>;strokeColor=none;dashed=0;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;fontSize=12;fontStyle=0;aspect=fixed;pointerEvents=1;shape=mxgraph.aws4.<name>;
```

`strokeColor=none` で、`fillColor` が線画そのものの色になる。resource と逆なので注意。
General Resources（User/Users/Client/Internet）は `#232F3D`、ネットワーク系のゲートウェイは
カテゴリ色（VPC 系なら `#8C4FFF`）。サイズは 60×60 前後、TSV には元サイズ比が無いので
`aspect=fixed` に任せる。

## カテゴリ色

| カテゴリ | fillColor |
|----------|-----------|
| Compute / Containers / Media Services / Blockchain / Quantum Technologies | `#ED7100` |
| Storage / Internet of Things / Cloud Financial Management | `#7AA116` |
| Databases / Developer Tools / Customer Enablement / Satellite | `#C925D1` |
| Network & Content Delivery / Analytics / Games / Serverless | `#8C4FFF` |
| Security & Identity / Business Applications / Front End Web Mobile / Customer Experience | `#DD344C` |
| Application Integration / Management Tools | `#E7157B` |
| Artificial Intelligence / Migration & Modernization / End User Computing | `#01A88D` |
| Customer Engagement | `#3334B9` |
| General Resources | `#1E262E` |

迷ったら TSV の fillColor 列を見る。そちらが正。

## グループ / コンテナ

境界は `mxgraph.aws4.group` 系を使う。**子セルは `parent="<group_id>"` にし、
座標はグループ左上からの相対**になる。

共通の土台:

```
points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]];outlineConnect=0;gradientColor=none;html=1;whiteSpace=wrap;fontSize=12;fontStyle=0;container=1;pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.group;grIcon=<GR_ICON>;strokeColor=<STROKE>;fillColor=<FILL>;verticalAlign=top;align=left;spacingLeft=30;fontColor=<FONT>;dashed=<0|1>;
```

上流（`Sidebar-AWS4.js`）の定義そのまま:

| グループ | grIcon | strokeColor | fillColor | fontColor | dashed |
|----------|--------|-------------|-----------|-----------|--------|
| AWS Cloud | `mxgraph.aws4.group_aws_cloud_alt` | `#232F3E` | none | `#232F3E` | 0 |
| AWS Account | `mxgraph.aws4.group_account` | `#CD2264` | none | `#CD2264` | 0 |
| Region | `mxgraph.aws4.group_region` | `#00A4A6` | none | `#147EBA` | **1** |
| VPC | `mxgraph.aws4.group_vpc2` | `#8C4FFF` | none | `#AAB7B8` | 0 |
| Public subnet | `mxgraph.aws4.group_security_group` | `#7AA116` | `#F2F6E8` | `#248814` | 0 |
| Private subnet | `mxgraph.aws4.group_security_group` | `#00A4A6` | `#E6F6F7` | `#147EBA` | 0 |
| Auto Scaling group | `mxgraph.aws4.group_auto_scaling_group` | `#D86613` | none | `#D86613` | 1 |
| Corporate data center | `mxgraph.aws4.group_corporate_data_center` | `#7D8998` | none | `#5A6C86` | 0 |
| Server contents | `mxgraph.aws4.group_on_premise` | `#7D8998` | none | `#5A6C86` | 0 |
| EC2 instance contents | `mxgraph.aws4.group_ec2_instance_contents` | `#D86613` | none | `#D86613` | 0 |
| Elastic Beanstalk container | `mxgraph.aws4.group_elastic_beanstalk` | `#D86613` | none | `#D86613` | 0 |
| Step Functions workflow | `mxgraph.aws4.group_aws_step_functions_workflow` | `#CD2264` | none | `#CD2264` | 0 |

Public subnet のような `grIcon=group_security_group` を使うものは `grStroke=0;` も付ける。

**グループ形状を使わないもの**（素の矩形で描く。上流でもそうなっている）:

| 境界 | style |
|------|-------|
| Availability Zone | `fillColor=none;strokeColor=#147EBA;dashed=1;verticalAlign=top;fontStyle=0;fontColor=#147EBA;whiteSpace=wrap;html=1;container=1;collapsible=0;` |
| Security group | `fillColor=none;strokeColor=#DD3522;verticalAlign=top;fontStyle=0;fontColor=#DD3522;whiteSpace=wrap;html=1;container=1;collapsible=0;` |
| 汎用グループ | `fillColor=none;strokeColor=#5A6C86;dashed=1;verticalAlign=top;fontStyle=0;fontColor=#5A6C86;whiteSpace=wrap;html=1;container=1;collapsible=0;` |

全件は `references/aws-groups.tsv`（完全な style 文字列付き）。

### 入れ子の標準形

```
AWS Cloud
└ Region
  └ VPC
    └ Availability Zone
      ├ Public subnet
      └ Private subnet
```

利用者・オンプレ・SaaS など AWS の外にあるものは `parent="1"`（AWS Cloud の外）に置く。

## 3層レンダリング

mxGraph は同一レイヤー内では edge を常に vertex より手前に描く。アイコンの上を線が
横切るのを防ぐため、レイヤーを分けて **境界を最背面、edge を中、shape を手前**にする。

```xml
<mxGraphModel adaptiveColors="auto">
  <root>
    <mxCell id="0"/>
    <mxCell id="zone_layer" parent="0"/>
    <mxCell id="edge_layer" parent="0"/>
    <mxCell id="shape_layer" parent="0"/>
  </root>
</mxGraphModel>
```

- 最上位のグループ（AWS Cloud など）は `parent="zone_layer"`。その子は `parent="<group_id>"`
- アイコンでグループに属さないもの（利用者、オンプレ、SaaS）は `parent="shape_layer"`
- edge は `parent="edge_layer"`。`source` / `target` は別レイヤーのセルを指してよい
- **Public / Private subnet は `fillColor` を持つ。** グループを `shape_layer` に置くと
  その塗りが `edge_layer` を覆い、内部の線がすべて消える。必ず `zone_layer` に置く
- **この構成では `--layout` を絶対に付けない**（全ノードが (0,0) に潰れる）

理由の詳細は `SKILL.md` の「なぜ 3 層が要るか」。

## 座標の決め方

手置きなので定石を決めておく。

- グリッドは **40px 刻み**。アイコン 60×60、横間隔 160px、縦間隔 140px を基本にする
- グループの内側は上下左右 **40px 以上**の余白を取る。ラベルが上辺に乗るので上は 50px
- グループのサイズは `子の最大 x + 幅 + 40` / `子の最大 y + 高さ + 40` で決める
- データフローは左→右、制御・監視は上→下に流す
- ラベルがアイコン下に出る分、縦間隔は最低 100px 空けないと次の行と衝突する

edge は既定で直交ルーティングにする:

```
edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;strokeColor=#545B64;strokeWidth=2;endArrow=blockThin;endFill=1;fontSize=11;fontColor=#545B64;labelBackgroundColor=#ffffff;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;
```
`labelBackgroundColor` と `exitX`/`entryX` は省略しない。理由と間隔の目安は
`SKILL.md` の「線のラベルを読めるようにする」を見ること。


## 落とし穴

| 症状 | 原因 | 対処 |
|------|------|------|
| アイコンの線が黒い | `strokeColor` 未指定 | resource は `strokeColor=#ffffff` |
| 線画アイコンが真っ黒な塊になる | kind=shape に resource 用 style を使った | `strokeColor=none` にして `fillColor` で色を付ける |
| **線が1本も見えない / 一部だけ見える** | 塗りのある境界を `shape_layer` に置き、`edge_layer` を覆った | 境界を `zone_layer` へ移す |
| 図が (0,0) に潰れた | 複数レイヤー構成に `--layout` を付けた | `--layout` を外す |
| グループの子がはみ出す | 子座標をグループ相対でなく絶対で書いた | `parent` を付けたら座標は相対 |
| ラベルがアイコンに重なる | `verticalLabelPosition` 未指定 | `verticalLabelPosition=bottom;verticalAlign=top` |
| 図に何も出ない | 存在しない `resIcon` 名 | TSV を grep して実在名を使う |
