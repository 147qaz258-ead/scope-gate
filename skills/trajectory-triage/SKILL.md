---
name: trajectory-triage
description: Replay a bad model decision and fix context or model judgment without a business-rule patch.
---

# Trajectory triage

1. Use only consented, redacted inputs, observable output, and actual versus expected feedback. Never request or store private reasoning. Reproduce missing evidence before diagnosing.
2. Pick the cause: **Sense Issue** for missing, stale, or noisy context; **Brain Issue** for wrong judgment with enough context. Fix the input or model instructions and examples. Keep deterministic permission and safety checks.
3. Replay the same entry point. Add a representative case to `GOLDEN_SCENARIOS.md` with fixed input, expected state and content, and brief rationale.

Return `PASS` only if replay meets the expected result; otherwise return `BLOCKED`. Include redacted evidence, issue label if known, fix, replay result or gap, and case path.
