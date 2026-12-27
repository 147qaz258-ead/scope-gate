## Scope gate

- Read `MVP_CONTRACT.md` and `PARKING_LOT.md` before planning or coding.
- Challenge proposed work against the one core interaction. Say what assumption might fail and what evidence would change your mind. Don't use praise or agreement instead of analysis.
- Until the human signs off, build only the mock slice. Don't implement parked work or prepare architecture for it. Never check a box on the human's behalf.
- Run `scope-gate check` before handing off; use `scope-gate check --staged` to review the commit. Fix the scope issue rather than deleting keywords or raising limits to make a check pass.
- After signoff, review frozen items individually. Passing the gate is not blanket approval to build them.
