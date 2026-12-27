# Agent rules for scope-gate

- Protect the core interaction: a person can initialize a small contract and run a deterministic check on changes.
- Challenge new scope with evidence. Don't praise an idea in place of testing its assumptions.
- Keep the CLI to `init` and `check`, using Node.js 18+ standard-library ESM. No npm dependencies, build step, UI, agent runtime, or LLM API.
- Stick to the v0.1 layout. Don't add abstractions or infrastructure for hypothetical features.
- Run `npm test` for changes. Test Git behavior with actual temporary repositories.
- In a project that adopts scope-gate, never mark verification items complete on the human's behalf.
