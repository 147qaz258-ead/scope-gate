---
name: scope-audit
description: Find scope drift, dead paths, runtime bypasses, root-cause patches, and invented guards before adding more work.
---

# Scope audit

1. Review read-only. Re-read disk files, the contract and parking lot; run `scope-gate check` and the staged check if relevant. Use real command output, not prior claims.
2. **Scope Diff Check:** Compare `git diff --name-only`, `git diff --cached --name-only` (both with `--no-renames`), and `git ls-files --others --exclude-standard` to the human-approved exact file list. Block any unlisted change, including a self-expanded list; cite path and reason. If the approved list is missing, block.
3. Trace one real entry point to its result. Rank what to cut first if half the code had to go; name what must survive.
4. Apply these checks:
   - **Wiring and runtime:** Trace registered producer, executor, and persisted state; flag missing links `FAKE_LOOP`. Trace imports of same-name modules and follow the declared runtime. Flag active fossils, parallel orchestrators, and bypasses. Treat shadow warnings as leads, not proof.
   - **Heuristic creep:** Flag branches, regex, keywords, and scores that replace model judgment. Specify the context or golden case needed instead.
   - **Patching Check:** Block symptom-only branches, bypasses, and dead compatibility shims. Fix the root in the existing architecture.
   - **Over-Defensive Check:** Block unjustified restrictions, deadlocks, and mocks, read-only shells, or animations replacing required execution. Keep required auth, transaction checks, emergency stops, and hardware protection.
   - **Training:** If the slice involves dataset work, training or model evaluation, require evidence from `train-gate`.

Return `PASS` only when all applicable checks pass; otherwise `BLOCKED`. Give command output, `file:line` evidence, gaps and ranked cut list. Human architecture approval and submission remain separate; never commit or push on self-review.
