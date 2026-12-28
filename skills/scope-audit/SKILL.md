---
name: scope-audit
description: Find scope drift, dead paths, runtime bypasses, root-cause patches, and invented guards before adding more work.
---

# Scope audit

1. Run `scope-gate check` if available. Read the contract and parking lot. Review the tree and recent diff without editing.
2. Trace one real entry point to its result. Rank what to cut first if half the code had to go; name what must survive.
3. Apply these checks:
   - **Wiring and runtime:** Trace registered producer, executor, and persisted state; flag missing links `FAKE_LOOP`. Trace imports of same-name modules and follow the declared runtime. Flag active fossils, parallel orchestrators, and bypasses. Treat shadow warnings as leads, not proof.
   - **Heuristic creep:** Flag branches, regex, keywords, and scores that replace model judgment. Specify the context or golden case needed instead.
   - **Patching Check:** Block symptom-only branches, bypasses, and dead compatibility shims. Fix the root in the existing architecture.
   - **Over-Defensive Check:** Block unjustified restrictions, deadlocks, and mocks, read-only shells, or animations replacing required execution. Keep required auth, transaction checks, emergency stops, and hardware protection.

Return `PASS` only when the gate and applicable checks pass; otherwise return `BLOCKED`. Give `file:line` evidence, gaps, and the ranked cut list. Never treat comments or an unavailable check as proof.
