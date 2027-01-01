---
name: kickoff
description: Define one small MVP or next slice, its human test, exact touch list, and parking lot before implementation.
---

# Kickoff

1. Name three fragile assumptions and how to disprove them. Ask at most five decisive questions. Do not praise or implement.
2. Agree on one user action, its observable result, and one real human-run pass/fail test.
3. Write `MVP_CONTRACT.md` in at most 70 lines: Core Interaction, Mock Boundaries, Non-Goals, Slice Plan, Verification Gate. List exact repo-relative files to change or add (including planning files), max touch set, and entry -> executor -> state/output. Leave initial verification unchecked; in Stage 2+, preserve the human-marked gate and put the next acceptance test in Slice Plan.
4. Park the rest in `PARKING_LOT.md` using `[keywords: first, second]` per item. If model judgment matters, define 3-5 guardrails, 2-4 output states and 5-10 replay cases in `GOLDEN_SCENARIOS.md`. Use a general-purpose model or stub for Stage 1 unless training is required.

Return `READY` with the action, test, touch list, wiring and file paths; otherwise return `BLOCKED` and mark unresolved proposals as drafts.
Stop after READY. Wait for explicit human approval of the plan before implementation; never edit business code during kickoff.
