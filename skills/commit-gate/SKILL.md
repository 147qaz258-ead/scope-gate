---
name: commit-gate
description: Review one finished slice before committing. Block missing wiring, runtime bypasses, root-cause patches, and invented guards.
---

# Commit gate

1. Run `scope-gate check --staged` if changes are staged; otherwise run `scope-gate check`. Block on failure or unavailable checks. Use `--allow-large` only with explicit human approval.
2. Review read-only. For staged work, inspect the index, including unchanged wiring. Cite each applicable check at `file:line`; for a deletion, cite the prior line and staged removal.
3. Apply these checks:
   - **Atomicity:** Require one reviewable slice. Split unrelated changes.
   - **Wiring:** For queues, storage, events, RPC, or bridges, prove the producer, reachable executor, and persisted state transition for the same item. Mark missing links `FAKE_LOOP`; display-only readers do not count.
   - **Pivot:** Wire the replacement and remove or isolate the old path in the same change.
   - **Runtime:** Trace the declared runtime to execution and state. Block parallel routers, bypasses, and substitute subprocesses.
   - **Patching Check:** Block symptom-only branches, bypasses, and dead compatibility shims. Fix the root in the existing architecture.
   - **Over-Defensive Check:** Block unjustified restrictions, deadlocks, and mocks, read-only shells, or animations replacing required execution. Keep required auth, transaction checks, emergency stops, and hardware protection.

Return `READY_TO_COMMIT` only when all applicable checks pass; otherwise return `BLOCKED_SPLIT_OR_FIX`. Include the gate result, evidence or N/A per check, and a commit-message draft stating loop proof and cleanup. Name the fix if blocked.
