---
name: mock-slice
description: Build the thinnest runnable path for an agreed MVP before human validation, replacing peripheral systems with fixtures or stubs.
---

# Mock slice

Use after kickoff defines one core interaction and before human verification. Read `MVP_CONTRACT.md` and `PARKING_LOT.md` before touching code. If they are missing or unresolved, stop and establish the contract first.

1. Trace one path from user action to observable result.
2. Use static JSON, a local file, or a minimal stub for every mocked boundary. Do not add a real database, complex auth, multi-source sync, or extension abstractions for later.
3. Build only that path and exercise it through the same entry point the human will use. Keep it runnable today.
4. Report observed behavior. Do not mark verification checkboxes yourself.

Output: Run command; action to take; expected result; mocked boundaries; any gap in what you verified.
