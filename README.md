This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

### Homepage caching

`/` uses Next.js Incremental Static Regeneration (ISR), with a 300-second
revalidation interval. Vercel serves cached HTML and React payloads without
running the page or querying the database for each visitor. Leave cache headers
to Next.js/Vercel; do not add a site-wide public cache rule, which could expose
admin or application data or interfere with HTML/React response variants.

- Each deployment prerenders its own homepage. Code, public environment values,
  and bundled content changes require a new deployment; old deployment caches
  do not carry over. Rollbacks restore that deployment's content.
- Project saves, publishing, featuring, ordering, unpublishing and archiving,
  and vacancy saves/status changes already call `revalidatePath("/")` after the
  database transaction. Project actions also expire the `public-projects` data
  cache; vacancy actions expire `public-vacancies`. Keep both invalidations when
  adding new mutation paths.
- After five minutes, a visit triggers background regeneration. Visitors can see
  the previous snapshot while it runs. This also picks up direct database edits
  and vacancy deadline expiry without requiring an admin save. This is eventual
  freshness, not an exact five-minute deadline guarantee. Career browsing uses
  cached published rows but recalculates deadline expiry at request time.
  Application entry and submission check the database live.
- Database/query failures during regeneration throw so the platform retains the
  last successful snapshot and retries. A missing vacancy migration also fails
  regeneration instead of replacing valid content with an empty list. Dynamic
  careers pages retain their existing availability fallback.
- If `DATABASE_URL_POOLED` is absent, the existing bundled work and vacancy
  fallback are intentional and cacheable. Configure it before deploying if you
  want managed content. A configured database must be reachable, with migrations
  applied, at build time. A failed build cannot replace the current deployment;
  an uncached page has no previous successful snapshot to fall back to.
- Admin pages, previews, application sessions, form POSTs and private downloads
  retain their existing dynamic/private behavior. Inquiry timing starts in the
  visitor's browser rather than being frozen into cached HTML. An already open
  browser tab is not pushed updated content; reload or navigation obtains it.

Verify with a production build (`npm run build`), not `next dev`, which bypasses
this cache. The build should list `/` as prerendered with a five-minute
revalidation interval. Run `npm start` and request `/` twice: local responses
should include `x-nextjs-cache: HIT` and `s-maxage=300`. On Vercel, inspect
`x-vercel-cache` across repeated requests (MISS, HIT, or STALE can occur by
region and cache age). Also publish/unpublish a project or vacancy in a preview
environment and confirm `/` updates without a redeploy. Do not test mutations
against production content.

### Navigation and resource audit

Confirmed code bottlenecks and fixes:

| Finding | Effect | Change |
| --- | --- | --- |
| Dynamic careers/work routes had no `loading.tsx` | Navigation waited silently for server/database work; dynamic routes lacked a prefetched loading shell | Added route fallbacks, including application entry, and a pending hint on the navbar vacancies link |
| Public careers fetched all published vacancy snapshots on each request | Every browse paid database/network latency | Cache published rows for 60 seconds; calculate deadline status outside the cache |
| Project details fetched every published project, twice for metadata/page | Extra queries, JSON transfer and parsing | Query the requested slug, deduplicate within a request and cache for 300 seconds |
| Public project queries selected entire records, including drafts | Unnecessary server memory and database transfer | Select public columns only |
| Homepage project/settings reads were sequential; database sections had no explicit boundaries | Extra cold-render latency and delayed initial content | Parallel reads and stream sections behind Suspense |
| Inquiry rate-limit map never removed inactive IPs | Unbounded memory growth across distinct visitors in a long-lived process | Lazy expiry and a 10,000-key cap, preserving active limits at capacity |
| Inquiry used unbounded `request.json()` | Large or chunked requests could consume excessive memory before validation | Enforce a 16 KiB streaming limit, including dishonest/missing lengths |
| WebGL started immediately; animation callbacks continued when paused/offscreen | Startup CPU/network contention and unnecessary frame scheduling | Defer public scene initialization, stop idle/hidden loops, cap active rendering to 30 fps, and release resources on unmount |

Freshness and failure behavior:

- Admin actions explicitly expire shared data tags after successful mutations.
  Drafts, owner sessions and applicant data are never placed in public caches.
- The homepage still uses a live vacancy read during ISR, throwing on a database
  outage so its previous successful snapshot is preserved. A cold careers query
  failure returns the existing unavailable state without caching that failure.
- The first uncached read still requires a reachable database. A loading state
  cannot eliminate a cold connection, an unavailable database, network latency,
  or a server/database region mismatch. Verify these in the hosting dashboard
  and production timings; they were not measured in this local environment.
- Browsing caches use time-based revalidation, so out-of-band database edits can
  remain stale while a refresh runs. Application entry/submission remain live,
  including closed/archived roles and revision changes. An already-open browser
  view is not automatically refreshed at the exact deadline.
- Project list pagination still loads the published catalog before slicing it.
  It now reuses cached reads and excludes drafts, but a very large catalog will
  need database pagination and a separate homepage query. Vacancy browsing also
  loads all published/closed snapshots. These are scaling limits, not evidence
  that the current data volume caused the reported delay.
- The inquiry limiter is per process; instances/restarts have separate budgets.
  Use a shared store if a deployment-wide limit is needed. At capacity it rejects
  new keys until expiry rather than evicting active limits. Platform request
  limits/timeouts remain useful against slow request streams.
- Existing Prisma pool reuse and most event/observer cleanups were already
  present. No evidence was found of an accumulating frontend array or global
  variable on the navigation path; the confirmed accumulating map was in the
  inquiry API. Heap behavior still needs browser profiling under repeated visits.

Validation commands:

```bash
npx tsc --noEmit
node --import tsx --test --test-isolation=none tests/*.test.ts
npm run build
```

Use production mode to evaluate prefetch and caching. On a preview deployment,
record cold and warm clicks from `/` to `/careers`, then to a vacancy and back,
with network throttling. Confirm loading feedback appears immediately and admin
publish/close/archive changes appear on the next navigation. Check expired
vacancies, interrupted transitions, reduced motion, background tabs and repeated
homepage mounts for retained WebGL contexts. Local verification used Webpack
(`npm run build -- --webpack`) because Turbopack could not bind its local worker
port here. The configured database was unreachable locally; a full build was
verified in bundled mode with `DATABASE_URL_POOLED=''`, which does not verify
managed-content database connectivity. Database/HTTP integration tests require
the explicit test environment variables documented in their test files.

Reference: [Vercel ISR lifecycle, deployment scope and failure handling](https://vercel.com/docs/incremental-static-regeneration).

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
