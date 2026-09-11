---
name: grill-me
description: Interview the user relentlessly about a plan or design until reaching shared understanding, resolving each branch of the decision tree. Use when user wants to stress-test a plan, get grilled on their design, or mentions "grill me".
---

このプランのあらゆる側面について、共通理解に達するまで容赦なく私にインタビューしてください。設計ツリーの各枝を辿り、意思決定間の依存関係を一つずつ解消していきます。各質問には、あなたの推奨する回答を必ず添えてください。

質問は一度に1つずつ行ってください。

コードベースを調べれば答えられる質問は、質問せずに自分でコードベースを調べてください。

## 回答の形式

質問は原則として `AskUserQuestion` ツール（具体的な選択肢2〜4個）で行ってください。「なぜこのアプローチなのか?」「制約は何か?」「どのシナリオが重要か?」といった自由回答型の掘り下げ質問でも同様です。コードベースやこれまでの会話から分かっていることをもとに、もっともらしい選択肢はあなた自身が提案してください。このツールには常に編集可能な「Other（その他）」欄が追加されるので、どの選択肢も合わない場合はユーザーが自由記述で答えられます。ただし、毎回ゼロから入力させるべきではありません。妥当な選択肢をまったく提案できない場合（固有名詞、人名、妥当な候補のない数値など）に限り、通常の自由記述にフォールバックしてください。
