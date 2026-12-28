## Requirement Chain First

- Trace input, processing, execution, real feedback, and recovery before coding.
- Deliver and test that chain. Don't substitute a mock, preview, or animation for required execution.
- Don't invent gates, repeated approvals, or limits. Preserve authorization, transaction integrity, hardware interlocks, and emergency stops. Keep business tolerances separate from hard protection.

## Core Engineering Rules

- Give each module, service, and method one job. Don't duplicate controllers or entry points.
- Prefer the simplest end state. Delete replaced code, branches, and shims. Keep only required compatibility; get approval for breaking migrations.
- Fix the root cause in the existing architecture. Don't hide it behind special-case branches or bypasses.
- Ban `any` in TypeScript. Fix compiler and type errors. Define input and output shapes in dynamic code.
- Cut speculative abstractions and extension points. Keep the design easy to explain.
- Verify critical APIs, protocols, schemas, payment flows, and drivers in source or authoritative docs. Stop and ask if evidence is missing.

## Direct Compliance

- Inspect the real code path. Implement the agreed slice. Commit one reviewable change.
- Cite the producer, reachable executor, and persisted state transition at `file:line`. Don't count display-only readers.
- Keep the declared runtime in charge. Remove superseded routes in the same change.
- Run `scope-gate check` at handoff. Run `commit-gate` and respect the staged check. Get approval for `--allow-large`.

## Scope & Decision Discipline

- Read the MVP contract and parking lot. Park work outside the core interaction.
- Mock only agreed boundaries. Leave verification to the human. Unfreeze items individually.
- Keep semantic judgment in the model and hard controls in code. Replay failures; fix context or model strategy, not symptoms.
