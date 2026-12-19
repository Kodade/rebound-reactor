# Rebound Reactor · orchestrator handoff

Open this repository as its own project in T3 Code. Select Astra 6.3 in a fresh thread and paste the prompt below.

```text
Orchestrate Rebound Reactor in Kodade/rebound-reactor. Work only in this checkout.
Read AGENTS.md, README.md, DESIGN.md, docs/PLAN.md and the current GitHub issues.
Use the approved artwork and control symbols listed in DESIGN.md. Keep the ball and shield legible during play.
Verify the branch and run scripts/accept.sh before editing. Install dependencies with npm ci first.
Start with the first unfinished milestone. At handoff it is M1, First chamber.

Launch, rotate, bank a ball into three targets, lose a life on a miss and restart after win or loss. Test keyboard and touch.

Cover a hit spanning 0°/360°, an uncovered miss, a high-speed return and a retry with no leftover input or combo.

Own integration and final verification. Keep independent worker changes in separate worktrees if delegating. Extend automated checks and play the result. Document controls, repeatable test steps, evidence and any unverified behavior. Review the full diff and include the test plan in the milestone PR. Follow the owner's merge workflow. Leave releases and deployments for explicit approval.
```

[Open issues](https://github.com/Kodade/rebound-reactor/issues) · [Build plan](PLAN.md) · [Acceptance script](../scripts/accept.sh)
