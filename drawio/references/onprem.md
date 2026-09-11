# オンプレ / 社内システム構成図

「どの端末が、どのネットワークを通って、どのサーバーとどのDBに繋がっているか」を
示す図の規約。クラウドのマネージドサービスではなく、自前の機器とサーバーが対象。

## 原則

- **3層レンダリング + 座標手置き**（`zone_layer` → `edge_layer` → `shape_layer`）。
  ELK 自動レイアウト（`--layout`）は**使わない**（複数レイヤーがあると全ノードが
  (0,0) に潰れる）。書き方は `references/aws.md` の「3層レンダリング」と同じ。
- **ゾーン境界は必ず `zone_layer` に置く。** DMZ も社内LAN も塗りを持つので、
  `shape_layer` に置くとその塗りが `edge_layer` を覆い、**線が1本も見えなくなる**。
- **□と矢印だけにしない。** 機器とサーバーには必ずアイコンを付ける。ぱっと見で
  「これはDB」「これはFW」と分かることが、この図の価値のほぼ全て。
- **アイコンは縦横比を守る。** `router` や `switch` は 100×30 の横長で、正方形に
  すると潰れて何のアイコンか分からなくなる。下の表の w/h 比を使う。
- 線のラベル（ポート、プロトコル、用途）は必ず `labelBackgroundColor=#ffffff` を付ける。
  詳細は `SKILL.md` の「線のラベルを読めるようにする」。

## アイコン

`mxgraph.networks`（draw.io の "Network 2018" パレット）。55 種。

### style テンプレート

```
fontColor=#0066CC;verticalAlign=top;verticalLabelPosition=bottom;labelPosition=center;align=center;html=1;outlineConnect=0;fillColor=#CCCCCC;strokeColor=#6881B3;gradientColor=none;gradientDirection=north;strokeWidth=2;shape=mxgraph.networks.<name>;
```

サイズは下の表の `w`×`h` を **そのまま使うか、同じ比率で縮小**する。
標準は表の値を 0.6 倍（例: `server` 90×100 → 54×60、`switch` 100×30 → 60×18）。

### サーバー・計算機

| name | 表示名 | w×h |
|------|--------|-----|
| `server` | Server | 90×100 |
| `virtual_server` | Virtual Server | 110×120 |
| `web_server` | Web Server | 105×105 |
| `mail_server` | Mail Server | 105×105 |
| `proxy_server` | Proxy Server | 105×105 |
| `server_storage` | Server Storage | 105×105 |
| `mainframe` | Mainframe | 80×100 |
| `supercomputer` | Supercomputer | 100×100 |
| `virtual_pc` | Virtual PC | 115×85 |
| `terminal` | Terminal | 80×65 |

### ネットワーク機器

| name | 表示名 | w×h |
|------|--------|-----|
| `firewall` | Firewall | 100×100 |
| `router` | Router | 100×30 |
| `switch` | Switch | 100×30 |
| `hub` | Hub | 100×30 |
| `load_balancer` | Load Balancer | 100×30 |
| `modem` | Modem | 100×30 |
| `wireless_hub` | Wireless Hub | 100×85 |
| `wireless_modem` | Wireless Modem | 100×85 |
| `patch_panel` | Patch Panel | 100×35 |
| `comm_link` | Comm Link | 30×100 |
| `radio_tower` | Radio Tower | 55×100 |
| `satellite` | Satellite | 100×100 |
| `satellite_dish` | Satellite Dish | 90×100 |

### ストレージ

| name | 表示名 | w×h |
|------|--------|-----|
| `nas_filer` | NAS Filer | 100×35 |
| `storage` | Storage | 100×100 |
| `external_storage` | External Storage | 90×100 |
| `tape_storage` | Tape Storage | 105×105 |
| `rack` | Rack | 50×100 |
| `usb_stick` | USB Stick | 45×100 |

### 端末・人

| name | 表示名 | w×h |
|------|--------|-----|
| `pc` | PC | 100×70 |
| `desktop_pc` | Desktop PC | 30×60 |
| `laptop` | Laptop | 100×55 |
| `tablet` | Tablet | 100×70 |
| `mobile` | Mobile | 50×100 |
| `monitor` | Monitor | 80×65 |
| `users` | Users | 90×100 |
| `user_male` | User Male | 40×100 |
| `user_female` | User Female | 40×100 |
| `community` | Community | 95×100 |
| `business_center` | Business Center | 90×100 |

### 周辺機器・その他

| name | 表示名 | w×h |
|------|--------|-----|
| `printer` | Printer | 100×100 |
| `copier` | Copier | 100×100 |
| `scanner` | Scanner | 100×75 |
| `phone_1` / `phone_2` | Phone | 100×70 / 100×90 |
| `security_camera` | Security Camera | 100×75 |
| `biometric_reader` | Biometric Reader | 60×100 |
| `ups_enterprise` | UPS Enterprise | 100×100 |
| `ups_small` | UPS Small | 70×100 |
| `video_projector` | Video Projector | 100×35 |
| `video_projector_screen` | Video Projector Screen | 80×100 |
| `secured` | Secured（施錠マーク） | 80×100 |
| `unsecure` | Unsecure（開錠マーク） | 80×100 |
| `virus` | Virus | 100×90 |
| `gamepad` | Gamepad | 100×70 |

取得元は draw.io の
`src/main/webapp/js/diagramly/sidebar/Sidebar-Network.js`。2018 年の図案で更新は稀。

## データベースの描き方

**`mxgraph.networks` に DB アイコンは無い。** シリンダー図形を使う。

```
shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=12;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=12;verticalAlign=middle;align=center;
```

サイズは **90×90**。色は `references/dev.md` のデータストア色（緑）に揃える。

- ラベルには**製品とバージョンまで書く**（`社内DB\nPostgreSQL 16`）。「DB」だけだと図の価値が下がる
- レプリカ / スタンバイは同じ図形で `fillColor=#f5f5f5;strokeColor=#666666;` にし、
  待機中であることを色で示す
- DB が載っている物理サーバーを見せたいときは、`server` アイコンのゾーンの中に
  シリンダーを置く（重ねない）

## ゾーン境界

「どのネットワークにいるか」が読めないと構成図の意味が無い。境界は必ず描く。
色は `references/dev.md` のハウススタイルに揃える。

| ゾーン | style |
|--------|-------|
| インターネット / 外部 | `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#666666;strokeWidth=1;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#666666;container=1;collapsible=0;pointerEvents=0;` |
| DMZ | `rounded=0;whiteSpace=wrap;html=1;fillColor=#fff6e6;strokeColor=#d79b00;strokeWidth=2;dashed=0;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#d79b00;container=1;collapsible=0;pointerEvents=0;` |
| 社内LAN | `rounded=0;whiteSpace=wrap;html=1;fillColor=#eef3fa;strokeColor=#6c8ebf;strokeWidth=2;dashed=0;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#6c8ebf;container=1;collapsible=0;pointerEvents=0;` |
| サーバーセグメント / DBセグメント | `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#6c8ebf;strokeWidth=1;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#6c8ebf;container=1;collapsible=0;pointerEvents=0;` |
| 別拠点 / 閉域網 | `rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#9673a6;strokeWidth=2;dashed=1;dashPattern=8 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=12;fontColor=#9673a6;container=1;collapsible=0;pointerEvents=0;` |

- ラベルには**セグメント名とCIDRを併記**する（`社内LAN 192.168.10.0/24`）
- 子セルは `parent="<zone_id>"`、座標はゾーン左上からの相対
- ラベル行のぶん上に **28px**、左右下は **24px 以上**の余白を取る
- ゾーンを跨ぐ通信は必ず境界機器（FW / ルーター）を経由させる。境界を素通りする線は、
  実際にそうなっているのでない限り描かない

## 線に何を書くか

構成図の線は「繋がっている」だけでは情報が足りない。原則として
**プロトコル・ポート・用途のどれか**を書く。

```
edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;strokeColor=#666666;strokeWidth=2;endArrow=blockThin;endFill=1;fontSize=11;fontColor=#666666;labelBackgroundColor=#ffffff;exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;
```

| 通信の種類 | 線の見た目 | ラベル例 |
|------------|-----------|---------|
| 通常の同期通信 | 実線 `strokeWidth=2` | `HTTPS 443/tcp` |
| DB接続 | 実線 `strokeWidth=2` | `5432/tcp 読み書き` / `参照のみ` |
| バッチ・非同期・定期実行 | 破線 `dashed=1;dashPattern=6 4;` 細線 | `日次バックアップ 02:00` |
| 認証・管理系 | 破線 細線 `strokeColor=#999999` | `LDAP 389/tcp` |
| 冗長・待機系 | 破線 `strokeColor=#999999` | `レプリケーション` |

- ラベルが 2 要素以上になるなら `&#xa;` で改行する（`5432/tcp&#xa;読み書き`）。
  横に長いラベルは隣のアイコンに被る
- 向きに意味があるなら矢印は片方向にする。「繋がっている」だけなら `endArrow=none`
- 同じ2機器間に複数の通信があるなら、線を分けずに1本にまとめてラベルを複数行にする

## 凡例

読み手が社内の別部署・保守ベンダーの場合、凡例が無いと色と線種の意味が伝わらない。
**ゾーンを色分けした図には凡例を付ける。**

図の右下か左下に、`container=1` を付けない普通の矩形で作る。

```
rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#999999;strokeWidth=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fontSize=11;fontColor=#333333;
```

中身は使った要素だけを並べる。使っていない凡例項目は入れない。

```
凡例
━━  同期通信（実線）
┄┄  非同期・バッチ（破線）
▨   DMZ      ▨ 社内LAN      ▨ 別拠点
```

図の更新日と「正」の所在（どのドキュメントが正しいか）も凡例の下に書いておくと、
図が独り歩きして古い版が使われる事故を減らせる。

## 落とし穴

| 症状 | 原因 | 対処 |
|------|------|------|
| ルーターやスイッチが潰れて見える | 100×30 の横長を正方形にした | 表の w/h 比を守る |
| 線のラベルが他の文字に重なる | `labelBackgroundColor` 未指定、機器間が近すぎる | 白背景を付け、間隔を 140px 以上取る |
| DB アイコンが見つからない | `mxgraph.networks` に DB は無い | `shape=cylinder3` を使う |
| どの機器がどのセグメントか分からない | ゾーン境界を描いていない | ゾーンを `container=1` で描き、子を `parent` で入れる |
| **線が1本も見えない / 一部だけ見える** | 塗りのある境界を `shape_layer` に置き、`edge_layer` を覆った | 境界を `zone_layer` へ移す |
| 図が (0,0) に潰れた | 複数レイヤー構成に `--layout` を付けた | `--layout` を外す |
| 何の線か分からない | ラベルが無い | プロトコル・ポート・用途のどれかを必ず書く |
