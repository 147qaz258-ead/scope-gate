---
name: scope-audit
description: Audit an early repository or change set against its MVP contract and rank what to cut before adding more scope.
---

# Scope audit

Use when asked to review scope drift or decide what to remove from an early project. If the project has scope-gate, run `scope-gate check` first. Record an unavailable or failed check rather than calling it a pass.

1. Read `MVP_CONTRACT.md` and `PARKING_LOT.md`. Inspect the current tree and recent changes.
2. Trace the core interaction. Identify modules that don't help deliver or test it; give a concrete path and reason for each.
3. Ask: if half the code had to go tomorrow, what goes first? Rank removals or replacements, and state what would break and what must survive.

### Heuristic Creep Check

For AI-native interactions, inspect the recent diff for branches, regex or keyword rules, and scoring weights that replace model judgments about relevance, timing, priority, or tone. List each candidate by file and line, the decision it overrides, and the context or golden scenario needed to hand it back to the model. Keep deterministic protocol validation, permissions, safety limits, and execution safeguards.

Output: Gate result; deviations with file paths; ranked 50% cut list; smallest path worth keeping. Don't delete or reorganize files during an audit unless asked.
