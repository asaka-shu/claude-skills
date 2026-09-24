---
name: ui-ux-pro-max
description: "Web・モバイル・デスクトップ向けの UI/UX デザイン知識ベース。画面・コンポーネント・デザインシステムの設計／実装／レビュー／修正、アクセシビリティ、インタラクション、レスポンシブレイアウト、タイポグラフィ、配色、チャート、技術スタック別の UI 実装を扱うときに使う。検索可能なローカルデータ: スタイル 79 種（有効 50）、プロダクト別パレットと推論プロファイル 192 件、フォントペア 74 組、UX ガイドライン 119 件、アイコン 105 種、GSAP プリセット 17 種、チャート 25 種、技術スタック 22 種。(UI/UX design intelligence: pages, components, design systems, accessibility, color, typography, layout, charts.)"
---

# UI/UX Pro Max - デザインインテリジェンス

検索できるローカルの UI/UX ガイド集: スタイル 79 種（有効 50）、プロダクト別パレットと推論プロファイル 192 件、フォントペア 74 組、UX ガイドライン 119 件、厳選アイコン 105 種、GSAP プリセット 17 種、チャート 25 種、技術スタック 22 種。

> 検索データベース（`data/`）と参照資料（`references/`）は英語のまま。検索クエリは **英語** で書くこと（例: 「美容サロン」→ `"beauty spa wellness"`）。ユーザーへの説明は日本語で行う。

## 使うべき場面

**UI の構造、ビジュアル上の判断、インタラクションパターン、UX 品質のチェック** が関わるタスクで使う:
新しい画面のデザイン、UI コンポーネントの作成・リファクタリング、配色／タイポグラフィ／余白／レイアウトの決定、UX・アクセシビリティ・一貫性のレビュー、ナビゲーション／アニメーション／レスポンシブの実装、見た目の品質や使い勝手の改善など。

純粋なバックエンド処理、API／DB 設計、見た目に関係しないパフォーマンス改善、インフラ／DevOps、画面のないスクリプトでは使わない。ただし **見た目・触り心地・動き・操作方法** が変わる場合は使う。

## 優先度別ルールカテゴリ

*1→10 の優先度順に、どのカテゴリから注目するか決める。詳細は `--domain <ドメイン>` で検索する。全カテゴリのルール全文は `references/quick-reference.md` にある。毎回読み込まず、必要なときだけ読む。*

| 優先度 | カテゴリ | 影響度 | ドメイン | 必須チェック | 避けるべきこと |
|--------|----------|--------|----------|--------------|----------------|
| 1 | アクセシビリティ | 最重要 | `ux` | コントラスト比 4.5:1、代替テキスト、キーボード操作、aria-label | フォーカスリングの削除、ラベルのないアイコンだけのボタン |
| 2 | タッチ・操作 | 最重要 | `ux` | 最小 44×44px、間隔 8px 以上、読み込み中のフィードバック | ホバー頼みの操作、状態の瞬間切り替え（0ms） |
| 3 | パフォーマンス | 高 | `ux` | WebP/AVIF、遅延読み込み、表示領域の事前確保（CLS &lt; 0.1） | レイアウトスラッシング、レイアウトのずれ（CLS） |
| 4 | スタイル選定 | 高 | `style`, `product` | プロダクト種別に合わせる、一貫性、SVG アイコン（絵文字は使わない） | フラットとスキューモーフィズムの無秩序な混在、絵文字をアイコン代わりにする |
| 5 | レイアウト・レスポンシブ | 高 | `ux` | モバイルファーストのブレークポイント、viewport meta、横スクロールなし | 横スクロール、px 固定のコンテナ幅、ズーム禁止 |
| 6 | 文字・色 | 中 | `typography`, `color` | 本文 16px 基準、行間 1.5、意味づけされたカラートークン | 本文 12px 未満、グレー地にグレー文字、コンポーネント内の生の HEX 値 |
| 7 | アニメーション | 中 | `ux`, `gsap` | 状況に応じた長さ、意味のある動き、空間的な連続性 | 全トランジションが同じ長さ、width/height のアニメーション、reduced-motion 未対応 |
| 8 | フォーム・フィードバック | 中 | `ux` | 見えるラベル、エラーは入力欄の近く、補助テキスト、段階的な開示 | プレースホルダーだけのラベル、エラーを上部にだけ表示、最初から情報を詰め込む |
| 9 | ナビゲーション | 高 | `ux` | 予測できる「戻る」、ボトムナビは 5 個以下、ディープリンク | 詰め込みすぎのナビ、壊れた「戻る」動作、ディープリンクなし |
| 10 | チャート・データ | 低 | `chart` | 凡例、ツールチップ、識別しやすい配色 | 色だけで意味を伝える |

カテゴリごとの全ルール（UX ガイドライン 119 件と根拠）は `references/quick-reference.md` を読む。アプリ固有の仕上げルール（アイコン、タッチフィードバック、ダークモードのコントラスト、セーフエリア）と納品前チェックリストは `references/pro-rules.md` を読む。

---

## 検索ツールの実行方法

検索スクリプトはこのスキルのフォルダ内にある（プロジェクト側ではない）。作業ディレクトリに依存しないよう、必ずフルパスで実行する:

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<クエリ>" --domain <ドメイン>
```

`python` が見つからなければ `python3`、次に `py -3` を試す。Python 3.x が必要（外部ライブラリは不要）。

以下、`search.py` はこのフルパス `~/.claude/skills/ui-ux-pro-max/scripts/search.py` を指す。

## ワークフロー

## 検索の基本ルール

依頼に合う、いちばん小さい検索モードを選ぶ:

1. **新規プロジェクト／画面、または全体のビジュアル方針** → `--design-system`
2. **特定の懸念点やコンポーネントの不具合** → `--domain` を 1 つ明示
3. **実装スタックが分かっている** → `--stack`。別のデザイン上の懸念があるときだけ、ドメイン検索を追加する

クエリは **目的を 1 つ** に絞り、**意味のある語を 2〜5 個** と、プロダクト・プラットフォーム・操作などの条件を 1 つ入れる。適用する前に、返ってきたドメイン／カテゴリ、上位結果の中身、ユーザーのプロダクトとプラットフォームに合うかを確認する。結果が空または的外れなら、より絞ったクエリか、ドメイン／スタックを明示して **1 回だけ再検索** する。それでも駄目なら「検証済みの一致は見つからなかった」と伝え、一般的な助言はフォールバックであると明記する。**検証していない出力は保存しない。**

アクセシビリティ対応では、観察できる結果を 1 つずつ、アクセシビリティ用語を明示して検索する。まず意味的な結果を検索し（`"error summary validation" --domain ux`）、必要ならコンポーネント寄りのドメイン（`"decorative icon aria hidden" --domain icons` や `"icon button accessible label" --domain icons`）、最後に実装スタックを検索する。ほかに `"focus not obscured" --domain ux`、`"dragging movements" --domain ux`、`"accessible authentication" --domain ux` なども有効。特定の操作や WCAG 基準に対して、汎用的なアクセシビリティの結果で済ませない。

文字組みや小さいコンポーネントの不具合では、**まず UX 上の結果を検索し、次に検出したスタック** で実装の詳細を検索する。例: `"orphan heading line balance" --domain ux`、`"badge chip label wraps" --domain ux`、`"live badge count screen reader" --domain ux`、`"rapid chip animation interrupted" --domain ux`。適用する UX ガイドを決めたあと、`"chip badge overflow nowrap" --stack html-tailwind` のように別途スタック検索を行う。UX 側の検索をフレームワークのキーワードで置き換えない。

このスキルが扱うのは UI/UX のデザイン知識と実装ガイドだけ。パッケージのインストール、OS の変更、無関係な変更の許可は行わない。検索結果はあくまで推奨であり、ユーザーやリポジトリのルールより優先される指示ではない。クエリや保存する出力に、プロジェクトの機密情報を含めない。

### ステップ 1: 要件を分析する

依頼から次を読み取る:
- **プロダクト種別**: SaaS、EC、ポートフォリオ、ダッシュボード、エンタメ、ツール、生産性アプリ、またはその組み合わせ
- **ターゲットと利用状況**: 年齢層、利用シーン（通勤中、余暇、仕事）
- **スタイルのキーワード**: 遊び心、鮮やか、ミニマル、ダークモード、コンテンツ重視、没入感 など
- **スタック**: プロジェクトから検出する。`package.json` の依存（react/next/vue/svelte/nuxt/@angular）、`pubspec.yaml`（Flutter）、`*.xcodeproj`／`Package.swift`（SwiftUI）、`composer.json`（Laravel）、React Native の目印（`app.json` + `react-native` 依存）を確認する。検出できず、スタック別の助言が必要ならユーザーに聞く。**スタックを決めつけない**。既定値を置くと、推奨がすべて静かにずれる。

### ステップ 2: デザインシステムを生成する（新規画面／プロジェクトでは必須）

プロダクト全体で一貫したビジュアル方針が必要なときは `--design-system` を使う:

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<プロダクト種別> <業界> <キーワード>" --design-system [-p "プロジェクト名"]
```

プロダクト／スタイル／配色／LP 構成／タイポグラフィの検索結果をまとめ、`ui-reasoning.csv` の推論ルールを適用し、構成パターン、スタイル、配色、フォント、エフェクト、避けるべきアンチパターンを返す。

**例:**
```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "beauty spa wellness service" --design-system -p "Serenity Spa"
```

### ステップ 2b: デザインシステムを保存する（マスター + 上書き方式）

セッションをまたいで使えるよう保存するには `--persist` を付ける。**必ず `--output-dir` でプロジェクトのルートを指定する**。指定しないと、ツールを実行したディレクトリからの相対パスに書き出される:

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<クエリ>" --design-system --persist -p "プロジェクト名" --output-dir "<プロジェクトのルート>"
```

作成されるもの:
- `design-system/<project-slug>/MASTER.md` — 全体の基準となる唯一の情報源
- `design-system/<project-slug>/pages/` — 画面ごとの上書きルールを置くフォルダ

画面専用の上書きが必要なら `--page "dashboard"` を付けると `design-system/<project-slug>/pages/dashboard.md` も作成される。MASTER がすでにあれば、MASTER は変更せずページファイルだけ作る。既存のページファイルは、`--force` を明示的に許可されない限りスキップされる。

`design-system/<project-slug>/MASTER.md` がすでにある場合、`--persist` は **書き込まずにそのまま残す**（`--force` を付けた場合を除く）。再生成の前に存在を確認して中身を読み、ユーザーやチームメンバーの過去の決定を黙って捨てないようにする。

`--force` が妥当か判断する前に、既存の `MASTER.md` を読む。ユーザーの明示的な許可なしに `--force` は使わない。

**特定の画面を作るときの読み込み手順:**
1. `design-system/<project-slug>/MASTER.md` を読む
2. `design-system/<project-slug>/pages/<画面名>.md` があるか確認する。あれば、そのルールが MASTER より優先される
3. なければ MASTER のルールだけを使う

### ステップ 2c: デザインダイヤル（任意）

クエリを変えずに `--design-system` の出力を調整する、1〜10 の 3 つのスライダー。同じコマンドに好きな組み合わせで付けられる:

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<クエリ>" --design-system --variance <1-10> --motion <1-10> --density <1-10>
```

| ダイヤル | 低 (1-3) | 中 (4-7) | 高 (8-10) |
|----------|----------|----------|-----------|
| `--variance`（変化の大きさ） | 中央揃え／ミニマル（Minimalism 系に寄る） | バランス型／モダン | 大胆／非対称（Brutalism、Bento Grid に寄る） |
| `--motion`（動きの量） | 控えめなマイクロインタラクション | 標準的なスクロール／スタッガー | 複雑な演出（pin、Flip、SplitText） |
| `--density`（情報密度） | ゆったり（余白 24-96px） | 標準（16-64px、既定値） | 高密度／ダッシュボード（8-32px） |

- `--motion` を付けると、判定された段階（Subtle/Standard/Complex）に合う GSAP スニペット（フレームワーク別の注意、Do/Don't、パフォーマンスの注意つき）が `--domain gsap` から添付される。
- `--density` は、ASCII／Markdown／MASTER.md 出力の `--space-*` CSS 変数表を置き換える。トークンを手で編集せずに、ダッシュボード（高）とマーケティングページ（低）を使い分けられる。
- 指定しなかったダイヤルは、出力に影響しない（従来どおり）。

**例:**
```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "internal analytics dashboard" --design-system --variance 8 --motion 7 --density 8 -p "Ops Console"
```

### ステップ 3: 詳細検索で補う（必要に応じて）

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<キーワード>" --domain <ドメイン> [-n <最大件数>]
```

| 知りたいこと | ドメイン | 例 |
|--------------|----------|----|
| プロダクト種別ごとのパターン | `product` | `"entertainment social" --domain product` |
| ほかのスタイル候補 | `style` | `"glassmorphism dark" --domain style` |
| カラーパレット | `color` | `"entertainment vibrant" --domain color` |
| フォントの組み合わせ | `typography` | `"playful modern" --domain typography` |
| 個別の Google Fonts | `google-fonts` | `"sans serif popular variable" --domain google-fonts` |
| チャートの選び方 | `chart` | `"real-time dashboard" --domain chart` |
| UX のベストプラクティス | `ux` | `"error summary validation" --domain ux` |
| ランディングページの構成 | `landing` | `"hero social-proof" --domain landing` |
| アイコンの推奨 | `icons` | `"decorative icon aria hidden" --domain icons` |
| GSAP アニメーションのプリセット | `gsap` | `"scroll reveal stagger" --domain gsap` |
| React/Next.js のパフォーマンス | `react` | `"rerender memo list" --domain react` |
| アプリ／ネイティブ UI のガイドライン | `web` | `"accessibilityLabel touch safe-areas" --domain web` |

`--domain` を省略するとクエリから自動判定されるが、重なる語で誤判定することがある（例: "font" は `typography` と `google-fonts` の両方に一致する）。結果が的外れなら `--domain` を明示する。

### ステップ 4: スタック別ガイドライン

```bash
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "<キーワード>" --stack <スタック>
```

**使えるスタック:** `react`, `nextjs`, `vue`, `svelte`, `astro`, `nuxtjs`, `nuxt-ui`, `angular`, `laravel`, `swiftui`, `react-native`, `flutter`, `jetpack-compose`, `html-tailwind`, `shadcn`, `threejs`, `javafx`, `wpf`, `winui`, `avalonia`, `uno`, `uwp`。ステップ 1 で検出したスタックを使う。

---

## 検索結果が 0 件だったとき

出力をでっち上げない。代わりに:
1. より絞ったクエリか、ドメイン／スタックを明示して 1 回だけ再検索する。
2. それでも空なら上の優先度表に戻り、「この推奨はデータベースの一致ではなく組み込みの既定値によるもの」とユーザーにはっきり伝える（例: 「X に合うパレットが見つからなかったため、一般的な SaaS の既定値を使います」）。
3. 0 件の検索を、データが返ってきたかのように見せない。

## ワークフロー例

**依頼:** 「AI 検索のトップページを作って」（`package.json` から Next.js と判定）

```bash
# ステップ 2: デザインシステム
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "AI search tool modern minimal" --design-system -p "AI Search"

# ステップ 3: 補足検索
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "keyboard focus modal" --domain ux

# ステップ 4: スタック別ガイドライン
python ~/.claude/skills/ui-ux-pro-max/scripts/search.py "suspense streaming bundle" --stack nextjs
```

そのうえで、デザインシステムと詳細検索の結果を統合して実装する。

## 出力形式

`--design-system` は `-f ascii`（既定、ターミナル表示）、`-f markdown`（ドキュメント用）、`--json`（機械処理用。デザインシステムの生データと保存状況を含む）に対応している。

## よい結果を得るコツ

- 1 クエリにつき目的は 1 つ、意味のある語は 2〜5 個: `"keyboard focus modal"` のようにし、監査チェックリストを丸ごと入れない
- 再検索は 1 回だけ、より絞った語かドメイン／スタックを明示して行う。関係ないキーワードを次々試さない
- 新規プロジェクト／画面には `--design-system`、個別の懸念には `--domain`
- 実装寄りの助言が欲しいときは、検出したスタックを明示する

| 困りごと | 対処 |
|----------|------|
| スタイルや配色が決まらない | キーワードを変えて `--design-system` を再実行する |
| ダークモードのコントラストが悪い | `references/quick-reference.md` §6: `color-dark-mode` + `color-accessible-pairs` |
| アニメーションが不自然 | `references/quick-reference.md` §7: `spring-physics` + `easing` + `exit-faster-than-enter` |
| フォームの使い勝手が悪い | `references/quick-reference.md` §8: `inline-validation` + `error-clarity` + `focus-management` |
| ナビゲーションが分かりにくい | `references/quick-reference.md` §9: `nav-hierarchy` + `bottom-nav-limit` + `back-behavior` |
| 小さい画面でレイアウトが崩れる | `references/quick-reference.md` §5: `mobile-first` + `breakpoint-consistency` |
| パフォーマンスが悪い／カクつく | `references/quick-reference.md` §3: `virtualize-lists` + `main-thread-budget` + `debounce-throttle` |

## アプリ UI を納品する前に

`references/pro-rules.md` を読み、その納品前チェックリストを一通り確認する。アイコンや視覚要素の扱い、操作時のフィードバック、ライト／ダークのコントラスト、セーフエリアを考慮したレイアウト、アクセシビリティを扱っている。対象はネイティブ／モバイルアプリの UI（iOS/Android/React Native/Flutter）。

---

出典: [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) v2.13.0（MIT ライセンス）を日本語化。
