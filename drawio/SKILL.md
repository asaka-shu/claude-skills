---
name: drawio
description: Always use when the user asks to create, generate, draw, update, or design a diagram - flowchart, architecture diagram, AWS diagram, Azure diagram, cloud architecture, ER diagram, sequence diagram, class diagram, state diagram, network diagram, C4 diagram, dependency graph, org chart, mockup or wireframe - or mentions draw.io, drawio, diagrams.net, .drawio files, mxGraph XML, or exporting a diagram to PNG/SVG/PDF.
---

# draw.io 作図スキル

`.drawio`（mxGraphModel XML）を生成し、PNG に書き出して**自分で見て直してから**渡す。

jgraph 公式スキル（`jgraph/drawio-mcp`）をベースに、AWS / Azure / 一般開発の
ドメイン規約と自己検証ループを足したもの。同期元は `UPSTREAM.md` を見ること。

## 手順

### 1. ドメインを判定し、該当リファレンスを読む

| 依頼の内容 | 読むファイル |
|------------|-------------|
| AWS のサービスが出てくる構成図 | `references/aws.md` |
| Azure のサービスが出てくる構成図 | `references/azure.md` |
| オンプレ / 社内システム構成図（自前のサーバー・機器・DB、どのアプリがどのDBに繋がるか） | `references/onprem.md` |
| それ以外すべて（フロー、シーケンス、ER、クラス、C4、依存関係…） | `references/dev.md` |
| AWS と Azure が混在 | 両方読み、外側の境界を分けて描く |
| クラウドとオンプレが混在（ハイブリッド） | 該当クラウド + `onprem.md`。境界を分けて描く |

必要になってから読む。全部読まない。

XML を直接書くときは `references/xml.md`、Mermaid で書くときは
`references/mermaid.md` も読む（どちらも公式原文）。

### 2. Mermaid か XML かを決める

| 書き方 | 使いどころ | draw.io Desktop |
|--------|-----------|-----------------|
| **Mermaid** | フロー、シーケンス、クラス、状態遷移、ER、ガント、マインドマップ、C4 など標準的な図 | 必要（変換に使う） |
| **XML** | AWS/Azure 構成図、特定のシェイプライブラリ、細かい位置・スタイル制御、Desktop が無い環境 | 不要 |

- **AWS / Azure 構成図は必ず XML**。アイコンが必要なので Mermaid では描けない。
- dev 系は Mermaid を優先する。draw.io の Mermaid パーサが配置までやってくれる方が、
  座標を手計算するより確実。
- Desktop が無ければ XML 一択（`.drawio` か `url` で渡す）。

### 3. レイアウト方式（ドメインで決まる）

| ドメイン | レイヤー | 配置 |
|----------|---------|------|
| AWS / Azure / オンプレ | **3層**（`zone_layer` → `edge_layer` → `shape_layer`） | 座標を自分で置く |
| dev | 単層（`id="1"`） | Mermaid の自動配置、または ELK `--layout` |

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

後に宣言したレイヤーほど手前。役割はこう分ける。

| レイヤー | 何を置くか |
|----------|-----------|
| `zone_layer` | **最上位の境界コンテナ**（AWS Cloud、Subscription、社内LAN など） |
| `edge_layer` | **すべての edge** |
| `shape_layer` | アイコン、および境界に属さない単独の図形・凡例 |

境界コンテナの**子**（入れ子の内側の境界やアイコン）は `parent="<container_id>"` に
するので、レイヤー指定は要らない。座標はコンテナ左上からの相対になる。

**なぜ 3 層が要るか（実測）**：`fillColor` を持つ境界コンテナを `shape_layer` に置くと、
その塗りが背面の `edge_layer` を覆い、**内部や交差する線がすべて見えなくなる**。
枠線だけ（`fillColor=none`）なら 2 層でも見えるが、AWS の Public/Private subnet、
Azure の VNet、オンプレの DMZ / 社内LAN は塗りを持つため必ず踏む。
境界を最背面の専用レイヤーに追い出せば、塗りは線の下、線はアイコンの下に収まる。

**この構成に `--layout` を付けてはいけない。全ノードが (0,0) に潰れる。**
これも実測で確認済みの制約で、複数レイヤーと ELK は両立できない。

### 線のラベルを読めるようにする（全ドメイン共通）

図が読みにくくなる原因の大半はここ。**ラベル付きの edge を書くときは必ず守る。**

1. **`labelBackgroundColor=#ffffff` を必ず付ける。** これが無いと、ラベルが背後の
   線・枠線・他のラベルと重なって読めなくなる。省略可のオプションではない
2. **`exitX` / `exitY` / `entryX` / `entryY` を明示する。** 自動ルーティングに任せると
   線が無関係な図形を経由し、ラベルがその図形の上に乗る
   （例: 右から出て左に入る = `exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;`）
3. **ラベルが載る区間の長さを確保する。** ラベルは線の中点に置かれるので、
   図形の間隔が足りないとラベルが隣の図形にはみ出す。目安は
   **日本語 1 文字 ≒ 12px + 余白 40px**。`ログ・メトリクス`（8文字）なら 140px 空ける
4. 2 要素以上のラベルは `&#xa;` で改行して横幅を抑える（`5432/tcp&#xa;読み書き`）
5. それでも収まらないときは、**ラベルを削るのではなく図形の間隔を広げる**。
   中点からずらしたいときだけ `<mxPoint x="0" y="30" as="offset"/>` を geometry に入れる

枠線（コンテナ）を跨ぐ線は特に危ない。ラベルの位置が枠線に重なるなら、
その図形を枠から離すか offset でずらす。

### 4. 生成する

ファイル名は内容を表す小文字ハイフン区切り（`login-flow`, `aws-serverless-web`）。

**Mermaid の場合:**

```bash
# diagram.mmd を書いてから
"$DRAWIO" -x -f xml -o diagram.drawio diagram.mmd
rm diagram.mmd
```

**XML の場合:** `diagram.drawio` を直接書く。dev 図で自動配置に任せるなら:

```bash
"$DRAWIO" -x -f xml --layout verticalFlow -o diagram.drawio diagram.drawio
```

ELK プリセット: `verticalFlow` / `horizontalFlow`（レイヤード）、
`verticalTree` / `horizontalTree` / `radialTree`（ツリー）、`organic`（力学的）、
`libavoid`（頂点を動かさず edge だけ直交ルーティングし直す）。

### 5. PNG に書き出して自分で見る（必須）

```bash
"$DRAWIO" -x -f png -e -b 10 -o diagram.drawio.png diagram.drawio
```

書き出した PNG を **Read ツールで実際に開いて**、次を確認する。

- ラベルがアイコンや他のラベルに重なっていないか
- 線がアイコンの上を横切っていないか、ノード同士が重なっていないか
- グループの枠から子がはみ出していないか、枠が無駄に大きすぎないか
- 矢印の向き・接続先が意図どおりか
- 文字が切れていないか（`whiteSpace=wrap` と幅）
- 全体のアスペクト比が極端でないか

問題があれば XML を直して再出力する。**修正は最大 2 周**。
2 周で解消しない項目は直すのをやめ、何が残っているかを報告する。

### 6. 渡す

- `diagram.drawio`（編集用）と `diagram.drawio.png`（貼り付け用、XML 埋め込み済み）を
  **両方カレントディレクトリに残す**。PNG は単体でも draw.io で再編集できる。
- 出力先の指定があればそれに従う。
- draw.io で開いてよければ開く。開けなければ絶対パスを出す。
- 検証で見つけて直した点、直しきれなかった点を簡潔に伝える。

ユーザーが `svg` / `pdf` を指定したら `-f svg` / `-f pdf` でも書き出す
（PNG は検証用に作るので、成果物として残すかは指定に従う）。
`jpg` は XML を埋め込めないので、明示要求がない限り使わない。

## draw.io CLI の場所

```bash
# Windows (native)
DRAWIO="/c/Program Files/draw.io/draw.io.exe"
# 見つからなければ
DRAWIO="/c/Users/$USER/AppData/Local/Programs/draw.io/draw.io.exe"

# WSL2（/proc/version に microsoft が含まれる）
DRAWIO="/mnt/c/Program Files/draw.io/draw.io.exe"

# macOS
DRAWIO="/Applications/draw.io.app/Contents/MacOS/draw.io"

# Linux
DRAWIO="drawio"
```

先に `which drawio` を見て、無ければ上のパスを試す。
**どれも無ければ**: Mermaid 変換・ELK レイアウト・画像書き出し・PNG 検証がすべて使えない。
XML を直接書いて `.drawio` か `url` で渡し、「Desktop を入れると検証と書き出しができる」と伝える。

主なフラグ: `-x` エクスポート / `-f` 形式 / `-o` 出力 / `-e` XML 埋め込み /
`-b` 余白 / `--layout` レイアウト / `-t` 透過 / `-s` 倍率 / `-a` 全ページ（PDF）。

## ブラウザ URL で渡す（`url` 指定時）

`.drawio` は残したまま、圧縮した XML を `app.diagrams.net` の URL に埋めて開く。

```bash
URL=$(node -e '
const fs=require("fs"),zlib=require("zlib");
const xml=fs.readFileSync(process.argv[1],"utf8");
const c=zlib.deflateRawSync(encodeURIComponent(xml)).toString("base64");
const p=encodeURIComponent(JSON.stringify({type:"xml",compressed:true,data:c}));
console.log("https://app.diagrams.net/?grid=0&pv=0&border=10&edit=_blank#create="+p);
' diagram.drawio)
```

開き方は macOS `open "$URL"` / Linux `xdg-open "$URL"`。

**Windows / WSL2 では URL を `cmd.exe /c start` に直接渡してはいけない。**
`&` がコマンド区切りとして解釈され、`#` 以降（図の本体）が捨てられる。
Node に `.url` ショートカットを書かせ、そのパスだけを渡す。

```bash
TMPFILE=$(node -e '
const fs=require("fs"),os=require("os"),path=require("path");
const p=path.join(os.tmpdir(),"drawio.url");
fs.writeFileSync(p,"[InternetShortcut]\r\nURL="+process.argv[1]+"\r\n");
process.stdout.write(p);
' "$URL")
cmd.exe /c start "" "$TMPFILE"
```

図が大きいとブラウザの URL 長制限に当たる。そのときはローカルファイルで渡す。

## 収録外シェイプライブラリの引き方

GCP、Kubernetes、Cisco、ネットワーク機器、UML 詳細、モックアップなど、
`references/` に無いライブラリが必要なときは上流から shape 名を取る。

```bash
# ライブラリ一覧
curl -s "https://api.github.com/repos/jgraph/drawio/contents/src/main/webapp/js/diagramly/sidebar" \
  | grep -oE '"Sidebar-[A-Za-z0-9]+\.js"'

# 例: GCP
curl -sL "https://raw.githubusercontent.com/jgraph/drawio/dev/src/main/webapp/js/diagramly/sidebar/Sidebar-GCP3.js" -o /tmp/gcp.js
grep -oE "shape=mxgraph\.gcp[0-9a-z_.]+" /tmp/gcp.js | sort -u | head -40
```

`var n = '...' + mxConstants.STYLE_SHAPE + "=mxgraph.<ns>."` の形で style の雛形が、
`createVertexTemplateEntry(n + '<name>;', w, h, '', '<表示名>', ...)` の形で
個々のシェイプが定義されている。雛形をそのまま使うのが安全。

サイズ・配色・edge は `references/dev.md` の規約を適用する。PNG 検証は通常どおり行う。

## XML の基本

```xml
<mxGraphModel adaptiveColors="auto">
  <root>
    <mxCell id="0"/>
    <mxCell id="1" parent="0"/>
  </root>
</mxGraphModel>
```

`id="0"` がルート、`id="1"` が既定レイヤー。単層ならすべて `parent="1"`。
複数レイヤーにするときは `id="1"` の代わりに `zone_layer` / `edge_layer` / `shape_layer`
を `parent="0"` で並べる（後に書いた方が手前）。

詳細（スタイル一覧、edge ルーティング、コンテナ、レイヤー、タグ、メタデータ、
ダークモード）は `references/xml.md`。

### 厳守

- **XML コメント（`<!-- -->`）を絶対に出力しない。**
- 属性値の特殊文字はエスケープする（`&amp;` `&lt;` `&gt;` `&quot;`）。
- `id` は全セルで一意にする。
- edge の `mxCell` を自己終了タグにしない。必ず子要素を持たせる:
  `<mxGeometry relative="1" as="geometry" />`。無いと線が描画されない。
- ラベルの言語は依頼者に合わせる。

## トラブルシュート

| 症状 | 原因 | 対処 |
|------|------|------|
| 全ノードが (0,0) に潰れた | 複数レイヤー構成に `--layout` を付けた | `--layout` を外す。複数レイヤーと ELK は併用不可 |
| 線が1本も見えない / 一部だけ見える | 塗りのある境界コンテナを `shape_layer` に置き、`edge_layer` を覆った | 境界を `zone_layer` へ移す |
| CLI が見つからない | Desktop 未導入 | XML を直接書いて `.drawio` / `url` で渡す |
| Mermaid → PNG が落ちる | `.mmd` から直接 `-e` 付き書き出しは現行 Desktop で壊れている | `-f xml` で `.drawio` にしてから書き出す |
| Mermaid から空の図 | 型キーワードの綴り違い、ノード ID やラベルの文法エラー | `references/mermaid.md` を確認 |
| `--layout` が効かない | プリセット名の誤り、JSON が配列でない、Desktop が古い | プリセット名を見直す。古い場合は座標を手置きする |
| 書き出したファイルが壊れる | XML が不正（コメント、未エスケープ文字） | 出力前に整形式か確認する |
| 開くと真っ白 | `id="0"` / `id="1"` が無い | 基本構造を揃える |
| 線が出ない | edge の `mxCell` が自己終了タグ | `<mxGeometry relative="1" as="geometry" />` を入れる |
| アイコンが出ない | 存在しない shape / resIcon / 画像パス | `references/*-icons.tsv` を grep して実在名を使う |
| ブラウザに空の図が出る | `cmd.exe` が `#` 以降を捨てた | `.url` ファイル経由で開く |

## 上流の更新

```bash
node scripts/sync-upstream.js
```

公式リファレンス 2 本と AWS / Azure のアイコン TSV を再生成し、`UPSTREAM.md` に
取得日と commit SHA を記録する。`git diff` で差分を確認すること。
このスキルの `SKILL.md` と `references/{aws,azure,dev}.md` は独自なので上書きされない。
