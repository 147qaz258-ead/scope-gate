---
name: commit-gate
description: Review a finished coding slice or staged change before committing it. Require evidence for real execution, old-module removal, and core runtime integrity.
---

# Commit gate

Use just before `git commit` or when a coding task is done and ready for acceptance. This is a read-only review.

1. Run the local `scope-gate check --staged` if `git diff --cached --name-only` lists changes; otherwise run `scope-gate check`. Stop on failure or an unavailable check. Split large changes by default. Use `--allow-large` only after explicit human approval for this change.
2. Inspect the relevant diff and code snapshot. For a commit, inspect the index, including unchanged wiring in that snapshot. Unstaged fixes do not count. Cite concrete `file:line` evidence for every applicable check; comments and docs aren't proof. For deleted files, cite the prior revision's line and the staged deletion.

- **Atomicity Check:** Name the one reviewable slice and cite its entry point and outcome. Block unrelated changes or a big-bang cross-component rewrite; ask for a split.
- **Closed-Loop Wiring Proof:** For queues, JSONL or database writes, events, RPC, or cross-component bridges, trace the same item end to end. Cite the **Producer** that writes it, the **Real Executor/Consumer** registered and reached by the running entry point that performs the work, and the **State Transition** that persists the result. A UI that merely reads and displays a queued item is not a consumer. Mark missing links `FAKE_LOOP` and block.
- **Build-and-Delete Pivot Check:** For a replacement, show where the new path is wired and which obsolete files are deleted or moved to an isolated archive in this same change. Block active old paths and duplicate engines left behind.
- **Core Runtime Integrity:** Follow the declared runtime or main loop from the actual entry point to execution and state. Block an undeclared parallel router, bypass, or temporary stateless subprocess that takes over orchestration.

Output: `READY_TO_COMMIT` or `BLOCKED_SPLIT_OR_FIX`; gate result; one evidence line per check (or why it doesn't apply); a short commit-message draft stating how the loop was verified and what old files were removed (or why neither applies). If blocked, say exactly what must change before committing.
