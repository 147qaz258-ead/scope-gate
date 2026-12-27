# scope-gate

Validate one interaction before building the platform around it. A typical spec says what to build; scope-gate also records what not to build yet. It pairs Agent Skills and repository rules with a deterministic diff check.

## Install from this checkout

Requires Node.js 18+ and Git for diff checks. No dependencies or build step.

From the scope-gate directory, run `npm install --global .` to put `scope-gate` on your PATH. To try it without installing, run `node ./bin/scope-gate.mjs` with the same arguments.

In your project:

```sh
scope-gate init
scope-gate check
```

`init [dir]` creates the contract and parking lot. It skips existing files unless you pass `--force`. Merge [the rule snippet](templates/AGENTS.snippet.md) into your project's `AGENTS.md`. Make the [three Skills](skills) available through your agent's skill installation mechanism, or have it read the relevant `SKILL.md` directly.

## The workflow

1. **Kickoff.** Challenge the idea. Pick one user interaction and one pass/fail test. Put everything else in the parking lot.
2. **Mock slice.** Use fixtures or stubs for the parked boundaries. Deliver one runnable path from user action to outcome.
3. **Audit and verify.** Run the gate, cut anything that doesn't support the path, and have a human run the verification test. Only then mark the checklist complete. Review parked features one at a time before unfreezing them.

## What the gate checks

```sh
scope-gate check [dir] [--staged] [--max-files=8] [--max-lines=400]
```

- Both documents must exist. Keep the contract at 60 lines or fewer when authoring; the CLI blocks above 80.
- At least one verification checkbox must be present. Any unchecked item means `STAGE_1_UNVERIFIED`; all checked means `STAGE_2_VERIFIED`.
- In Stage 1, Git checks reject changes over either limit, or added lines containing a parked keyword. Keywords are case-insensitive literal matches. The two documents are excluded from keyword scanning, not from the size limits.
- Default mode checks unstaged tracked changes and non-ignored untracked files; untracked text is scanned. Use `--staged` to check the index, including the staged versions of both documents, before committing. Without a Git repository, only document checks run.
- Stage 2 disables the diff guards, not the document checks. A checked box records a human decision; the CLI can't validate that decision or decide which features to unfreeze.

`PASS` exits 0; `BLOCKED` exits 1. This is a scope tripwire, not a semantic review or a security boundary. Keep keywords specific to avoid false positives.

Run the test suite with `npm test`.
