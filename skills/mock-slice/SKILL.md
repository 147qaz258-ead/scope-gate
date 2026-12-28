---
name: mock-slice
description: Build one runnable Stage 1 interaction with stubs only at agreed boundaries.
---

# Mock slice

1. Read `MVP_CONTRACT.md` and `PARKING_LOT.md`. Stop if the contract is absent or unresolved.
2. Build one path from real user input to observable result. Stub only approved Stage 1 boundaries. Do not add a database, complex auth, multi-source sync, or future abstractions unless required. Keep actual safety and permission boundaries.
3. Exercise the human entry point. Never present a stub as real execution or sign off for the human.

Return `PASS` only if the scoped path ran and produced the expected result; otherwise return `BLOCKED`. Give the command, action, observed result, mocks, and evidence gaps.
