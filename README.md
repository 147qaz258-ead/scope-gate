# scope-gate

Execution discipline for AI coding agents in software, firmware, and hardware projects. Merge the [rules](templates/AGENTS.snippet.md) into your project's `AGENTS.md` once. Then state the smallest business requirement and its observable outcome.

| Layer | Rule |
| --- | --- |
| v0.1 Scope creep | Prove one interaction. Park the rest. |
| v0.2 Heuristic creep | Keep semantic judgment in the model. Replay failures. |
| v0.3 Fake loops and mega-commits | Prove execution and persisted state. Keep commits small. |
| v0.4 Patchwork and over-defense | Fix the root cause. Delete dead shims. Keep real safeguards, not invented blockers. |

## Get started

Requires Node.js 18+ and Git for diff checks. No third-party dependencies or build step. Run `npm install --global .` from this checkout, or invoke `node ./bin/scope-gate.mjs` directly.

In your project:

```sh
scope-gate init
scope-gate check
```

`init [dir]` creates the contract and parking lot. Add `--ai-native` for [golden scenarios](templates/GOLDEN_SCENARIOS.md). Files are preserved unless you pass `--force`.

Load the [five Skills](skills) in your agent or point it at the relevant `SKILL.md`:

- **Kickoff:** Define one verified outcome and park non-goals.
- **Mock slice:** Prove the path with agreed mock boundaries. Never pass a mock off as real delivery.
- **Scope audit:** Find scope drift, fake wiring, bypasses, patches, and invented blockers.
- **Trajectory triage:** Replay an AI failure; fix context or model strategy.
- **Commit gate:** Run the staged check and prove real execution, persisted state, and safe cleanup.

## CLI checks

```sh
scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400] [--allow-large] [--strict-shadows]
```

- Require both documents and at least one verification checkbox. Keep the contract within 60 lines; the CLI blocks above 80. Only a human marks verification complete.
- Both stages cap Git changes at 8 files or 400 added lines by default. Only Stage 1 blocks added parked keywords (case-insensitive literals, excluding the contract and parking lot). With explicit human approval, `--allow-large` bypasses size only.
- Default diffs cover unstaged tracked changes and non-ignored untracked files. `--staged` reads the index, including the staged documents and source tree. Outside Git, document and shadow checks still run.
- Same-stem modules across directories warn; `--strict-shadows` blocks. Inspect findings before deleting anything.

`PASS` exits 0; `BLOCKED` exits 1. Skills review wiring, patches, and excessive defenses. The CLI does not perform semantic or static analysis for those checks.

## Local pre-commit hook

With `scope-gate` on PATH, add or merge this into `.git/hooks/pre-commit`. Make it executable with `chmod +x .git/hooks/pre-commit` and stage the initialized documents.

```sh
#!/bin/sh
set -eu
exec scope-gate check --staged
```

Run the `commit-gate` Skill separately. Run tests with `npm test`.
