# Backend Guide

This guide explains how the API is organized and where to make backend changes safely.

## Backend Entry Points

Main files:

- `apps/api/src/server/app.ts`
- `apps/api/src/server/index.ts`
- `apps/api/src/routes/index.ts`
- `apps/api/api/index.ts`

What they do:

- `app.ts` creates the Express app, configures middleware, and mounts `/api`
- `index.ts` starts the local Node server
- `routes/index.ts` composes the module routers
- `api/index.ts` is the Vercel serverless entrypoint that re-exports the Express app

## Route Map

### Health

- `GET /api/health`

Used to confirm the API is alive.

### Events

- `GET /api/events`
- `POST /api/events`
- `GET /api/events/:eventId/registrations`

These power the organizer dashboard.

### Public Access

- `GET /api/access/:publicToken`
- `POST /api/access/:publicToken/validate`
- `POST /api/access/:publicToken/register`

These power the attendee check-in flow.

## Module Responsibilities

### `src/modules/events/events.routes.ts`

Handles organizer-side event creation and event list endpoints.

It delegates to:

- `packages/application/src/services/events.service.ts`

### `src/modules/access/access.routes.ts`

Handles public token lookup, geo-validation, and attendee registration.

It delegates to:

- `packages/application/src/services/access.service.ts`

### `src/modules/health/health.routes.ts`

Provides a simple readiness endpoint.

## Business Logic Files

### `packages/application/src/services/events.service.ts`

This service:

- validates event dates
- creates the public QR token
- builds the attendee URL using `WEB_APP_URL`
- fetches dashboard event summaries
- serializes recent registrations

If you need to change how organizer data is returned, start here.

### `packages/application/src/services/access.service.ts`

This service:

- resolves a QR token to an event
- evaluates location access
- writes every access attempt
- blocks duplicate registrations by event and email
- writes successful registrations

If you need to change attendee rules, start here.

### `packages/domain/src/geo.ts`

This is the pure rule engine for geo-lock decisions.

It contains:

- `calculateDistanceMeters`
- `getEventWindowStatus`
- `evaluateGeoLockedAccess`

If the location math or time-window logic changes, this is the safest place to do it.

## Validation and Error Handling

Validation is handled with Zod in:

- `packages/application/src/dto/events.schemas.ts`

Important validations include:

- event name and venue length
- latitude and longitude ranges
- radius bounds
- attendee email format
- optional phone and organization cleanup

Errors are normalized in:

- `apps/api/src/middleware/error-handler.ts`

Custom domain-aware HTTP errors use:

- `packages/shared/src/utils/http-error.ts`

## CORS and Origins

The backend accepts `CORS_ORIGIN` as a comma-separated list.

Example:

```env
CORS_ORIGIN=http://localhost:5173,https://geo-locked-qr-web.vercel.app
```

This matters because the frontend and backend are deployed separately on Vercel.

## Local vs Vercel Startup

### Local

- `npm run dev:api`
- `npm run start --workspace @geoqr/api`

Both use `src/server/index.ts`.

### Vercel

- `apps/api/vercel.json`
- `apps/api/api/index.ts`

Vercel uses the exported Express app as a function instead of calling `app.listen`.

## Making Backend Changes Safely

If you are adding a feature, a good sequence is:

1. Update the shared request and response types in `packages/shared`.
2. Update Zod schemas in `packages/application/src/dto`.
3. Add or change application service behavior.
4. Add or change route handlers in `apps/api`.
5. Update the frontend API calls and UI.
6. Run `npm run build`.

That order helps keep the API contract and implementation aligned.
