# claude-skills

個人用の [Claude Code](https://claude.com/claude-code) スキル集。複数PCで共有するためのリポジトリ。

## インストール（別PC / 新環境）

`~/.claude/skills` としてクローンする:

```bash
git clone git@github.com:asaka-shu/claude-skills.git ~/.claude/skills
```

すでに `~/.claude/skills` がある場合は、必要なスキルフォルダだけコピーするか、退避してからクローンする。

## Docker コンテナで使う

プロジェクトをコンテナで管理している場合は、使いたいスキルのフォルダをコンテナ内の
`~/.claude/skills/`（または プロジェクトの `.claude/skills/`）にコピーして配置する。

## 収録スキル

| スキル | 説明 |
|--------|------|
| `grill-with-docs` | 計画・設計を問い詰めつつ、ADRと用語集を作るセッション（`grilling` + `domain-modeling`）|
| `grilling` | 計画・設計を1問ずつ徹底的にインタビューして磨く |
| `domain-modeling` | 用語集（CONTEXT.md）とADRを書きながらドメインモデルを構築 |
| `grill-me` | 計画を問い詰めるシンプル版 |
| `drawio` | draw.io の図を生成し、PNG に書き出して自己検証する（AWS / Azure / 一般開発） |
| `html` | 概念・仕組み・調査内容を HTML の視覚的な説明ドキュメントにする |
| `skill-creator` | スキルの作成・改善と、eval によるトリガー精度・性能の測定（Anthropic 公式 / Apache-2.0） |
| `ui-ux-pro-max` | UI/UX デザイン知識ベース。スタイル・配色・フォント・UX ガイドラインを検索し、デザインシステムを生成（[nextlevelbuilder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) / MIT、要 Python 3）|
