---
name: grill-with-docs
description: A relentless interview to sharpen a plan or design, which also creates docs (ADR's and glossary) as we go.
disable-model-invocation: true
---

Run a `/grilling` session, using the `/domain-modeling` skill.

## Answer format

Default to asking questions with the `AskUserQuestion` tool (2–4 concrete options),
rather than as free-form text the user has to type out. The tool always adds an
editable "Other" field, so the user can still write a custom answer.

Choose the format by question type:

- **Decisions → selection.** When the question is "which of these?" (an architectural
  choice, a yes/no, picking between named alternatives), use `AskUserQuestion` with
  concrete options.
- **Elicitation → free text.** When the question is genuinely open — "why this
  approach?", "what are the constraints?", "what scenarios matter?" — ask it as plain
  text. The value is in the user's own words; don't force 2–4 options that would
  narrow their thinking prematurely.

Other rules:

- **One question at a time.** Put a single question in each `AskUserQuestion` call;
  asking several at once is bewildering.
- **Show your recommendation.** For selection questions, place the recommended option
  first and append `(推奨)` to its label, matching the `/grilling` rule that every
  question carries a recommended answer.
- **Explore before asking.** If a question can be answered by reading the codebase,
  do that instead of asking.
