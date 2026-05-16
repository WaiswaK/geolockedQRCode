# Operations Guide

This guide covers local workflows, environment variables, Neon, and Vercel deployment.

## Local Development Workflow

Standard flow:

1. `docker compose up -d`
2. `npm install`
3. `cp .env.example .env`
4. `npm run db:generate`
5. `npm run db:migrate`
6. `npm run db:seed`
7. `npm run dev`

## Important Environment Variables

### Backend

- `DATABASE_URL`
  - runtime database connection
- `DIRECT_URL`
  - direct connection used for Prisma migrations
- `API_PORT`
  - local API port
- `CORS_ORIGIN`
  - allowed frontend origin list
- `WEB_APP_URL`
  - base URL used to generate attendee QR links

### Frontend

- `VITE_API_URL`
  - public API base URL for deployed frontend builds

## Local Database Notes

The local Docker database is exposed on:

- `localhost:55432`

It intentionally avoids the default `5432` because many developer machines already have another PostgreSQL service using that port.

## Prisma Command Guidance

### Use in local development

- `npm run db:migrate`
- `npm run db:seed`

### Use in production pipelines

- `npm run db:deploy`

Do not use `db:push` as the production deployment mechanism.

## Neon Setup

For Neon production or preview environments, set:

```env
DATABASE_URL=postgresql://user:password@ep-example-pooler.region.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://user:password@ep-example.region.aws.neon.tech/neondb?sslmode=require
```

Use the pooled URL for runtime traffic and the direct URL for migrations.

## Vercel Deployment Model

Deploy the monorepo as two Vercel projects:

- frontend project rooted at `apps/web`
- backend project rooted at `apps/api`

This follows Vercel's monorepo pattern where each app directory is deployed as its own project.

## Backend Vercel Settings

Recommended settings:

- Root Directory: `apps/api`
- Build Command: taken from `apps/api/vercel.json`
- Environment Variables:
  - `DATABASE_URL`
  - `DIRECT_URL`
  - `CORS_ORIGIN`
  - `WEB_APP_URL`

The backend build runs `npm run vercel-build`, which:

1. generates Prisma Client
2. applies migrations with `prisma migrate deploy`
3. type-checks the API

## Frontend Vercel Settings

Recommended settings:

- Root Directory: `apps/web`
- Framework Preset: Vite
- Environment Variables:
  - `VITE_API_URL=https://your-api-project.vercel.app`

The SPA rewrite in `apps/web/vercel.json` makes deep links such as `/check-in/:publicToken` work on Vercel.

## Monorepo Note

Both the frontend and backend import source from `packages/*`.

Because of that, verify that the Vercel project can access files outside its app root. In modern Vercel monorepo setups this is commonly enabled automatically, but it is still worth confirming in project settings.

## Production Checklist

Before going live:

- confirm Neon pooled and direct URLs are both set
- confirm `WEB_APP_URL` points to the production frontend
- confirm `CORS_ORIGIN` matches the deployed frontend origin
- deploy the backend first
- deploy the frontend second with the backend URL in `VITE_API_URL`
- create a test event in production
- open the generated QR link from a real browser and test location permission flow

## Preview Deployment Notes

If you use Vercel preview environments:

- set preview backend env vars as well as production env vars
- point preview `VITE_API_URL` to the preview backend URL
- set preview `CORS_ORIGIN` to the preview frontend URL

Because QR links are generated from `WEB_APP_URL`, preview-created events will keep whatever frontend base URL was active when they were created.
