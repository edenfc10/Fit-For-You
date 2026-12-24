# Fit For You web app

A Hebrew, right-to-left stylist: people describe where they are going and get a complete, drawn look they can change piece by piece. Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Supabase.

Needs Node 24, npm, and Docker for the local database.

```bash
cd apps/web
npm ci
npm run db:start                 # local Supabase: database, auth, test inbox
cp .env.example .env.local       # then paste the publishable key, see below
npm run dev                      # http://localhost:3100
```

`npx supabase status -o env` prints the local values for `.env.local`. Sign-up emails never leave the machine: read them at http://127.0.0.1:56324. The database browser is at http://127.0.0.1:56323.

The ports (3100 and 5632x) are deliberately not the defaults, so this project can run beside others. The Supabase CLI uses the active Docker context; to use another one, set `DOCKER_HOST` first, for example `export DOCKER_HOST=unix://$HOME/.colima/fitforyou/docker.sock`.

## Checks

```bash
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
npm run db:test                  # who can read and write what, in pgTAP
```

## Where things are

| Path                  | What                                                                   |
| --------------------- | ---------------------------------------------------------------------- |
| `src/lib/look`        | The look contract (Zod), retailer links, sample looks                  |
| `src/components/look` | Garment drawings and the look screen                                   |
| `src/components/chat` | The conversation                                                       |
| `src/server`          | Server-only code: sign-up and login actions, access to the user's data |
| `src/proxy.ts`        | Session refresh and login redirects                                    |
| `supabase`            | Local config, migrations, email template, access tests                 |

## Status

Sign-up, email confirmation, login and sign-out work. The stylist still answers with sample looks (`src/lib/look/demo.ts`), and saving a look lasts only until the page reloads. The tables for conversations, saved looks and AI limits exist but nothing writes to them yet.

Before a public launch: an SMTP provider (Supabase's built-in sender only reaches project members), and the Gemini free-tier limits in `../../docs/style-v2-implementation-plan.md`.
