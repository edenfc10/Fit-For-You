# 2. The agent is a bounded loop

> **Status: in force, with other limits.** The agent is planned, not built, and gets 4 model calls, 6 searches and 60 seconds. See [REQUERMENTS.MD](../../REQUERMENTS.MD).

**Context.** Picking an outfit from a catalogue takes a few dependent steps: search, compare,
sometimes search again. One prompt cannot do that. An open-ended agent can spend a free quota on
one visitor.

**Decision.** The model gets two tools, `search_products` and `submit_look`, and at most 4 model
calls, 8 searches and 45 seconds. Code checks the submitted look and returns the violations once.
After that a rule-based planner writes the report.

**Why.** Limits make the worst case known in advance: cost, waiting time and outcome. Finishing
through a tool avoids combining structured output with tools, which Google marks as a preview.

**Cost.** Hard requests may be cut short. Each run is recorded, so we can see how often.

**Open.** The loop has to beat a single call in the evaluation (decision 5). If it does not, the
simpler version ships.
