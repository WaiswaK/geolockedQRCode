# Architecture Guide

This guide explains how the system is put together at a high level.

## System Goal

The product solves one main problem:

- an event organizer should be able to issue a QR code that only allows registration when the attendee is inside the approved venue radius and within the event time window

That means the QR code is not the source of trust by itself. The backend is.

## High-Level Flow

1. An organizer creates an event in the web dashboard.
2. The backend stores the event, generates a public token, and builds a check-in URL.
3. The organizer shares or prints that QR code.
4. An attendee scans the QR code and opens `/check-in/:publicToken` in the frontend.
5. The browser asks for geolocation permission.
6. The frontend sends location data to the backend.
7. The backend checks:
   - does the QR token exist
   - is the event open right now
   - is the attendee inside the allowed radius
8. If the validation passes, the attendee can submit their details.
9. The backend stores the registration and logs the access attempt.

## Layer Map

### `apps/api`

This is the delivery layer for the backend.

It is responsible for:

- Express app bootstrapping
- route definitions
- JSON parsing, CORS, logging, and error handling
- Vercel backend entrypoint files

It should not contain the main business rules.

### `apps/web`

This is the delivery layer for the frontend.

It is responsible for:

- organizer dashboard UI
- attendee check-in UI
- browser geolocation capture
- simple client-side route switching
- API calls to the backend

### `packages/application`

This is the use-case layer.

It holds the important system actions:

- create an event
- list events
- validate attendee location
- register an attendee

These services coordinate Prisma, domain logic, and response shaping.

### `packages/domain`

This is where the pure geo-lock rules live.

At the moment it contains:

- haversine distance calculation
- event-window status checks
- the allow or block decision for a location sample

This code is intentionally small and deterministic.

### `packages/infrastructure`

This layer wires the app to its runtime dependencies.

It currently includes:

- environment loading and validation
- Prisma client creation

### `packages/shared`

This layer contains contracts used across the frontend and backend.

It currently includes:

- shared API request and response types
- common error utility types

## Trust Boundaries

The frontend helps with user experience, but it does not decide access.

Important trust rules:

- the browser captures location, but the backend decides whether it is acceptable
- the QR token identifies the event, but the backend still checks time and radius
- the frontend can show guidance, but the backend is the only place that can create a registration record

## Why Access Attempts Are Stored

The system stores both:

- successful registrations
- all validation attempts

That gives operators a simple audit trail for questions like:

- how many people tried to check in outside the venue
- whether a QR code is being used before the event opens
- whether repeated scans are happening without registration success

## Deployment Shape

The system is intended to be deployed as two separate apps:

- frontend on Vercel from `apps/web`
- backend on Vercel from `apps/api`

Both apps share the same repository and workspace packages, while Neon hosts the production PostgreSQL database.
