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
  database transaction. The next render reads the database directly; there is
  no additional persistent query cache to become stale.
- After five minutes, a visit triggers background regeneration. Visitors can see
  the previous snapshot while it runs. This also picks up direct database edits
  and vacancy deadline expiry without requiring an admin save. This is eventual
  freshness, not an exact five-minute deadline guarantee. Career details and
  application submission still check current availability dynamically.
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

Reference: [Vercel ISR lifecycle, deployment scope and failure handling](https://vercel.com/docs/incremental-static-regeneration).

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
