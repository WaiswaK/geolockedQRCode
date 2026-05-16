# Frontend Guide

This guide explains how the React app is structured and how the organizer and attendee flows are rendered.

## Frontend Entry Points

Main files:

- `apps/web/src/main.tsx`
- `apps/web/src/app/App.tsx`
- `apps/web/src/hooks/usePathname.ts`

What they do:

- `main.tsx` mounts the React app
- `App.tsx` decides which page to render
- `usePathname.ts` provides simple client-side navigation without React Router

## Route Model

The frontend is a small SPA with two main route types:

- `/`
  - organizer dashboard
- `/check-in/:publicToken`
  - attendee check-in page

There is also a fallback not-found panel inside `App.tsx`.

## Organizer Experience

Main file:

- `apps/web/src/app/pages/OrganizerDashboardPage.tsx`

This page is responsible for:

- loading events from `GET /api/events`
- rendering the event creation form
- reading the organizer's current coordinates if requested
- posting event creation requests to `POST /api/events`
- showing issued QR cards and recent registrations

Important components used here:

- `EventCard.tsx`
- `QrPreview.tsx`
- `StatusPill.tsx`

## Attendee Experience

Main file:

- `apps/web/src/app/pages/CheckInPage.tsx`

This page is responsible for:

- fetching event context from `GET /api/access/:publicToken`
- asking the browser for location access
- validating location with `POST /api/access/:publicToken/validate`
- submitting attendee data to `POST /api/access/:publicToken/register`
- showing either a blocked message or a confirmation card

## Location Handling

Browser geolocation lives in:

- `apps/web/src/lib/geolocation.ts`

This keeps location capture separate from the page components.

Important behavior:

- high-accuracy mode is requested
- the frontend sends latitude, longitude, and accuracy
- the frontend never decides access on its own

## API Access

The request helper lives in:

- `apps/web/src/lib/api.ts`

It centralizes:

- the base API URL from `VITE_API_URL`
- JSON request defaults
- error shaping through `ApiError`

Locally, the frontend usually relies on the Vite proxy defined in:

- `apps/web/vite.config.ts`

On Vercel, the web project should set:

```env
VITE_API_URL=https://your-api-project.vercel.app
```

## Styling

Global styling lives in:

- `apps/web/src/styles/index.css`

The current design system is intentionally lightweight and uses:

- one global stylesheet
- semantic utility classes
- a glass-panel layout style
- mobile-first responsive adjustments

## Making Frontend Changes Safely

If you are adding a new screen or changing current flows:

1. Update shared types first if the API shape is changing.
2. Update the backend service and route.
3. Update the frontend page and helper functions.
4. Test both `/` and `/check-in/:publicToken`.
5. Run `npm run build`.

## Common Frontend Pitfalls

- Do not assume the QR token means access is allowed. The backend may still reject the request.
- Do not bypass `getBrowserLocation()` with hardcoded values unless you are intentionally testing.
- Remember that the app uses browser history directly, not React Router, so route logic is centralized in `App.tsx`.
