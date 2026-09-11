# 一般的な開発の図

クラウドに依存しない図（フロー、シーケンス、ER、クラス、状態遷移、C4、依存関係）の規約。

## 原則

- **単層 + 自動レイアウト**。座標は自分で計算しない。
  Mermaid で書けるものは Mermaid で書き、draw.io の変換に任せる。
  XML で書く場合は ELK（`--layout`）に配置を任せる。
  AWS/Azure/オンプレのような複数レイヤー構成は**しない**（ELK が効かなくなる）。
- 色には意味を持たせる。飾りで色を付けない。
- ラベルは依頼者の言語に合わせる。

## 図種別の作り方

| 図 | 書き方 | レイアウト | 備考 |
|----|--------|-----------|------|
| フローチャート | Mermaid `flowchart TD` / `LR` | 変換時に自動 | 分岐が 3 本を超えるなら LR |
| シーケンス | Mermaid `sequenceDiagram` | 変換時に自動 | `autonumber` を付ける |
| クラス | Mermaid `classDiagram` | 変換時に自動 | 属性は主要なものだけ |
| 状態遷移 | Mermaid `stateDiagram-v2` | 変換時に自動 | |
| ER | Mermaid `erDiagram` | 変換時に自動 | 20 テーブル超は XML + `organic` を検討 |
| ガント | Mermaid `gantt` | 変換時に自動 | |
| C4 | Mermaid `C4Context` / `C4Container` | 変換時に自動 | 崩れるなら XML + `verticalFlow` |
| 依存関係 / モジュール構成 | XML | `--layout organic` | ノードが多く階層が無いため |
| パイプライン / CI/CD | XML | `--layout horizontalFlow` | 段階を左→右に |
| 組織図 / ディレクトリ構成 | XML | `--layout verticalTree` | |
| 自由レイアウトの構成図 | XML | `--layout libavoid` | 手で置いた座標を保ったまま線だけ整える |

Mermaid の文法は `references/mermaid.md` を見る。

**Mermaid を選んだら `--layout` は付けない**（変換時に配置済み）。
XML を選んだときだけ `--layout` を使う。

## ハウススタイル

draw.io 標準パレットの色を使い、役割を固定する。手で編集するときに
同じ色をパレットから選べるようにするため、独自色は作らない。

| 役割 | fillColor | strokeColor | 使う対象 |
|------|-----------|-------------|----------|
| 処理・サービス・自システム | `#dae8fc` | `#6c8ebf` | 既定。アプリ、API、コンポーネント |
| データストア | `#d5e8d4` | `#82b366` | DB、テーブル、ファイル、キャッシュ |
| 非同期・キュー・バッチ | `#ffe6cc` | `#d79b00` | キュー、ジョブ、イベント、cron |
| 外部サービス・サードパーティ | `#e1d5e7` | `#9673a6` | SaaS、他チームの系、外部 API |
| エラー・注意・ボトルネック | `#f8cecc` | `#b85450` | 失敗経路、既知の問題 |
| 範囲外・廃止予定 | `#f5f5f5` | `#666666` | スコープ外、deprecated |

### 図形の既定

```
rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;strokeWidth=1;fontSize=12;fontColor=#333333;verticalAlign=middle;align=center;
```

- サイズは **160×60**（1行ラベル）。2行以上なら高さ 80
- データストアは `shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=12;` を足す
- アクター（人）は `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;`
- 判断は `rhombus;` + サイズ 120×80
- 角丸は 8。四角（`rounded=0`）は「箱ではないもの」（境界、注釈）に取っておく

### edge の既定

```
edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#666666;strokeWidth=1;endArrow=blockThin;endFill=1;fontSize=11;fontColor=#666666;labelBackgroundColor=#ffffff;
```
`labelBackgroundColor` と `exitX`/`entryX` は省略しない。理由と間隔の目安は
`SKILL.md` の「線のラベルを読めるようにする」を見ること。


- 非同期は破線: `dashed=1;dashPattern=6 4;`
- 双方向は `startArrow=blockThin;startFill=1;`
- ラベルは短く（「登録」「非同期」「1:N」）。文章は注釈ノードに逃がす

### 境界・グルーピング

```
rounded=0;whiteSpace=wrap;html=1;fillColor=none;strokeColor=#999999;dashed=1;dashPattern=6 4;verticalAlign=top;align=left;spacingLeft=8;spacingTop=2;fontSize=11;fontColor=#999999;container=1;collapsible=0;pointerEvents=0;
```

ELK に任せる場合、コンテナの中身までは面倒を見きれないことがある。
境界を使うなら座標は自分で置き、`--layout libavoid` で線だけ整える。

### Mermaid 側での指定

同じ配色を Mermaid でも使う。

```mermaid
flowchart LR
  classDef svc   fill:#dae8fc,stroke:#6c8ebf,color:#333
  classDef store fill:#d5e8d4,stroke:#82b366,color:#333
  classDef async fill:#ffe6cc,stroke:#d79b00,color:#333
  classDef ext   fill:#e1d5e7,stroke:#9673a6,color:#333
  classDef warn  fill:#f8cecc,stroke:#b85450,color:#333
  classDef out   fill:#f5f5f5,stroke:#666666,color:#666

  API[API サーバー]:::svc --> DB[(PostgreSQL)]:::store
  API --> Q[[ジョブキュー]]:::async
  Q --> W[ワーカー]:::svc
  API --> S[Stripe]:::ext
```

## コードから図を起こす手順

「このリポジトリの構成を図にして」と言われたときの進め方。

### 1. どの図を描くか決める

| 依頼 | 描くもの | 読む場所 |
|------|----------|----------|
| DB 構造 / テーブル関係 | ER 図 | マイグレーション、スキーマ定義、ORM のモデル |
| クラス構造 | クラス図 | 型定義、インターフェース、基底クラス |
| 処理の流れ | シーケンス図 | エントリポイントから 1 ユースケース分 |
| システム全体 | C4 Container 相当 | 設定ファイル、docker-compose、CI 定義、依存パッケージ |
| モジュール依存 | 依存関係図 | import / require の集計 |

### 2. 情報源の優先順位

1. スキーマ・型定義・設定ファイル（機械的に正確）
2. エントリポイントと公開 API
3. README / 既存ドキュメント（**古い可能性があるので必ずコードと突き合わせる**）
4. コメント

### 3. 粒度を決める

- **ノードは 20 個まで**。超えたら図を分ける
- 分け方は「レイヤーで切る」より「ユースケースで切る」方が読まれる
- 1 図 1 メッセージ。「全体像」と「認証の流れ」は別の図にする
- 省略したものは図の外に注記する（「バッチ系は別図」）

### 4. 描く前に確認すること

- 推測で描かない。コードから読み取れなかった関係は描かないか、破線＋「推定」ラベルにする
- 実在しないコンポーネントを足さない（「たぶんキャッシュがあるはず」は禁止）
- 図に出す名前はコード上の名前に合わせる。勝手に一般名詞へ言い換えない

### 5. 大きすぎるとき

- レイヤーで 2 枚に分ける（全体俯瞰 + 注目領域の拡大）
- 同種のノードをまとめる（「マイクロサービス ×7」を 1 ノード + 注記）
- 詳細は図にせず表にする

## 収録外のシェイプライブラリ

GCP、Kubernetes、ネットワーク機器、UML 詳細、モックアップなどは、
`SKILL.md` の「収録外ライブラリの引き方」に従って上流から shape 名を引いてから使う。
配色・edge・サイズはこのファイルの規約をそのまま適用する。
