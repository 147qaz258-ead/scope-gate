---
name: trajectory-triage
description: Replay a bad model decision and fix context or model judgment without a business-rule patch.
---

# Trajectory triage

1. Record only consented, redacted, publicly observable decision evidence:
   - `context_snapshot`: key inputs, image or state summary.
   - `chosen_action`: selected action or tool call.
   - `public_rationale`: 1-2 sentences of shareable decision basis, not hidden thoughts.
   - `actual_feedback`: real environment/hardware result or error.
2. Never request or store private reasoning. Reproduce missing evidence; compare actual with expected.
3. Pick **Sense Issue** for missing, stale, or noisy context; **Brain Issue** for wrong judgment with sufficient context. Fix input or model instructions/examples, not business-rule patches. Keep deterministic permission and safety checks.
4. Replay the same entry point; record a representative case in `GOLDEN_SCENARIOS.md` with the four fields and expected state/content.

Return `PASS` only if replay meets the expectation; otherwise return `BLOCKED`. Include redacted evidence, issue label if known, fix, replay result or gap, and case path.
