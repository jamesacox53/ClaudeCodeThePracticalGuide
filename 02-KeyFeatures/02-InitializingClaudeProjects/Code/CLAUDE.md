# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

This is a note-taking web app being built from [SPEC.MD](SPEC.MD), which is the source of truth for features, the DB schema, API contracts, routes and components. At present only the `create-next-app` scaffold exists (`app/layout.tsx`, `app/page.tsx`). Read SPEC.MD before implementing anything.

## Commands

Bun is the package manager and the runtime (`bun.lock`).

- `bun install`: install dependencies
- `bun --bun run dev`: dev server. The `--bun` flag matters: without it, `next` runs under Node, and `bun:sqlite` fails to import.
- `bun --bun run build` / `bun --bun run start`: production build and serve
- `bun run lint`: ESLint (flat config, `eslint-config-next` core-web-vitals + typescript)
- `bunx tsc --noEmit`: type-check

No test framework is set up yet. If you add tests, use `bun test` (the `@types/bun` package is already installed). Run a single file with `bun test path/to/file.test.ts`, or a single test with `bun test -t "name"`.

## Environment

Copy `.env.example` to `.env`. It needs `BETTER_AUTH_SECRET` (32+ chars) and `DB_PATH` (default `data/app.db`).

## Architecture (per SPEC.MD)

- **Next.js 16 App Router + React 19.** Server components fetch data, and client components handle the TipTap editor and interactive UI. JSON APIs are Route Handlers under `app/api/**/route.ts`.
- **Data access:** raw SQL through `bun:sqlite`, with no ORM. `lib/db.ts` holds a singleton connection plus `query`/`get`/`run` helpers. `lib/notes.ts` is the notes repository. **Every repository query on notes must filter by `user_id`.** The only exception is `getNoteByPublicSlug`, which must also check `is_public = 1`.
- **Auth:** better-auth on the same SQLite DB, using its own `user`/`session`/`account`/`verification` tables (camelCase columns). The app's `notes` table uses snake_case columns. The `Note` TS type maps them to camelCase. API handlers return 401 when there is no session. `/dashboard` and `/notes/[id]` check auth on the server.
- **Notes content:** a TipTap JSON document stored as `JSON.stringify` in `notes.content_json`. Render it only through TipTap (`editable: false` for public views). Never use `dangerouslySetInnerHTML`.
- **Sharing:** turning sharing on generates a random `public_slug` of 16+ chars. Turning it off sets `is_public = 0` and `public_slug = NULL`. The public page lives at `/p/[slug]`.
- **Validation:** `zod` (v4) is installed for request bodies.

## Gotchas when following SPEC.MD

SPEC.MD was written against older library versions than the ones installed:

- **Tailwind v4:** there is no `tailwind.config.ts`. Theme/config lives in CSS (`app/globals.css`, `@import "tailwindcss"` + `@theme`) and loads through `@tailwindcss/postcss`. `@tailwindcss/typography` is not installed.
- **TipTap v3:** `StarterKit` already includes `Code`, `CodeBlock`, headings, lists and horizontal rule, so the separate `@tiptap/extension-code*` imports in the spec example are unnecessary and not installed. With SSR, `useEditor` needs `immediatelyRender: false`.
- **Next.js 16:** `middleware.ts` has been renamed to `proxy.ts`. Route `params` are async (`await params`).
- **`nanoid` is not installed.** The spec references it for slugs. Either add it or use `crypto.randomUUID()`/`crypto.getRandomValues`.
- Path alias: `@/*` maps to the repo root.
