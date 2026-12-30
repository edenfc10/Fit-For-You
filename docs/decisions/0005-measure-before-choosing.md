# 5. Quality is measured against simpler versions

**Context.** An agent is slower and costs more calls than one prompt or a set of rules. "It looks
good" does not justify that.

**Decision.** 30 Hebrew cases run through three versions: rules, one model call, and the agent.
Code scores what can be checked: complete outfit, budget, what to avoid, weather, calls, tokens and
time. A person rates 20 reports without knowing which version wrote them.

**Why.** Most requirements here are checkable facts, so they need no opinion. We start without an AI
judge, because there are no human ratings yet to test it against.

**Cost.** 30 cases and one rater are enough to catch large differences, not small ones.
