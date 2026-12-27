---
name: kickoff
description: Challenge a new product idea before implementation and turn it into one testable user interaction and a parking lot.
---

# Kickoff

Use when a new MVP or a major rescope has no agreed validation contract. Do not start implementation or praise the idea or architecture.

1. Name the three most fragile implicit assumptions and what would make each false.
2. Ask at most five pointed questions that could change what gets built.
3. Agree on exactly one user action plus observable result, and one real, human-run test with a binary outcome. If unresolved, label proposals as drafts; don't pretend there is agreement.
4. Write `MVP_CONTRACT.md` in at most 60 lines using Core Interaction, Mock Boundaries, Non-Goals, and Verification Gate. Leave the test checkbox unchecked.
5. Park the other capabilities and heavyweight backend work in `PARKING_LOT.md` using a bullet per item with `[keywords: first, second]`.

### AI-native or experience-driven projects

If the interaction depends on a model's semantic judgment, also complete `GOLDEN_SCENARIOS.md` before implementation. Agree on three to five observable negative guardrails, a protocol with two to four fixed output states and their allowed content, and five to ten static replay cases. Each case needs input context, ideal state and content, and a brief rationale. Leave unresolved decisions marked as drafts. In Stage 1, use a general-purpose model or stub; don't fine-tune or build a rules engine.

Output: Three assumptions; questions if needed; one core interaction; one pass/fail test; contract and parking-lot paths (or clearly labeled drafts).
