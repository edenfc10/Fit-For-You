# 1. Guests are anonymous Supabase accounts

> **Status: not in force.** Guest access is out of scope and accounts stay. See [REQUERMENTS.MD](../../REQUERMENTS.MD).

**Context.** Visitors should get a report without signing up. Daily limits, row level security
and saved history all depend on a user id.

**Decision.** Submitting the first brief creates a Supabase anonymous user, from the browser,
after the visitor confirms they are 18 and that the text goes to the AI provider. Sign-up and
login stay in the code behind `ACCOUNTS_ENABLED`.

**Why.** One access model covers guests and members: the same policies, counters and tests. The
sign-in must come from the browser because Supabase limits it to 30 an hour per IP address, and
from the server every visitor would share one address.

**Cost.** Clearing cookies gives a guest a new daily allowance, so the site-wide limit is the
real ceiling. Abandoned guests fill the table and are deleted after 30 days. The public site
needs a bot check (Turnstile).
