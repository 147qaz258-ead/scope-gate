# scope-gate

Execution discipline for AI coding agents in software, firmware, hardware and model training projects. Merge the [rules](templates/AGENTS.snippet.md) into your project's `AGENTS.md` once. Then state the smallest business requirement and its observable outcome.

| Layer | Rule |
| --- | --- |
| v0.1 Scope creep | Prove one interaction. Park the rest. |
| v0.2 Heuristic creep | Keep semantic judgment in the model. Replay failures. |
| v0.3 Fake loops and mega-commits | Prove execution and persisted state. Keep commits small. |
| v0.4 Patchwork and over-defense | Fix the root cause. Delete dead shims. Keep real safeguards, not invented blockers. |
| Slice & training gates | Approve exact files before work; isolate data and prove model capability. |

## Get started

Requires Node.js 18+ and Git for diff checks. No third-party dependencies or build step. Run `npm install --global .` from this checkout, or invoke `node ./bin/scope-gate.mjs` directly.

In your project:

```sh
scope-gate init
scope-gate check
```

`init [dir]` creates the contract and parking lot. Add `--ai-native` for [golden scenarios](templates/GOLDEN_SCENARIOS.md) and `--training` for the optional [train card](templates/TRAIN_CARD.md). Flags can be combined. Files are preserved unless you pass `--force`.

Load the [six Skills](skills) in your agent or point it at the relevant `SKILL.md`:

- **Kickoff:** Define one outcome, exact touch list and wiring. Stop at READY until the human approves.
- **Mock slice:** Build Stage 1 at agreed mock boundaries, or unmock and wire the next Stage 2+ slice. Stop before touching any unlisted file.
- **Scope audit:** Read-only evidence of scope drift, fake wiring, bypasses, patches, and invented blockers.
- **Trajectory triage:** Replay an AI failure with four observable fields; fix context or model strategy, never hidden reasoning.
- **Commit gate:** Review actual diffs, real execution, persisted state, and cleanup; human approves final submission.
- **Train gate (optional):** Only for dataset construction, training/fine-tuning/RL or model evaluation. Check split integrity, fair baselines, actual capability, minimal loop, and one-factor iterations.

Use one worktree and one execution agent by default; extra worktrees or background parallel agent branches require explicit per-use human approval. Self-review cannot approve architecture or authorize commit/push.

## CLI checks

```sh
scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400] [--allow-large] [--strict-shadows]
```

- Require both documents and at least one verification checkbox. Keep new contracts within 70 lines; the CLI retains the legacy hard limit of 80. Only a human marks verification complete.
- In `## Slice Plan`, list exact repo-relative paths using one `` - File: `path` `` entry each, including planning files to be changed; use forward slashes, no globs. Replace the draft plan and record wiring before human approval. Both stages block paths outside the list, including new files and deletions; `--allow-large` does not bypass it. Legacy contracts without this section still run existing CLI checks; Skills require an approved plan before implementation/review.
- Both stages cap Git changes at 8 files or 400 added lines by default. Only Stage 1 blocks added parked keywords (case-insensitive literals, excluding the contract and parking lot). With explicit human approval, `--allow-large` bypasses size only.
- Default diffs cover unstaged tracked changes and non-ignored untracked files. `--staged` reads the index, including the staged documents and source tree. Review both diffs plus untracked files for the approved scope. Outside Git, document and shadow checks still run but diff checks are skipped.
- Same-stem modules across directories warn; `--strict-shadows` blocks. Inspect findings before deleting anything.

`PASS` exits 0; `BLOCKED` exits 1. The CLI compares paths but cannot authenticate human approval of a list. Skills re-read files and use real commands and `file:line` evidence; the CLI does not perform semantic or static analysis of wiring, training, or self-review.

## Local pre-commit hook

With `scope-gate` on PATH, add or merge this into `.git/hooks/pre-commit`. Make it executable with `chmod +x .git/hooks/pre-commit` and stage the initialized documents.

```sh
#!/bin/sh
set -eu
exec scope-gate check --staged
```

Run `scope-audit` and `commit-gate` separately and wait for human final approval before committing or pushing. Run tests with `npm test`.
