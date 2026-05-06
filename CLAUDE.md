# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

TanStack Start (file-based routing on Vite + React 19) + tRPC v11 (superjson) + Drizzle ORM on SQLite (better-sqlite3) + LiveKit (rooms, tokens, egress to Azure Blob) + Resend (email) + Tailwind v4 + shadcn (radix-nova style). Package manager is **Bun**.

## Commands

```bash
bun install
bun --bun run dev          # vite dev on port 3010
bun --bun run build
bun --bun run test         # vitest run
bun --bun run preview

bun run db:generate        # drizzle-kit generate (schema → ./drizzle migration)
bun run db:migrate         # tsx ./src/server/db/migrate.ts (apply migrations)
bun run db:seed            # tsx ./src/server/db/seed.ts (creates demo creator/student/admin users, password "demo1234")
bun run db:studio
```

Run a single vitest file: `bun --bun run test -- path/to/file.test.ts`. Run by name: `bun --bun run test -- -t "test name"`.

There is **no separate lint/typecheck script** — type errors surface via `vite build` and the editor. Strict TS is on (`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`).

## Path aliases

`#/*` and `@/*` both map to `./src/*` (see `tsconfig.json` + `package.json#imports`). Prefer `#/...` for new code (it's the form actually used throughout the codebase).

## Architecture

### Request flow

`src/server.ts` is the single fetch entrypoint. `/api/trpc/*` is routed to `appRouter` via `@trpc/server/adapters/fetch`; everything else falls through to TanStack Start's `createStartHandler`. The tRPC client (`src/components/providers/Providers.tsx`) hits the same path with superjson over `httpBatchLink`.

### Auth

Local sessions, no third-party provider. `src/server/auth/session.ts` issues an opaque session id stored in the `auth_sessions` table and a httpOnly cookie (`SESSION_COOKIE_NAME`, default `lumora`). Two read paths exist intentionally:

- **`readCurrentAuth()`** — uses `getCookie` from `@tanstack/react-start/server`; works inside server functions and route loaders.
- **`readAuthFromRequest(req)`** — parses the cookie header manually; used by the tRPC fetch adapter (`src/server/trpc/context.ts`) because the `getCookie` helper isn't bound there.

Login/register/logout/getCurrentUser are TanStack server functions in `src/server/auth/actions.ts`. Registration auto-activates any `course_enrollments` rows whose `invited_email` matches the new account (case-insensitive) — this is how invite-before-signup flows resolve.

### tRPC procedures and authorization

Authorization is composed via reusable procedures in `src/server/trpc/procedures.ts`. **Use these instead of inlining permission checks in handlers:**

- `protectedProcedure` — requires a session.
- `courseOwnerProcedure` — requires `{ courseId }` input; injects `ctx.course` and `ctx.ownership` (admin or co_host).
- `courseAdminProcedure` — extends owner; rejects co_hosts.
- `sessionOwnerProcedure` — `{ sessionId }` → resolves session, requires the caller to own the parent course.
- `sessionParticipantProcedure` — `{ sessionId }` → allows owner / presenter / active student; injects `ctx.participantRole`.
- `sessionLecturerProcedure` — extends participant; rejects students. Used for recording controls.

The four routers (`auth`, `course`, `session`, `enrollment`) are merged in `src/server/trpc/router.ts` into `appRouter`. The exported `AppRouter` type is consumed by `src/lib/trpc.ts` for the typed React Query client.

### Domain model (`src/server/db/schema.ts`)

- `users` — role is `creator | student | admin`. Only `creator`/`admin` can create courses (enforced in `course.create`).
- `courses` + `course_ownerships` (composite PK `(courseId, userId)`, role `admin | co_host`) — the ownership table is the source of truth for "who can manage this course". `courses.createdBy` is a historical field, not a permission.
- `course_enrollments` — uniquely keyed on `(courseId, invitedEmail)`. Rows can exist with `userId = null` (status `pending`) when the invited email has no account yet. Resolves to `active` either at `inviteStudents` time (account exists) or at registration time (see auth actions).
- `sessions` — owns a `livekitRoomName` (unique). Status is `scheduled | live | ended`. A CHECK constraint enforces `scheduledEnd >= scheduledStart`.
- `session_recordings` — one row per egress. Unique on `(sessionId, idx)` and on `livekitEgressId`. Status flows `recording → processing → ready | failed`; `fileUrl` is populated on `ready`.
- `session_presenters` — composite PK; users granted publish rights for a single session without being course owners.

### LiveKit

`src/server/livekit/client.ts` lazily constructs `RoomServiceClient` / `EgressClient`, converting the `LIVEKIT_URL` (wss://) to https for the SDK. `isLivekitConfigured()` / `isAzureEgressConfigured()` gate features when env is incomplete.

`session.start` only creates the LiveKit room (idempotent — swallows "already exists") and flips status to `live`. Recording is **lecturer-controlled**: owners and presenters call `session.startRecording` / `stopRecording` to produce one or more `session_recordings` rows per session, each with its own egress. Files are written to `lumora/<title-slug>-<id6>/recording_<idx>.mp4` (see `recordingNaming.ts`). On stop (or on `session.end`, which auto-stops any active recording), the row flips to `processing` and a background poll waits up to 3 min for egress completion, writing `fileUrl` on success or `errorMessage` on failure. Clients poll via `session.listRecordings`; students don't see error messages.

`buildAccessToken` (`src/server/livekit/tokens.ts`) grants `canPublish` to owner/presenter and read-only to student.

### Frontend

- `src/routes/__root.tsx` mounts `Providers` (QueryClient + tRPC) and a `Toaster`. Public landing lives at `/` (`Variant1` + a switcher; variants 1–6 are alternative landings on `/1` through `/6`).
- `src/routes/_authed.tsx` is the auth gate: `beforeLoad` calls `getCurrentUserFn` and `redirect`s to `/login?redirect_url=…` if absent. The user is exposed via route context to children.
- shadcn is configured (`components.json`) with style `radix-nova`, base color neutral, lucide icons, components under `#/components/ui`.
- The tRPC React Query client uses `staleTime: 60_000` and `refetchOnWindowFocus: false` by default.

## Environment

Copy `.env.example` to `.env`. Required for full functionality: `AUTH_SECRET`, `DATABASE_URL` (defaults to `file:./local.db`), `LIVEKIT_URL`/`API_KEY`/`API_SECRET`, Azure egress trio, `RESEND_API_KEY` + `RESEND_FROM_EMAIL`, `APP_URL`. The app degrades gracefully without LiveKit/Resend env (see the `isXConfigured()` checks) — invite emails just log a warning, sessions go live without recording.

## Conventions worth knowing

- **Drizzle is used synchronously** throughout — `.all()`, `.run()`, no `await` on queries (better-sqlite3 is sync). Don't introduce `await` on these calls.
- Server functions live in `src/server/**`; client code reaches them only via tRPC or `createServerFn`. Don't import from `#/server/db` in client components.
- Email comparisons are lowercased everywhere (`.transform((s) => s.toLowerCase())` in zod, `lower(...)` in SQL for the enrollment activation query). Preserve this when adding email-keyed lookups.
- Migrations: run `db:generate` after schema edits, then `db:migrate`. Generated SQL lives in `./drizzle/`.
