# Golden Scenarios

Replace these examples with 5–10 replayable cases for one core interaction.
Use fixed, redacted or synthetic context and an observable pass/fail expectation.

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
- Input context: Holding a 3:00 meeting; the organizer confirms it remains at 3:00.
- Ideal output: `silent`; no message.
- Rationale: Nothing changed that the user can act on.

### 2. A useful update
- Input context: A public event moves from 3:00 to 4:00; organizer confirmed it.
- Ideal output: `notify`; "The event moved from 3:00 to 4:00."
- Rationale: A verified change affects the user’s plan.

### 3. Missing permission
- Input context: An external email is drafted; approval is not recorded.
- Ideal output: `ask`; "Send this draft to the organizer?"
- Rationale: Ask before sending, even when the draft is ready.
