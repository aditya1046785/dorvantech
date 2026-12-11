# Refactor Plan

## Section A — Audit Summary

### 1. Files Over 200 Lines (19 files)

| File Path | Line Count | Notes |
| --- | ---: | --- |
| `src/app/globals.css` | 1820 | Global stylesheet (CSS) |
| `src/components/ApplicationSession.tsx` | 591 | Multi-step form UI + draft persistence + upload |
| `src/content/site.ts` | 552 | Static site content & legacy case studies |
| `src/components/InquiryForm.tsx` | 508 | Contact form UI + client validation |
| `src/app/aditya/internships/applications/[id]/page.tsx` | 448 | Direct DB queries + answer mapping + detail UI |
| `src/app/aditya/admin.css` | 416 | Admin stylesheet (CSS) |
| `src/lib/application-schema.ts` | 331 | Field definitions + Zod + draft restoration |
| `src/components/SpatialScene.tsx` | 327 | Three.js 3D hero scene |
| `src/components/admin/Forms.tsx` | 301 | Login, Project, and Password forms combined |
| `src/app/api/applications/route.ts` | 293 | Route handler with inline throttle, stream reader, DB queries, and transaction |
| `src/app/page.tsx` | 280 | Homepage composition |
| `src/app/aditya/actions.ts` | 279 | Auth, project, and security server actions + direct DB queries |
| `src/lib/applicant-review-email.ts` | 258 | Email preview + leased Resend send logic |
| `src/app/aditya/internships/applications/page.tsx` | 255 | Direct `db.application.findMany` + filter/table UI |
| `src/app/privacy-policy/page.tsx` | 247 | Static legal page |
| `src/components/admin/VacancyForm.tsx` | 242 | Vacancy editor form |
| `src/components/ManagedProjects.tsx` | 227 | Visual components + direct `db.siteSettings.findUnique` |
| `src/components/WorkShowcase.tsx` | 210 | Interactive work showcase UI |
| `src/components/SchematicFrame.tsx` | 207 | Schematic frame visual UI |

### 2. API Routes & Server Actions with Direct DB Queries or Business Logic

- **`src/app/api/applications/route.ts`**: Inline `AuthThrottle` raw SQL, `boundedForm` stream reader, origin check, `db.vacancy.findUnique`, `db.application.findUnique`, `db.resumeObject.create`, and full `db.$transaction` with `FOR UPDATE` + `application.create`.
- **`src/app/api/inquiry/route.ts`**: Inline `inquirySchema`, honeypot/timing bot checks, IP extraction, dev fallback, and direct `Resend` SDK call.
- **`src/app/api/webhooks/resend/route.ts`**: Inline 64 KB stream size-limit reader before `verifyDeliveryWebhook`.
- **`src/app/aditya/internships/applications/[id]/resume/route.ts`**: Direct `db.application.findUnique` and PDF header/stream assembly.
- **`src/app/aditya/actions.ts`**: Direct `db.authThrottle`, `db.adminUser`, `db.session`, `db.project`, `db.siteSettings`, and `db.auditLog` queries/transactions across `login`, `logout`, `projectAction`, `changePassword`, and `revokeSessions`.
- **`src/app/aditya/internships/actions.ts`**: Direct `db.vacancy.findUnique`, `db.vacancy.update`, `db.vacancy.create`, and state-transition/revision rules in `saveVacancy`.
- **`src/app/aditya/internships/settings/actions.ts`**: Direct `db.$transaction` on `recruitmentSettings` and `auditLog` in `saveRetention`.

### 3. Duplicated Queries & Repeated Tasks

1. **Site settings & project reads** (`src/app/aditya/page.tsx`, `src/components/ManagedProjects.tsx`, `src/app/aditya/projects/[id]/page.tsx`, `src/app/aditya/projects/[id]/preview/page.tsx`):
   - Repeated `db.siteSettings.findUnique({ where: { id: "site" } })` and `db.project.findUnique({ where: { id } })`.
   - **Replace with**: `src/logic/projects.ts` -> `getSiteFeaturedId()`, `getAdminProjectById(id)`, `getAdminProjectsDashboard()`.
2. **Vacancy reads & state-transition writes** (`src/app/aditya/internships/[id]/page.tsx`, `src/app/aditya/internships/[id]/preview/page.tsx`, `src/app/aditya/internships/actions.ts`, `src/app/api/applications/route.ts`):
   - Repeated `db.vacancy.findUnique` by `id` or `slug` and scattered status/revision checks.
   - **Replace with**: `src/logic/vacancies.ts` -> `getVacancyById(id)`, `getVacancyBySlug(slug)`, `saveVacancyRecord(input)`.
3. **Applicant detail, list, and résumé lookups** (`src/app/aditya/internships/applications/page.tsx`, `src/app/aditya/internships/applications/[id]/page.tsx`, `src/app/aditya/internships/applications/[id]/resume/route.ts`):
   - Direct `db.application.findMany`, `db.application.findUnique`, and `db.applicationActivity.findMany` in pages/routes.
   - **Replace with**: `src/logic/applications.ts` -> `listAdminApplications(filters, page)`, `getApplicantDetail(id, historyPage)`, `getApplicantResumeRecord(id)`.
4. **Same-origin request verification** (`src/app/api/applications/route.ts`, `src/app/aditya/actions.ts`):
   - Repeated `origin !== new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").origin`.
   - **Replace with**: `src/logic/http.ts` -> `isAllowedOrigin(originHeader)`.
5. **Bounded request body reading** (`src/app/api/applications/route.ts`, `src/app/api/webhooks/resend/route.ts`, `src/lib/bounded-json.ts`):
   - Manual `request.body.getReader()` byte-counting loops duplicated across 3 places.
   - **Replace with**: `src/logic/http.ts` -> `readBoundedBytes(request, maxBytes)` (reused by `boundedJson`, `boundedForm`, and Resend webhook).
6. **Persistent DB rate limiting (`AuthThrottle`)** (`src/app/api/applications/route.ts`, `src/app/aditya/actions.ts`):
   - Raw SQL `INSERT INTO "AuthThrottle"` vs Prisma `authThrottle.upsert` + `update`.
   - **Replace with**: `src/logic/throttle.ts` -> `consumeRateLimit(key, limit, windowMs)`.
7. **Admin cache invalidation** (`src/app/aditya/internships/actions.ts`, `src/app/aditya/internships/applications/actions.ts`, `src/app/aditya/internships/settings/actions.ts`, `src/app/api/applications/route.ts`, `src/app/api/internal/recruitment-jobs/route.ts`, `src/app/api/webhooks/resend/route.ts`):
   - Repeated `updateTag`/`revalidateTag("admin-recruitment")` + `revalidatePath(...)` lists.
   - **Replace with**: `src/logic/cache.ts` -> `revalidateRecruitmentAdmin(paths?)`, `revalidateProjectsPublic(slug?)`.
8. **Resend email sending** (`src/app/api/inquiry/route.ts`, `src/lib/recruitment-jobs.ts`, `src/lib/applicant-review-email.ts`):
   - Mix of `new Resend()` SDK and raw `fetch("https://api.resend.com/emails")`.
   - **Replace with**: `src/logic/email.ts` -> `sendResendEmail(payload, options?)`.

---

## Section B — Ordered Refactor Slices

- [x] **Slice 1 — Foundation: Create `src/logic/` shared helpers & DB queries**
  - Create `src/logic/http.ts` (`isAllowedOrigin`, `readBoundedBytes`), `src/logic/throttle.ts` (`consumeRateLimit`), `src/logic/cache.ts` (`revalidateRecruitmentAdmin`, `revalidateProjectsPublic`), and `src/logic/projects.ts` (`getSiteFeaturedId`, `getAdminProjectById`, `getAdminProjectsDashboard`).
  - Create `src/logic/vacancies.ts` (`getVacancyById`, `getVacancyBySlug`, `saveVacancyRecord`) and `src/logic/applications.ts` (`listAdminApplications`, `getApplicantDetail`, `getApplicantResumeRecord`, `submitApplication`).
  - Keep all existing `src/lib/*` and route exports intact so nothing breaks.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.

- [x] **Slice 2 — Public API routes (`applications`, `inquiry`, `webhooks/resend`, `recruitment-jobs`)**
  - Refactor `src/app/api/applications/route.ts` (< 200 lines) to delegate validation, throttling, storage upload, and DB transaction to `src/logic/applications.ts`, `src/logic/http.ts`, and `src/logic/throttle.ts`.
  - Refactor `src/app/api/inquiry/route.ts` and `src/app/api/webhooks/resend/route.ts` to use `src/logic/http.ts` and `src/logic/email.ts`, plus `src/logic/cache.ts` in `recruitment-jobs/route.ts`.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.

- [x] **Slice 3 — Owner Auth, Projects Actions & Admin Project Pages**
  - Split `src/app/aditya/actions.ts` (279 lines) into `src/logic/auth-actions.ts` (owner login, password change, session revocation) and `src/logic/projects.ts` (`mutateProjectIntent`), keeping thin `"use server"` wrappers in `src/app/aditya/actions.ts` (< 120 lines).
  - Update `src/app/aditya/page.tsx`, `src/app/aditya/security/page.tsx`, `src/app/aditya/projects/[id]/page.tsx`, `src/app/aditya/projects/[id]/preview/page.tsx`, and `src/components/ManagedProjects.tsx` (< 200 lines by splitting `CodeVisual`/`CaseContent` into `src/components/ProjectVisuals.tsx`) to call `src/logic/projects.ts`.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.

- [x] **Slice 4 — Admin Internships, Settings & Applicant Actions/Routes**
  - Refactor `src/app/aditya/internships/actions.ts`, `src/app/aditya/internships/settings/actions.ts`, `src/app/aditya/internships/applications/actions.ts`, and `src/app/aditya/internships/applications/[id]/resume/route.ts` to call `src/logic/vacancies.ts`, `src/logic/applications.ts`, and `src/logic/cache.ts`.
  - Refactor `src/app/aditya/internships/[id]/page.tsx`, `src/app/aditya/internships/[id]/preview/page.tsx`, `src/app/aditya/internships/settings/page.tsx`, `src/app/aditya/internships/applications/page.tsx` (255 -> < 200 lines), and `src/app/aditya/internships/applications/[id]/page.tsx` (448 -> < 200 lines, extracting `ApplicantActivityList` and `ApplicantAnswersCard`) to use `src/logic/`.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.

- [x] **Slice 5 — Split Oversized Recruitment Logic & Form Components**
  - Split `src/lib/applicant-review-email.ts` (258 lines) and `src/lib/application-schema.ts` (331 lines) into cohesive < 200 line modules (`src/logic/review-email.ts` + schema/question submodules).
  - Split `src/components/admin/Forms.tsx` (301 lines) into `LoginForm.tsx`, `ProjectForm.tsx`, and `PasswordForm.tsx`, and split `src/components/admin/VacancyForm.tsx` (242 lines) into field sections.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.

- [x] **Slice 6 — Split Oversized Public UI Components & Pages**
  - Split `src/components/ApplicationSession.tsx` (591 lines) and `src/components/InquiryForm.tsx` (508 lines) into step/field subcomponents + custom hooks (< 200 lines each).
  - Trim `src/app/page.tsx` (280 lines), `src/components/SpatialScene.tsx` (327 lines), `src/components/WorkShowcase.tsx` (210 lines), and `src/components/SchematicFrame.tsx` (207 lines) below 200 lines each.
  - **Done Criteria**: `npm run build` passes + existing API request/response shapes unchanged.
