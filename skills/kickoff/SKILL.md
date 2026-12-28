---
name: kickoff
description: Turn a new MVP or rescope into one agreed user action, one binary human test, and a parking lot.
---

# Kickoff

1. Name three fragile assumptions and how to disprove them. Ask at most five decisive questions. Do not praise or implement.
2. Agree on one user action, its observable result, and one real human-run pass/fail test.
3. Write `MVP_CONTRACT.md` in at most 60 lines: Core Interaction, Mock Boundaries, Non-Goals, Verification Gate. Leave verification unchecked. Park the rest in `PARKING_LOT.md` using `[keywords: first, second]` per item.
4. If model judgment matters, fill `GOLDEN_SCENARIOS.md`: 3–5 observable guardrails, 2–4 output states, and 5–10 replay cases with context, expected state and content, and rationale. Use a general-purpose model or stub in Stage 1; skip fine-tuning and rules engines.

Return `READY` with the agreed action, test, and file paths; otherwise return `BLOCKED` and mark unresolved proposals as drafts.
