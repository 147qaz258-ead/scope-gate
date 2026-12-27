## Scope gate

- Read `MVP_CONTRACT.md` and `PARKING_LOT.md` before planning or coding.
- Challenge proposed work against the one core interaction. Say what assumption might fail and what evidence would change your mind. Don't use praise or agreement instead of analysis.
- Until the human signs off, build only the mock slice. Don't implement parked work or prepare architecture for it. Never check a box on the human's behalf.
- Run `scope-gate check` before handing off; use `scope-gate check --staged` to review the commit. Fix the scope issue rather than deleting keywords or raising limits to make a check pass.
- After signoff, review frozen items individually. Passing the gate is not blanket approval to build them.

## Central Intelligence & Anti-Hardcoding Boundary

For AI-native interactions, keep the body thin and the brain central:

- Senses: assemble clean, relevant context. Hands: validate and render or execute the finite output protocol. Safety belts: enforce permissions, rate limits, retries, format checks, and loop bounds in code.
- The central model owns semantic judgments such as relevance, priority, timing, and tone. Don't substitute business branches, keyword or regex rules, or hand-tuned scores for those decisions.
- Turn bad experiences into replayable scenarios. Inspect the context sent, observable decision, and actual feedback before changing behavior. Fix the context or the model strategy, not the symptom with a code exception.
