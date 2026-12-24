# CLAUDE.md

We're building the app described in @SPEC.MD. Read that file for general architectural tasks or to double-check the exact database structure, tech stack or application architecture.

Keep your replies extremely concise and focus on conveying the key information. No unnecessary fluff, no long code snippets.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

This is a note-taking web app being built from [SPEC.MD](SPEC.MD), which is the source of truth for features, the DB schema, API contracts, routes and components. Right now the repo is only the Next.js scaffold (`app/page.tsx` renders "Hello World"). The layers the spec describes (`lib/db.ts`, `lib/notes.ts`, `app/api/notes/**`, `components/*`, auth) don't exist yet. Read the matching section of SPEC.MD before you implement a feature.

## Commands

Bun is the package manager and the runtime. The scripts use `bun run --bun`, so Next runs on Bun and not on Node.

```bash
bun install
bun run dev      # dev server
bun run build    # production build
bun run start    # serve production build
bun run lint     # eslint (flat config, next core-web-vitals + typescript)
```

There is no test framework yet. If tests are added, `bun test` is the natural fit, and `bun test path/to/file.test.ts` runs a single file.

## Environment

Copy `.env.example` to `.env`. It needs:
- `BETTER_AUTH_SECRET`: must be at least 32 chars, or better-auth throws.
- `DB_PATH`: SQLite file path (default `data/app.db`).

## Architecture (as specified)

- **Stack:** Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4, better-auth, zod, TipTap v3.
- **Database:** a single SQLite file accessed through `bun:sqlite` with **raw SQL** (no ORM). `lib/db.ts` exposes a singleton `getDb()` plus `query`/`get`/`run` helpers. `lib/notes.ts` is the note repository. Because `bun:sqlite` only works under the Bun runtime, any code that imports the DB must run server-side through the `--bun` scripts.
- **Auth tables:** better-auth owns the `user`, `session`, `account` and `verification` tables (camelCase columns). The app's `notes` table uses snake_case columns (`user_id`, `content_json`, `is_public`, `public_slug`, ...), and the `Note` TS type maps them to camelCase.
- **Authorization rule:** every note query in an authenticated context must filter by `user_id = ?` in the SQL itself. `/api/notes/**` handlers return 401 without a session, and they return 404 (not 403) for notes the user doesn't own.
- **Sharing:** turning sharing on generates a random `public_slug` (nanoid, 16+ chars). Turning it off sets `is_public = 0` and `public_slug = NULL`. `/p/[slug]` is a public, read-only page that can be resolved directly in a server component.
- **Note content** is TipTap JSON stored as `JSON.stringify(doc)` in `content_json`. Never store or render raw HTML. Render with TipTap (`editable: false`) and not with `dangerouslySetInnerHTML`.
- **Routes:** `/` landing, `/dashboard` note list, `/notes/[id]` editor, `/p/[slug]` public view, `(auth)/login` and `(auth)/register`.

## Where the spec doesn't match the installed versions

- **Tailwind v4:** configuration lives in CSS (`@import "tailwindcss"` and `@theme` in [app/globals.css](app/globals.css)) through `@tailwindcss/postcss`. There is no `tailwind.config.ts`, so ignore the spec's mention of one. `@tailwindcss/typography` is not installed. If you want prose styling, add it with `@plugin` in CSS.
- **TipTap v3:** `@tiptap/starter-kit` already includes Code, CodeBlock, headings, bullet lists and horizontal rule. Configure them through `StarterKit.configure({ heading: { levels: [1, 2, 3] } })` instead of importing them separately as the spec's example does. In Next.js SSR, `useEditor` needs `immediatelyRender: false`.
- **nanoid:** only present as a transitive dependency. Add it explicitly (`bun add nanoid`) before you use it.
- **Path alias:** `@/*` maps to the repo root.
