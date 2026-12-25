# Decisions

Short log of technical decisions: what was chosen, why, and what was rejected.

## 1. Next.js (App Router) instead of a Vite SPA

**Decision:** Next.js with the App Router.
**Why:** this is a content site. Game pages need to be indexed by search engines and load fast, so HTML is rendered on the server. The IGDB API also requires a server anyway: CORS is closed and the credentials must never reach the browser. Next.js gives routing, server rendering, caching and a server runtime out of the box.
**Rejected:** Vite SPA - the page is rendered in the browser, so search engines see an empty HTML shell, and a separate backend would be needed to call IGDB.

## 2. shadcn/ui on Radix

**Decision:** shadcn/ui with Radix primitives, Nova preset as a neutral starting point.
**Why:** accessible primitives (Dialog, Sheet, Select) without writing them from scratch. Radix has a familiar API (`asChild`) and the most examples. The preset only sets defaults - the theme will be adjusted to the final design.
**Rejected:** Base UI - the new shadcn default, but a new API to learn with no benefit for this project.

## 3. IGDB token cached in module memory

**Decision:** the Twitch app access token is kept in module-level variables (token + expiry time) in server memory. It is refreshed 5 minutes before expiry, and concurrent callers wait for the same in-flight request (request deduplication). On a 401 from IGDB the token is dropped and fetched again.
**Why:** the token lives about 2 months and getting a new one costs a single request. A cold start of a serverless function simply fetches a new token, which is cheap. Deduplication prevents several parallel requests from fetching several tokens at once.
**Rejected:** storing the token in Postgres or Redis/KV - an extra dependency and an extra round trip on every call just to save one request per cold start.

## 4. Slug validated with Zod in the service before calling IGDB

**Decision:** `getGameBySlug` checks the slug against `/^[a-z0-9-]+$/` with `safeParse` before building the query. An invalid slug returns `null` without any request, and the page shows 404. No case normalization or redirects: all links are generated from IGDB slugs, so a different case means a broken or hand-typed URL.
**Why:** the slug goes into an Apicalypse string, so quotes or `;` could change the query. The check also keeps garbage URLs from spending the 4 req/s IGDB limit. Bad user input is an expected situation (404), not a failure: `safeParse` is used for input, while `parse` is used for IGDB responses, where an unexpected shape is a real error handled by `error.tsx`.
**Rejected:** passing the slug straight to IGDB and relying on an empty result - safe only by accident and costs a request per bad URL; lowercasing with a redirect - extra logic with no real source of such URLs.

## 5. Server code in `src/server`, pages call services directly

**Decision:** `src/app` stays thin: pages, route handlers and server actions take input, call a service and return the result. Services validate the input. The logic lives in `src/server`: `igdb` (token, requests, response schemas), `services` (games, later collections) and later `db`. Every module there imports `server-only`. Pages call services as plain functions, not through `fetch` to the app's own route handlers. A service owns its query: a page calls `getGames()` and never builds an Apicalypse string, and pages never import `src/server/igdb` directly. Route handlers are added only where a real HTTP endpoint is needed (game search for the admin), and form mutations use server actions.
**Why:** Server Components already run on the server, so fetching your own API adds an extra HTTP hop and duplicates validation. Keeping the query in the service means the IGDB details (fields, filters, schemas) live in one place and the page depends only on the data shape. `server-only` turns an accidental import into a client component into a build error, so secrets cannot leak.
**Rejected:** a separate backend service (NestJS/Express) - a second deploy and network hop with no benefit at this size; route handlers for every read - endpoints without a real consumer; queries built in pages - IGDB details spread across the UI.