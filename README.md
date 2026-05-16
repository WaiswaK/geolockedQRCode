# Geo Locked QR Monorepo

This repository contains:

- `apps/api`: Express + Prisma + PostgreSQL API
- `apps/web`: React + Vite frontend
- `packages/application`: use-case and service layer
- `packages/domain`: geo-fence logic and domain helpers
- `packages/infrastructure`: environment loading and Prisma setup
- `packages/shared`: shared API types and reusable utilities
- `database`: Prisma schema, migrations, and seed scripts

If you want a guided system walkthrough, start with `guides/README.md`.

## Repo Structure

```text
geolockedQRCode/
|-- apps/
|   |-- api/
|   |   |-- api/
|   |   |-- scripts/
|   |   `-- src/
|   |       |-- middleware/
|   |       |-- modules/
|   |       |-- routes/
|   |       |-- server/
|   |       `-- utils/
|   `-- web/
|       `-- src/
|           |-- app/
|           |-- hooks/
|           |-- lib/
|           `-- styles/
|-- packages/
|   |-- application/
|   |-- domain/
|   |-- infrastructure/
|   `-- shared/
|-- database/
|   |-- migrations/
|   |-- seed.ts
|   `-- schema.prisma
`-- guides/
```

The delivery layers under `apps/` stay focused on HTTP, routing, deployment entrypoints, and UI, while business logic and shared types live under `packages/`.

## What This System Does

Geo Locked QR is an event registration system that only allows attendee check-in when the scanned QR code is used inside a configured location fence.

The main capabilities are:

- organizer creation of an event with venue coordinates, access radius, and active time window
- automatic generation of a QR-backed public check-in URL
- attendee location verification before registration is accepted
- server-side geo-lock enforcement using haversine distance checks
- registration history and access-attempt auditing for each event

## Local Setup

### 1. Prerequisites

Make sure you have these installed locally:

- Node.js 20+ and npm
- Docker Desktop or Docker Engine with Compose

### 2. Install dependencies

From the project root:

```bash
npm install
```

### 3. Create your environment file

Copy the example file:

```bash
cp .env.example .env
```

Default local values:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:55432/geolocked_qr?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:55432/geolocked_qr?schema=public
API_PORT=4010
CORS_ORIGIN=http://localhost:5173
WEB_APP_URL=http://localhost:5173
```

Notes:

- `DATABASE_URL` is the runtime connection string used by Prisma Client.
- `DIRECT_URL` is the direct connection string used by Prisma migrations.
- `CORS_ORIGIN` supports a comma-separated list if you want to allow more than one frontend origin.
- `WEB_APP_URL` is used when generating attendee-facing QR check-in links.
- The frontend can rely on Vite's local `/api` proxy, so `apps/web/.env` is optional for local development.

### 4. Start PostgreSQL

Run the local database with Docker:

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:55432` with:

- database: `geolocked_qr`
- username: `postgres`
- password: `postgres`

### 5. Run database migrations

Generate the Prisma client and apply migrations:

```bash
npm run db:generate
npm run db:migrate
```

### 6. Seed demo data

Load the local demo event:

```bash
npm run db:seed
```

This creates a sample geo-locked event that you can use to verify organizer and attendee flows quickly.

### 7. Start the app locally

Run both the API and web app from the project root:

```bash
npm run dev
```

This starts:

- API: `http://localhost:4010`
- Web: `http://localhost:5173`

### 8. Verify everything is working

Open these URLs in your browser:

- Frontend: `http://localhost:5173`
- API health check: `http://localhost:4010/api/health`

The health endpoint should return:

```json
{
  "status": "ok"
}
```

## Useful Commands

```bash
npm run dev
npm run dev:api
npm run dev:web
npm run build
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
```

## Hosted Database Setup

### Neon

For Vercel deployment with Neon, use:

- `DATABASE_URL`: Neon pooled connection string for runtime traffic
- `DIRECT_URL`: Neon direct connection string for Prisma migrations

Example shape:

```env
DATABASE_URL=postgresql://user:password@ep-example-pooler.region.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://user:password@ep-example.region.aws.neon.tech/neondb?sslmode=require
```

Important:

- `DATABASE_URL` should use the Neon pooler hostname.
- `DIRECT_URL` should use the direct Neon hostname.
- `WEB_APP_URL` must point to your deployed frontend URL so newly created QR links open the correct site.

## Vercel Deployment

This repo is set up to deploy the frontend and backend as separate Vercel projects from the same monorepo.

### Frontend project

- Root Directory: `apps/web`
- Config file: `apps/web/vercel.json`
- Framework: Vite
- Required environment variables:
  - `VITE_API_URL=https://your-api-project.vercel.app`

### Backend project

- Root Directory: `apps/api`
- Config file: `apps/api/vercel.json`
- Express entrypoint for Vercel: `apps/api/api/index.ts`
- Build script: `apps/api/scripts/vercel-build.mjs`
- Required environment variables:
  - `DATABASE_URL`
  - `DIRECT_URL`
  - `API_PORT` optional on Vercel, but harmless if set
  - `CORS_ORIGIN=https://your-frontend-project.vercel.app`
  - `WEB_APP_URL=https://your-frontend-project.vercel.app`

### Recommended Vercel setup flow

1. Create one Vercel project for `apps/web`.
2. Create a second Vercel project for `apps/api`.
3. In each project, confirm the Root Directory matches the app folder.
4. Confirm the projects can access workspace files outside the app root.
5. Add the environment variables for each project.
6. Deploy the backend first, then deploy the frontend with `VITE_API_URL` pointing at the backend URL.

### Production migration behavior

The API project runs:

```bash
npm run vercel-build
```

That script:

1. generates Prisma Client
2. applies committed migrations with `prisma migrate deploy`
3. type-checks the API

Because of that, production deploys should use committed migrations, not `db push`.

## Notes

- Browser geolocation works on `localhost`, so local development does not require HTTPS.
- On Vercel, browser geolocation works over HTTPS, which fits the attendee check-in flow.
- Existing QR codes store the `WEB_APP_URL` that was active when they were created.
- The backend records both successful registrations and rejected access attempts for auditability.
