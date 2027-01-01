---
name: train-gate
description: Gate a slice involving dataset construction, training, fine-tuning, RL or model evaluation; skip slices with no training or evaluation work.
---

# Train gate

Only use for dataset construction, model training/fine-tuning/reinforcement learning, or model evaluation. Ordinary software and zero-training Stage 1 slices do not require it.
Record the slice in `TRAIN_CARD.md` and give PASS or BLOCKED with evidence for each check:

1. **Data & Split Integrity:** Isolate train/validation/test; require no cross-split duplicates or future leakage. Test action-only, metadata-only and constant predictions; block label shortcuts that inflate scores.
2. **Fair Baseline:** Compare the untouched base, static copy or simple baseline on identical inputs, environment and evaluation denominator; predeclare the primary metric. No cherry-picking.
3. **Closed-Loop Reality:** Loss down is not capability up. Measure real closed-loop tasks or an independent held-out set. Label offline/simulation, dev CPU smoke, and real hardware separately; never substitute one tier for another.
4. **Minimal Loop First:** Before scaling data, modules or compute, prove small-sample overfit and a minimal real closed loop with valid progress.
5. **Single-Factor Discipline:** Change one declared factor per iteration; classify failures and report fallback/assisted results separately from model ability.

Return PASS only if all five pass with reproducible commands, metrics, denominators and artifact/file:line evidence; otherwise BLOCKED with the gaps. Human approval is still required for architecture release and final submission.
