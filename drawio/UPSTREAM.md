# 上流同期の記録

最終同期日: **2026-09-11**（`node scripts/sync-upstream.js` で更新）

| 生成物 | 取得元 | 最終 commit |
|--------|--------|-------------|
| references/xml.md | jgraph/drawio-mcp shared/xml-reference.md | `be57d3d4cb73` |
| references/mermaid.md | jgraph/drawio-mcp shared/mermaid-reference.md | `aa00015ec81f` |
| （SKILL.md の元ネタ） | jgraph/drawio-mcp plugins/claude-code/skills/drawio/SKILL.md | `908e8bdf2d72` |
| references/aws-icons.tsv, aws-groups.tsv | jgraph/drawio Sidebar-AWS4.js | `f3abfe0f082c` |
| references/azure-icons.tsv | jgraph/drawio Sidebar-Azure2.js | `73c4a9119624` |

## 抽出件数

- AWS アイコン: 900（resource 329 / shape 571）
- AWS グループ/コンテナ: 20
- Azure アイコン: 701

## 注意

- `references/xml.md` と `references/mermaid.md` は上流原文をそのまま上書きする。
  手を入れたい場合は別ファイルに書くこと（同期で消える）。
- `SKILL.md` は上流を参考にした独自版なので、このスクリプトでは上書きしない。
  上流 SKILL.md の commit が動いていたら差分を目で見て取り込む。
- 抽出件数が大きく減った場合、上流の JS 構造が変わった可能性が高い。
  スクリプトは件数チェックで異常終了するので、パーサ側を直す。
