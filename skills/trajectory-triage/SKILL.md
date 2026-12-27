---
name: trajectory-triage
description: Replay a poor AI interaction, classify the failure as a sense or brain issue, and turn it into a golden scenario without hardcoded fixes.
---

# Trajectory triage

Use when a person reports a bad AI decision or an experience differs from a golden scenario. Don't patch a model judgment with a business if/else, keyword rule, or score.

1. Check for an existing trajectory record. Collect the minimum consented, redacted context snapshot actually sent to the model, the observable output state and content, and the person's actual reaction and expected result. Record a brief decision rationale only if already available; never request or store private reasoning. If the evidence is missing, note the gap and reproduce the case before diagnosing.
2. Assign one label. **Sense Issue:** decision-relevant context was missing, stale, or drowned in noise. Improve the input and rerun. **Brain Issue:** sufficient context was present, but the decision failed. Adjust the model instructions or examples, or save a redacted example for future training.
3. Propose the smallest change and replay it through the same entry point. Append a representative case to `GOLDEN_SCENARIOS.md` with fixed context, expected protocol state and content, and a short rationale. Keep deterministic permission and safety enforcement in code.

Output: Redacted trajectory; Sense Issue or Brain Issue with evidence; smallest change; replay result or gap; golden scenario path.
