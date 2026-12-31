# Fit For You web app

A Hebrew, right-to-left stylist: people describe where they are going and get a complete, drawn look they can change piece by piece. Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Supabase.

Needs Node 24, npm, and Docker for the local database.

```bash
cd apps/web
npm ci
npm run db:start                 # local Supabase: database, auth, test inbox
cp .env.example .env.local       # then paste the two keys, see below
npm run dev                      # http://localhost:3100
```

`npx supabase status -o env` prints the local values for `.env.local`. Sign-up emails never leave the machine: read them at http://127.0.0.1:56324. The database browser is at http://127.0.0.1:56323.

The ports (3100 and 5632x) are deliberately not the defaults, so this project can run beside others. The Supabase CLI uses the active Docker context; to use another one, set `DOCKER_HOST` first, for example `export DOCKER_HOST=unix://$HOME/.colima/fitforyou/docker.sock`.

## The stylist

`POST /api/stylist` takes a message, asks the provider for a reply, checks it against the look contract and stores both. An invalid reply gets one more attempt; after that, or when the provider fails or an allowance runs out, the answer comes from a fixed wardrobe and the page says so.

| `.env.local`                                     | Who answers                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------- |
| nothing                                          | In development, a fake provider: keywords and the fixed wardrobe        |
| `GEMINI_API_KEY`                                 | Gemini, asked not to store the conversation (`store: false`)            |
| `STYLIST_PROVIDER=fake`                          | The fake provider even with a key, for tests                            |
| `AI_DAILY_LIMIT_PER_USER`, `AI_DAILY_LIMIT_SITE` | Daily allowances, 20 and 200 by default. One message may cost two calls |

A production server with no key says the stylist is unavailable; it never passes sample answers off as real ones.

## Checks

```bash
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
npm run db:test                  # who can read and write what, in pgTAP
npm run test:e2e                 # the built site in Chrome, with the fake stylist
```

## Where things are

| Path                      | What                                                                   |
| ------------------------- | ---------------------------------------------------------------------- |
| `src/lib/look`            | The look contract (Zod), retailer links, sample looks                  |
| `src/lib/stylist`         | What the browser and the stylist API exchange                          |
| `src/components/look`     | Garment drawings and the look screen                                   |
| `src/components/chat`     | The conversation                                                       |
| `src/server`              | Server-only code: sign-up and login actions, access to the user's data |
| `src/components/settings` | Preferences and account deletion                                       |
| `src/server/stylist`      | Prompt, providers, validation and the fixed wardrobe                   |
| `src/proxy.ts`            | Session refresh and login redirects                                    |
| `e2e`                     | Browser tests (Playwright)                                             |
| `supabase`                | Local config, migrations, email template, access tests                 |

## Status

This section says what the code does today. What is required and planned is in [REQUERMENTS.MD](../../REQUERMENTS.MD), and work is tracked in [GitHub Issues](https://github.com/edenfc10/Fit-For-You/issues).

Accounts (sign-up, email confirmation, login, password reset, deletion), the stylist, stored conversations, saved looks and preferences work. The Gemini provider is tested against a local stand-in, not yet against the real service.

CI runs all of these on `development/style-v2`, the last two against a fresh local Supabase.

A hosted Supabase project needs the auth settings and both email templates from `supabase/config.jsonc`, including `sms.enable_confirmations` (hides whether an address is registered) and `secure_password_change`.

Before a public launch: an SMTP provider (Supabase's built-in sender only reaches project members), and the Gemini free-tier limits in [REQUERMENTS.MD](../../REQUERMENTS.MD#quality).
