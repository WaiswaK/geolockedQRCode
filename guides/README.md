# Geo Locked QR Developer Guides

This folder is the fast path for understanding the system.

If you are new to the repo, read the guides in this order:

1. `guides/architecture/README.md`
2. `guides/backend/README.md`
3. `guides/frontend/README.md`
4. `guides/data-model/README.md`
5. `guides/operations/README.md`

## What This System Is

Geo Locked QR is a monorepo for an event registration platform where a QR code only works when the attendee is physically inside the allowed event location.

It includes:

- a React + Vite frontend in `apps/web`
- an Express API in `apps/api`
- Prisma + PostgreSQL data storage in `database`
- shared application logic in `packages/application`
- environment and Prisma setup in `packages/infrastructure`
- shared API types in `packages/shared`

The main product capabilities are:

- organizer creation of geo-locked event QR codes
- attendee location validation before registration
- time-window enforcement so early or expired QR scans are blocked
- duplicate-registration prevention by event and email
- audit visibility into successful registrations and rejected access attempts

## Reading Strategy

### If you need the big picture

Start with `guides/architecture/README.md`.

### If you need to change API behavior

Read `guides/backend/README.md` and `guides/data-model/README.md`.

### If you need to change the UI

Read `guides/frontend/README.md`.

### If you need to work on env vars, Docker, Neon, Vercel, or production deployment

Read `guides/operations/README.md`.

## Repo Map

```text
apps/
  api/         HTTP delivery layer, Vercel entrypoint, middleware, server boot
  web/         React single-page app
packages/
  application/ Use-case logic and Prisma-backed services
  domain/      Geo-fence calculations and event-window decisions
  infrastructure/ Environment loading and Prisma client setup
  shared/      Shared API contracts and utilities
database/
  schema.prisma
  migrations/
  seed.ts
guides/
  This documentation set
```

## First-Day Checklist

- Read the root `README.md` for setup and deployment basics.
- Start Docker Postgres with `docker compose up -d`.
- Apply database migrations with `npm run db:migrate`.
- Seed the demo event with `npm run db:seed`.
- Run both apps with `npm run dev`.
- Create an organizer event from the dashboard.
- Open the generated attendee check-in link and test the geo-validation flow.

## Useful Mental Model

The codebase is intentionally layered:

- `apps/*` handles HTTP routing, deployment entrypoints, browser state, and rendering.
- `packages/application` contains the "what should happen" business logic.
- `packages/domain` contains the pure geo-lock rules.
- `packages/infrastructure` contains environment and database wiring.
- `database/schema.prisma` is the source of truth for persistent data shape.

That split is the main thing to keep in mind while reading or extending the system.
