# Data Model Guide

This guide explains the persistent data model and how it supports the geo-lock behavior.

## Source of Truth

The database schema lives in:

- `database/schema.prisma`

The project uses PostgreSQL through Prisma.

## Main Models

### `Event`

Represents the organizer-defined event.

Important fields:

- `name`
- `description`
- `venueName`
- `latitude`
- `longitude`
- `radiusMeters`
- `startsAt`
- `endsAt`

Relationships:

- one event has one QR token record
- one event has many registrations
- one event has many access attempts

### `GeoQrCode`

Stores the public access token and URL for an event.

Important fields:

- `publicToken`
- `accessUrl`

Key rule:

- one event can only have one QR token record

### `Registration`

Stores successful attendee check-ins.

Important fields:

- attendee identity fields
- captured latitude and longitude
- optional GPS accuracy
- distance from venue center at the moment of approval
- `checkedInAt`

Key rule:

- the pair `(eventId, email)` is unique

That is what prevents duplicate registration by email for a single event.

### `AccessAttempt`

Stores every location validation attempt, even failed ones.

Important fields:

- coordinates used for the attempt
- calculated distance
- whether it was allowed
- rejection or success reason
- `attemptedAt`

This model is useful for audit trails and debugging venue-bound access behavior.

## Why There Are Two Activity Tables

At first glance, `Registration` and `AccessAttempt` may seem redundant, but they serve different purposes:

- `Registration` answers: who successfully checked in
- `AccessAttempt` answers: what happened when people tried

That split keeps organizer reporting simple while preserving an operational history.

## Geo-Lock Inputs

The geo-lock decision depends on these stored event fields:

- `latitude`
- `longitude`
- `radiusMeters`
- `startsAt`
- `endsAt`

And these runtime attendee inputs:

- current latitude
- current longitude
- optional GPS accuracy

## URL Generation and Data

The QR access URL is not derived on the frontend.

It is built on the backend from:

- `WEB_APP_URL`
- the generated `publicToken`

That means changing your production frontend domain affects newly created QR codes, but not old QR URLs already stored in the database.

## Migrations

Committed migrations live in:

- `database/migrations`

Important distinction:

- local experimentation can use `npm run db:migrate`
- production deploys should rely on committed migrations through `npm run db:deploy`

That is especially important for Neon and Vercel.
