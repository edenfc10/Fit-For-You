# 4. Products come through one interface, demo first

> **Status: partly in force.** The demo catalogue stays, with 40 items. Live offers are out of scope. See [REQUERMENTS.MD](../../REQUERMENTS.MD).

**Context.** The site should lead to real stores. The free plan of SerpApi, the search service we
found, allows 250 searches a month. A direct store link costs a second search per product. Store
affiliate feeds need approval we do not have.

**Decision.** `ProductSource` has one method, `search`. The agent uses a demo catalogue of about 80
items kept in the repository and labelled as demo. Live offers are fetched only when a visitor
asks for them, one piece at a time, under a daily and a monthly cap.

**Why.** The public site stays predictable when the free quota is gone, and tests need no network.
A paid plan or a feed becomes a second implementation, not a redesign.

**Cost.** Demo prices are examples, and the page has to say so.
