# scope-gate

Validate one interaction before building the platform around it. A typical spec says what to build; scope-gate also records what not to build yet. It pairs Agent Skills and repository rules with a deterministic diff check.
- **v0.1: Scope Creep.** Freeze non-goals while validating one interaction.
- **v0.2: Heuristic Creep.** Keep semantic decisions in the model, not in rule patches.
- **v0.3: Fake Loops & Mega-Commits.** Prove the wiring, remove abandoned modules, and keep commits reviewable.

## Install from this checkout

Requires Node.js 18+ and Git for diff checks. No dependencies or build step.

From the scope-gate directory, run `npm install --global .` to put `scope-gate` on your PATH. To try it without installing, run `node ./bin/scope-gate.mjs` with the same arguments.

In your project:

```sh
scope-gate init
scope-gate check
```

`init [dir]` creates the contract and parking lot. It skips existing files unless you pass `--force`. Merge [the rule snippet](templates/AGENTS.snippet.md) into your project's `AGENTS.md`. Make the [five Skills](skills) available through your agent's skill installation mechanism, or have it read the relevant `SKILL.md` directly.

## When to use each Skill

1. **Kickoff.** Challenge the idea. Pick one user interaction and one pass/fail test. Put everything else in the parking lot.
2. **Mock slice.** Use fixtures or stubs for the parked boundaries. Deliver one runnable path from user action to outcome.
3. **Scope audit.** Review suspected scope drift, dead-end wiring, or runtime bypasses. Have a human run the verification test and mark the checklist complete. Review parked features one at a time before unfreezing them.
4. **Trajectory triage.** Replay a poor AI interaction. Fix missing context or poor model judgment rather than adding a rule patch.
5. **Commit gate.** Before committing, run the staged check and cite code evidence for atomicity, real execution and persisted state, old-module removal, and core runtime integrity.

## For AI-native projects

Run `scope-gate init --ai-native` to also create [`GOLDEN_SCENARIOS.md`](templates/GOLDEN_SCENARIOS.md). Plain `init` still creates only the contract and parking lot. Existing files are preserved unless you opt in to `--force`.

Keep the body thin: code prepares context, validates and carries out a small output protocol, and enforces safety limits. The central model decides what is relevant, when to act, and how to respond. Don't patch semantic mistakes with keyword rules or hand-tuned scores.

- **Kickoff** defines 3–5 negative guardrails, a small set of output states, and 5–10 replayable golden scenarios.
- **Mock slice** makes one interaction runnable with fixtures before expanding scope.
- **Scope audit** runs the gate and reviews recent changes for hand-coded decisions that belong in the model.
- **Trajectory triage** reviews a context snapshot, the model's decision, and human feedback. Fix noisy or missing context for a Sense Issue; improve examples or strategy for a Brain Issue. Turn useful failures into replayable cases.

This workflow is opt-in. `check` does not require golden scenarios or statically analyze heuristics.

## What the gate checks

```sh
scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400] [--allow-large] [--strict-shadows]
```

- Both documents must exist. Keep the contract at 60 lines or fewer when authoring; the CLI blocks above 80.
- At least one verification checkbox must be present. Any unchecked item means `STAGE_1_UNVERIFIED`; all checked means `STAGE_2_VERIFIED`.
- Both stages block Git changes above 8 files or 400 added lines by default. Split oversized changes; use the one-off `--allow-large` override only with explicit human approval. It bypasses only the size limits.
- In Stage 1, added lines containing a parked keyword also block. Keywords are case-insensitive literal matches. The two documents are excluded from keyword scanning, not from size limits. Stage 2 removes only the keyword block.
- Default diff checks cover unstaged tracked changes and non-ignored untracked files. Use `--staged` to check the index, including staged contract files and the staged source tree. Outside Git, the document and shadow checks still run.
- Same-stem source modules in different directories warn by default; `--strict-shadows` makes warnings block. Common stems, test files, and excluded directories such as `archive` and `build` are skipped. Inspect warnings before deleting anything.

`PASS` exits 0; `BLOCKED` exits 1. A checked box records human verification. The CLI does not prove wiring or replace the Skill review.

## Local pre-commit hook

With `scope-gate` on PATH, put this in `.git/hooks/pre-commit` (or merge it into your existing hook), then make it executable with chmod +x .git/hooks/pre-commit. Stage the initialized contract files too.

```sh
#!/bin/sh
set -eu
exec scope-gate check --staged
```

Run the `commit-gate` Skill before committing; the hook only runs the CLI checks. Run the test suite with npm test.
