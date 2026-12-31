# 3. The model picks product ids, and code fills in the facts

> **Status: in force, not built yet.** It applies to the single call as well as to the agent. See [REQUERMENTS.MD](../../REQUERMENTS.MD).

**Context.** Language models invent plausible products, prices and links.

**Decision.** `submit_look` accepts only ids that `search_products` returned in the same run. Name,
colour, price and link are read from the database afterwards. The model never sees a link.

**Why.** An invented product cannot reach the page. This is enforced by a check, not requested in
a prompt.

**Cost.** The model can still give a poor reason for a real product. The evaluation measures that.
