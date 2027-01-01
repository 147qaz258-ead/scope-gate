---
name: commit-gate
description: Review one finished slice before committing. Block scope drift, missing wiring, runtime bypasses, patches, and invented guards.
---

# Commit gate

1. Review read-only. Re-read disk files and, for staged work, the index including unchanged wiring. Run `scope-gate check` and `scope-gate check --staged` when staged changes exist. Block on failure or unavailable checks; `--allow-large` requires explicit human approval.
2. **Scope Diff Check:** Compare `git diff --name-only`, `git diff --cached --name-only` (both with `--no-renames`), and `git ls-files --others --exclude-standard` against the human-approved contract file list. Block unlisted changes or an unapproved, self-expanded or missing list; name paths and reasons.
3. Apply these checks:
   - **Atomicity:** Require one reviewable slice. Split unrelated changes.
   - **Wiring:** For queues, storage, events, RPC, or bridges, prove the producer, reachable executor, and persisted state transition for the same item. Mark missing links `FAKE_LOOP`; display-only readers do not count.
   - **Pivot:** Wire the replacement and remove or isolate the old path in the same change.
   - **Runtime:** Trace the declared runtime to execution and state. Block parallel routers, bypasses, and substitute subprocesses.
   - **Patching Check:** Block symptom-only branches, bypasses, and dead compatibility shims. Fix the root in the existing architecture.
   - **Over-Defensive Check:** Block unjustified restrictions, deadlocks, and mocks, read-only shells, or animations replacing required execution. Keep required auth, transaction checks, emergency stops, and hardware protection.
   - **Training:** Require `train-gate` evidence if dataset, training or model evaluation work is in scope.

Return `READY` (ready for human review, not permission to commit) only when all applicable checks pass; otherwise `BLOCKED`. Give actual command output, `file:line` evidence or N/A per check, and a commit-message draft stating loop proof and cleanup. Cite prior lines and diff for deletions. Human alone approves architecture and final submission; never commit or push before approval.
