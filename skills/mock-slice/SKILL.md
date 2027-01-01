---
name: mock-slice
description: Build the approved Stage 1 path, or unmock and wire the next Stage 2+ slice.
---

# Mock slice

1. Read `MVP_CONTRACT.md` and `PARKING_LOT.md`. Require a human-approved Slice Plan and exact file list. Stop if absent, unresolved or not approved.
2. Change only listed files. If another file is needed, stop and report the path and reason; wait for a revised approved plan.
3. Build one path from real input to observable result. Stub only approved Stage 1 boundaries. In Stage 2+, replace agreed stubs with real executors or wire the next small slice; remove replaced paths. Keep real safety and permission boundaries.
4. Exercise the human entry point, execution, state/output and failure recovery. Never present a stub as real execution or sign off for the human.

Return `PASS` only if the scoped path ran and produced the expected result; otherwise return `BLOCKED`. Give the command, action, observed result, mocks, and evidence gaps.
