# Architecture

> **History, not a plan.** Superseded by [REQUERMENTS.MD](../REQUERMENTS.MD), which wins wherever the two disagree. This page describes an earlier target: guest access, the full brief, the shopping list, live offers and the 3D studio are out of scope, and the agent limits have changed.

Fit For You is a Hebrew style advisor. A visitor describes where they are going, and an AI
agent searches a product catalogue, picks real rows from it and returns a report: a full
outfit, why it works, one tip, and offers for each piece from low price to high.

This page describes the target of the current work and says what exists today. The reasons
behind the main choices are in [decisions](decisions/).

## One request, end to end

```mermaid
flowchart TD
  form[Brief form] -->|POST /api/stylist| guard
  subgraph Next.js server
    guard[Session, Zod input, repeated request?] --> quota[Daily allowance]
    quota -->|allowed| agent[Agent loop]
    quota -->|used up| planner[Rule-based planner]
    agent -->|search_products| source[ProductSource]
    source --> agent
    agent -->|submit_look| check[Checks in code]
    check -->|one correction| agent
    check -->|passes| store[Store report and trace]
    agent -->|failure or deadline| planner
    planner --> store
  end
  source --> db[(Supabase Postgres)]
  store --> db
  store --> report[Report screen]
```

The agent is bounded: 4 model calls, 8 searches, 45 seconds. Whatever happens, the visitor
gets a complete report, and the page says when it was not the AI that wrote it.

## Who owns what

| Part | Owns | Never does |
| --- | --- | --- |
| Model | Which pieces, and why | Write a price, a link or a product id it was not shown |
| Server code | Identity, limits, checks, ranking, storage | Trust model output or browser input unchecked |
| Database | Who can read and write each row (RLS and grants) | Accept writes of reports, runs or counters from a browser |
| Browser | The form, the report, the guest session | Hold a secret key |

## Data

| Table | Content | The visitor may |
| --- | --- | --- |
| `profiles` | Fit, colours, what to avoid, optional height and age range | Read, edit |
| `conversations`, `messages` | The brief, each request and its report | Read, delete a conversation |
| `products` | The demo catalogue | Read |
| `saved_looks` | Copies of reports they kept | Read, delete |
| `ai_usage`, `ai_usage_site` | Daily counters | Nothing |

Planned: `agent_runs` (what the agent did, step by step), `product_events` and `list_items`
(taste and shopping list), `product_searches` and `provider_usage` (live offers and their cap).

A report stores a copy of its products, so an old report does not change when the catalogue does.

## When something fails

| Failure | What the visitor sees |
| --- | --- |
| No model, no allowance, or two invalid answers | A report built by rules, labelled as such |
| Live product search is off or used up | Demo products and store search links |
| The connection drops | A retry with the same request id, which returns the stored report |
| The database is down | The landing page and its sample report, which are static |

## Status

| Stage | State |
| --- | --- |
| Accounts, conversations, limits, access tests, CI | Done |
| Guest access and the full brief | In progress |
| Catalogue and rule-based report | Next |
| Agent, trace and evaluation | Planned |
| Taste, shopping list, live offers, 3D studio, public link | Planned |
