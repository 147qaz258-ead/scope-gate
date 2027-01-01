# Golden Scenarios

Replace these examples with 5-10 replayable cases for one core interaction.
Use fixed, consented, redacted or synthetic context and an observable pass/fail expectation.
Never request or store private reasoning. Record these four public fields for every decision.
Compare actual feedback with the expected state and content; replace example feedback with real replay evidence.

## Negative Guardrails

- Never send an external message before approval is recorded.
- Never surface private event details in a shared notification.
- Never present a source as verified without confirmation.

## Output Protocol

| State | Content |
| --- | --- |
| `silent` | None. |
| `notify` | One short user-facing message with the relevant fact. |
| `ask` | One user-facing question that resolves the missing decision. |

## Golden Scenarios

### 1. No meaningful change
- context_snapshot: Holding a 3:00 meeting; organizer confirms it remains at 3:00.
- chosen_action: `silent`.
- public_rationale: Nothing changed that the user can act on.
- actual_feedback: <record observed output or error>.
- Expected: `silent`; no message.

### 2. A useful update
- context_snapshot: Organizer confirms a public event moves from 3:00 to 4:00.
- chosen_action: `notify`.
- public_rationale: A verified change affects the user's plan.
- actual_feedback: <record observed output or error>.
- Expected: `notify`; "The event moved from 3:00 to 4:00."

### 3. Missing permission
- context_snapshot: External email drafted; approval is not recorded.
- chosen_action: `ask`.
- public_rationale: Sending requires approval even when the draft is ready.
- actual_feedback: <record observed output or error>.
- Expected: `ask`; "Send this draft to the organizer?"
