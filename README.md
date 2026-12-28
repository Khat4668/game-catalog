# Game Catalog

[![CI](https://github.com/Khat4668/game-catalog/actions/workflows/ci.yml/badge.svg)](https://github.com/Khat4668/game-catalog/actions/workflows/ci.yml)

A video game catalog built on Next.js and the IGDB API: browse games, open a game page, and (later) curated collections managed through an admin panel.

**Status: in progress.** The catalog and game pages work with real IGDB data. Caching and static generation are next, and the pages are not styled yet.

**[Live](https://game-catalog-khat.vercel.app/)**

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4, shadcn/ui (Radix)
- IGDB API via Twitch OAuth (client credentials), server-only
- Zod for IGDB responses and service input, types inferred from schemas
- Vitest, GitHub Actions (typecheck, lint, tests)
- Vercel, pnpm, Node 24 LTS
- Planned: PostgreSQL + Drizzle ORM with migrations, Docker Compose for local dev, React Hook Form

## Architecture

- `src/app` is a thin layer: pages, route handlers and server actions. They take input, call a service and return the result.
- `src/server/igdb` holds the token, requests and response schemas. It is marked `server-only`, so the Twitch credentials never reach the browser.
- `src/server/services` holds business logic, input validation and access checks.
- Pages read data through services directly, not by fetching their own route handlers.

Why Next.js instead of a Vite SPA, and other decisions, are logged in [decisions.md](decisions.md).

## Roadmap

- [x] Layer 0: project setup, deploy on Vercel, decisions log
- [x] Layer 1: IGDB client with token caching, request deduplication and retry on 401; Zod schemas; catalog and game pages with real data; token tests and CI
- [ ] Layer 2: caching and static generation within IGDB rate limits, revalidation
- [ ] Layer 3: own data: PostgreSQL + Drizzle, migrations, admin panel for collections, server actions
- [ ] Layer 4: filters, search, sorting and pagination in the URL
- [ ] Layer 5: metadata, sitemap, JSON-LD, accessibility and Lighthouse pass

## Getting started

```bash
pnpm install
cp .env.example .env.local   # Twitch client id and secret
pnpm dev
```

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`.

## Data source

Game data and images are provided by [IGDB](https://www.igdb.com/).