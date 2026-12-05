# Vanta Reference

A Vanta-inspired, fictional security and compliance operations workspace. Built
as a local reference app with Next.js 16.4.6 App Router, React 19.3, TypeScript,
Tailwind CSS 4.3, Mongoose 9.13, and Zod 4.6.

## What’s inside

- Framework readiness cards for SOC 2, ISO 27001, and GDPR demo controls
- Company trust-center preview at `/trust/[slug]`
- Editable control owners and statuses
- Evidence task queue with assignment, due dates, completion, and descriptive
  evidence metadata (no files)
- Auditor request review and text-only response notes
- Risk register with example scoring and mitigation workflow
- Vendor inventory with create, edit, and remove actions
- Mock integration health controls and a local audit timeline
- MongoDB persistence for controls, tasks, requests, vendors, risks,
  integrations, workspace settings, and audit events

## Local setup

Copy `.env.example` to `.env.local`, make sure local MongoDB is running, then:

```bash
npm install
npm run seed
npm run dev
```

The app binds to `127.0.0.1:4029` and defaults to
`mongodb://127.0.0.1:27017/vanta_ref`.

The seed command uses deterministic `$setOnInsert` upserts. It can be run
repeatedly and never drops or clears collections. The seed data lives in
`src/lib/seed-data.ts`.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run seed
npm run smoke
```

`npm run smoke` exercises the production UI with Playwright and Google Chrome.
Set `CHROME_BIN` if Chrome is installed at a different path. The browser test
cleans up only its specifically named synthetic records and restores any
seeded records it temporarily edits; it does not clear the database.

## Architecture

- `src/models/` — Mongoose models per workspace collection
- `src/lib/schemas.ts` — Zod request validation
- `src/lib/services.ts` — database-backed domain operations and audit logging
- `src/app/api/` — thin App Router API handlers
- `src/components/` — workspace shell, workflow views, dialogs, and task panel
- `scripts/seed.ts` — safe idempotent demo seed
- `scripts/browser-smoke.ts` — end-to-end browser workflow and persistence checks

## Important limitations

All people, vendors, controls, tasks, risks, and activity are fictional demo
records. Framework readiness is illustrative and is not certification,
compliance assurance, or legal advice. This app has no authentication and is
intended to run on loopback only. It does not connect to real services or send
auditor responses. Evidence references store only descriptive metadata—never
upload or store real evidence or sensitive information.
