# File Map

| File Path | Layer | Line Count | 1-Line Description |
| --- | --- | ---: | --- |
| `next.config.ts` | Config | 47 | Next.js runtime, image, and security header configuration |
| `tailwind.config.ts` | Config | 49 | Tailwind CSS theme tokens and content globs |
| `tsconfig.json` | Config | 34 | TypeScript compiler options and `@/*` path alias |
| `eslint.config.mjs` | Config | 18 | ESLint flat config extending Next.js core-web-vitals and TypeScript |
| `postcss.config.mjs` | Config | 7 | PostCSS Tailwind plugin configuration |
| `prisma/schema.prisma` | DB | 197 | PostgreSQL Prisma schema for projects, vacancies, applications, emails, and auth |
| `public/sw.js` | Config | 45 | Network-first PWA service worker bypassing `/aditya`, `/api`, and `/apply` |
| `scripts/resume-scanner.py` | Logic | 81 | Local Python PDF scanner script for resume validation |
| `scripts/seed-projects.ts` | DB | 62 | CLI script seeding initial portfolio projects into PostgreSQL |
| `scripts/setup-owner.ts` | DB | 107 | CLI script provisioning owner credentials, TOTP secret, and recovery codes |
| `src/app/aditya/actions.ts` | API | 134 | Thin owner auth, project CRUD/reordering, and password/session server action wrappers |
| `src/app/aditya/admin.css` | UI | 416 | Admin dashboard glassmorphism and layout styles |
| `src/app/aditya/error.tsx` | UI | 16 | Error boundary for `/aditya` admin routes |
| `src/app/aditya/internships/[id]/page.tsx` | UI | 75 | Admin page to edit an existing internship/vacancy |
| `src/app/aditya/internships/[id]/preview/page.tsx` | UI | 13 | Admin private preview page for a saved vacancy draft |
| `src/app/aditya/internships/actions.ts` | API | 97 | Thin server action (`saveVacancy`) delegating to `src/logic/vacancies.ts` |
| `src/app/aditya/internships/applications/[id]/page.tsx` | UI | 87 | Admin applicant detail page composing answer, sidebar, and activity components |
| `src/app/aditya/internships/applications/[id]/resume/route.ts` | API | 53 | Authenticated GET route streaming validated applicant PDF résumés |
| `src/app/aditya/internships/applications/actions.ts` | API | 150 | Server actions for applicant status, notes, email retries/reviews, and deletion |
| `src/app/aditya/internships/applications/page.tsx` | UI | 149 | Admin paginated and filterable applicant list page |
| `src/app/aditya/internships/new/page.tsx` | UI | 6 | Admin page rendering empty `VacancyForm` for new vacancies |
| `src/app/aditya/internships/page.tsx` | UI | 167 | Admin internships dashboard showing vacancy stats and list |
| `src/app/aditya/internships/settings/actions.ts` | API | 55 | Thin server actions for retention policy updates and private Blob storage checks |
| `src/app/aditya/internships/settings/page.tsx` | UI | 97 | Admin recruitment readiness, retention, and health settings page |
| `src/app/aditya/layout.tsx` | UI | 26 | Admin layout wrapping authenticated routes with `AdminShell` |
| `src/app/aditya/loading.tsx` | UI | 10 | Loading fallback for `/aditya` routes |
| `src/app/aditya/page.tsx` | UI | 148 | Admin login gate or project management dashboard |
| `src/app/aditya/projects/[id]/page.tsx` | UI | 32 | Admin page to edit an existing portfolio project |
| `src/app/aditya/projects/[id]/preview/page.tsx` | UI | 32 | Admin private preview page for a saved project draft |
| `src/app/aditya/projects/new/page.tsx` | UI | 12 | Admin page rendering empty `ProjectForm` for new projects |
| `src/app/aditya/security/page.tsx` | UI | 29 | Admin security page for password changes and active session revocation |
| `src/app/api/applications/route.ts` | API | 127 | Public POST endpoint delegating multipart internship applications to `src/logic/` |
| `src/app/api/inquiry/route.ts` | API | 20 | Public POST endpoint delegating contact inquiries to `src/logic/inquiry.ts` |
| `src/app/api/internal/recruitment-jobs/route.ts` | API | 22 | Bearer-authenticated POST cron endpoint running background recruitment jobs |
| `src/app/api/webhooks/resend/route.ts` | API | 58 | Svix-verified POST webhook recording Resend email delivery events |
| `src/app/careers/[slug]/apply/loading.tsx` | UI | 5 | Loading fallback for vacancy application page |
| `src/app/careers/[slug]/apply/page.tsx` | UI | 66 | Public/preview vacancy application page redesigned in reference style |
| `src/app/careers/[slug]/page.tsx` | UI | 146 | Public vacancy detail page with alabaster facts card and `VacancyApplyCard` |
| `src/app/careers/error.tsx` | UI | 37 | Reference-styled error boundary for `/careers` routes |
| `src/app/careers/layout.tsx` | UI | 16 | Layout wrapper for `/careers` routes with shared `Header` and `Footer` |
| `src/app/careers/loading.tsx` | UI | 5 | Loading fallback for `/careers` routes |
| `src/app/careers/not-found.tsx` | UI | 25 | Reference-styled not-found page for missing vacancies |
| `src/app/careers/page.tsx` | UI | 192 | Public careers listing page with reference typography and vacancy cards |
| `src/app/globals.css` | UI | 1835 | Global site stylesheet with layered base resets and legacy/admin rules |
| `src/app/reference.css` | UI | 126 | Reference design system reveal/motion animations and scrollbar polish |
| `src/app/apple-icon.png` | UI | — | 180x180 Apple touch icon generated from brand logo |
| `src/app/favicon.ico` | UI | — | Multi-size (16/32/48) ICO favicon generated from brand logo |
| `src/app/icon.png` | UI | — | 512x512 transparent PNG favicon generated from brand logo |
| `src/app/layout.tsx` | UI | 97 | Root Next.js layout loading `Plus Jakarta Sans`, `DM Sans`, and `JetBrains Mono` |
| `src/app/loading.tsx` | UI | 11 | Root loading fallback |
| `src/app/manifest.ts` | Config | 29 | Web App Manifest for installable PWA support |
| `src/app/opengraph-image.tsx` | UI | 66 | Dynamic Open Graph image generator |
| `src/app/page.tsx` | UI | 52 | Main ISR homepage loading live DB projects/vacancies into `HomeExperience` |
| `src/app/privacy-policy/page.tsx` | UI | 247 | Static privacy policy page |
| `src/app/pwa-icon/[size]/route.tsx` | UI | 38 | Dynamic 192px/512px PNG icon route for PWA manifest and Apple touch icon |
| `src/app/robots.ts` | Config | 11 | Dynamic `robots.txt` metadata route |
| `src/app/sitemap.ts` | Config | 18 | Dynamic `sitemap.xml` combining static routes, projects, and vacancies |
| `src/app/terms-of-service/page.tsx` | UI | 43 | Static terms of service page |
| `src/app/work/[slug]/page.tsx` | UI | 42 | Public case study page for a published project |
| `src/app/work/loading.tsx` | UI | 5 | Loading fallback for `/work` routes |
| `src/app/work/page.tsx` | UI | 165 | Reference-styled public portfolio archive listing published projects |
| `src/components/ApplicationSession.tsx` | UI | 191 | Multi-step client application form redesigned in reference card style |
| `src/components/Button.tsx` | UI | 50 | Reusable styled button/link component |
| `src/components/Experience.tsx` | UI | 176 | Client experience wrapper managing scroll/reveal and inquiry modal state |
| `src/components/Faq.tsx` | UI | 53 | Interactive FAQ accordion component |
| `src/components/FlowDiagram.tsx` | UI | 68 | Visual workflow diagram component |
| `src/components/Footer.tsx` | UI | 160 | Obsidian reference footer with closing CTA, live nav, projects, and wordmark |
| `src/components/FooterWordmark.tsx` | UI | 80 | Client monumental blended `DORVANTECH.` footer wordmark with cursor glow |
| `src/components/Header.tsx` | UI | 140 | Fixed reference header with scroll progress bar, route-aware nav, and Vacancies |
| `src/components/careers/VacancyApplyCard.tsx` | UI | 99 | Obsidian apply card and owner readiness diagnostics for `/careers/[slug]` |
| `src/components/home/AboutSection.tsx` | UI | 138 | Obsidian audiences, guarantees, and live `/careers` vacancies banner |
| `src/components/home/CapabilitiesExplorer.tsx` | UI | 188 | Obsidian 7-capability tablist with 3D glass stack detail panel |
| `src/components/home/CaseStudyModal.tsx` | UI | 153 | Interactive case study modal with next cycling and `/work/[slug]` link |
| `src/components/home/ChapterShowcase.tsx` | UI | 137 | Capabilities marquee and 4 sticky color-blocked studio chapters |
| `src/components/home/ContactFormFields.tsx` | UI | 193 | Reference contact form inputs, honeypot, need chips, and error states |
| `src/components/home/ContactReceipt.tsx` | UI | 57 | Confirmation receipt displayed after successful `/api/inquiry` submission |
| `src/components/home/ContactSection.tsx` | UI | 190 | Reference contact section wired to `POST /api/inquiry` with anti-bot checks |
| `src/components/home/EngagementSection.tsx` | UI | 76 | Warm alabaster 3-track Build & Care engagement model section |
| `src/components/home/FaqSection.tsx` | UI | 83 | Split-column reference FAQ accordion section |
| `src/components/home/HeroGateway.tsx` | UI | 104 | Interactive 3-card System Gateway and readout bar below the hero |
| `src/components/home/HeroSection.tsx` | UI | 164 | Reference hero with atmospheric drift and parallax sculpture showcase |
| `src/components/home/HomeExperience.tsx` | UI | 101 | Client orchestrator wiring homepage sections, modal, and prefill state |
| `src/components/home/ProcessSection.tsx` | UI | 151 | Interactive 5-stage horizontal process stepper with progress track |
| `src/components/home/WorkCardContent.tsx` | UI | 170 | Shared card content renderer for desktop pinned and mobile snap work cards |
| `src/components/home/WorkSection.tsx` | UI | 199 | Pinned horizontal scroll / mobile snap Selected Work showcase linked to `/work` |
| `src/components/InquiryContext.tsx` | UI | 27 | React context for opening/prefilling the inquiry modal |
| `src/components/InquiryFields.tsx` | UI | 65 | Success panel and service selection chips for `InquiryForm` |
| `src/components/InquiryForm.tsx` | UI | 164 | Client contact inquiry form delegating state/validation to `useInquiryForm` |
| `src/components/InstallAppButton.tsx` | UI | 45 | Client PWA install button listening for `beforeinstallprompt` |
| `src/components/LegacyCase.tsx` | UI | 110 | Fallback static case study renderer when DB is unconfigured |
| `src/components/LegacyWork.tsx` | UI | 81 | Fallback static portfolio section when DB is unconfigured |
| `src/components/LifecycleSheet.tsx` | UI | 124 | Visual lifecycle sheet component |
| `src/components/ManagedProjects.tsx` | UI | 80 | Server component fetching published projects + featured ID for homepage |
| `src/components/NavigationLink.tsx` | UI | 47 | Client link wrapper with navigation pending indicator |
| `src/components/PageLoading.tsx` | UI | 10 | Reusable page loading indicator |
| `src/components/ProcessList.tsx` | UI | 93 | Process steps list component |
| `src/components/ProductVisual.tsx` | UI | 106 | Product mockup visual component for case studies |
| `src/components/ProjectVisuals.tsx` | UI | 159 | Project code/illustration visual (`CodeVisual`) and case study body (`CaseContent`) |
| `src/components/PwaRegistrar.tsx` | UI | 13 | Client service worker registrar mounting `/sw.js` |
| `src/components/RequirementsSheet.tsx` | UI | 39 | Visual requirements sheet component |
| `src/components/ResponsibilityLine.tsx` | UI | 124 | Visual responsibility line component |
| `src/components/SchematicFrame.tsx` | UI | 47 | Schematic frame visual wrapper |
| `src/components/SchematicPlaceholder.tsx` | UI | 159 | Schematic wireframe placeholder variants for `SchematicFrame` |
| `src/components/SectionHeading.tsx` | UI | 19 | Reusable section eyebrow/heading/lead component |
| `src/components/ServicesAccordion.tsx` | UI | 100 | Expandable services accordion component |
| `src/components/SpatialScene.tsx` | UI | 88 | Three.js interactive 3D hero scene wrapper |
| `src/components/Swatch.tsx` | UI | 30 | Color swatch visual component |
| `src/components/Tag.tsx` | UI | 52 | Tag pill component |
| `src/components/VacanciesSection.tsx` | UI | 16 | Homepage vacancies teaser section |
| `src/components/WorkShowcase.tsx` | UI | 160 | Interactive work showcase component |
| `src/components/WorkShowcaseStrip.tsx` | UI | 48 | Connected-system flow strip for `WorkShowcase` |
| `src/components/admin/ApplicantActivityList.tsx` | UI | 68 | Paginated applicant review activity and internal notes list |
| `src/components/admin/ApplicantAnswersCard.tsx` | UI | 161 | Applicant answers, résumé iframe/links, and original vacancy details |
| `src/components/admin/ApplicantForms.tsx` | UI | 164 | Client forms for applicant status, notes, email retry/review, and deletion |
| `src/components/admin/ApplicantReviewSidebar.tsx` | UI | 189 | Admin applicant review sidebar with status, emails, notes, and delete controls |
| `src/components/admin/ApplicantTable.tsx` | UI | 99 | Paginated applicant table for `/aditya/internships/applications` |
| `src/components/admin/Forms.tsx` | UI | 3 | Re-export barrel for `LoginForm`, `PasswordForm`, and `ProjectForm` |
| `src/components/admin/GlassScene.tsx` | UI | 128 | Decorative Three.js glass scene for admin dashboard |
| `src/components/admin/LoginForm.tsx` | UI | 43 | Client owner login form with email, password, and 2FA code |
| `src/components/admin/PasswordForm.tsx` | UI | 36 | Client password change form |
| `src/components/admin/ProjectForm.tsx` | UI | 172 | Client portfolio project editor and publish form |
| `src/components/admin/RecruitmentSettingsForm.tsx` | UI | 88 | Client forms for retention settings and Blob storage verification |
| `src/components/admin/Shell.tsx` | UI | 20 | Admin shell layout with sidebar and sign-out button |
| `src/components/admin/SidebarLinks.tsx` | UI | 43 | Admin sidebar navigation links |
| `src/components/admin/SubmitButton.tsx` | UI | 22 | Form submit button using `useFormStatus` pending state |
| `src/components/admin/VacancyForm.tsx` | UI | 128 | Client form for creating/editing/publishing vacancies |
| `src/components/admin/VacancyFormFields.tsx` | UI | 95 | Field definitions and input/select sections for `VacancyForm` |
| `src/components/application/ApplicationProgressHeader.tsx` | UI | 70 | Preview notice, role header, and progress bar for `ApplicationSession` |
| `src/components/application/ApplicationReviewStep.tsx` | UI | 132 | Reference-styled review and consent step for `ApplicationSession` |
| `src/components/application/ApplicationSteps.tsx` | UI | 199 | Reference-styled receipt, question, and PDF upload steps |
| `src/components/sections/Audiences.tsx` | UI | 37 | Homepage audiences section highlighting target client profiles |
| `src/components/sections/Contact.tsx` | UI | 49 | Homepage contact section hosting the inquiry form |
| `src/components/sections/FaqSection.tsx` | UI | 22 | Homepage FAQ section wrapping the `Faq` accordion |
| `src/components/sections/Hero.tsx` | UI | 50 | Homepage hero section with headline, actions, and `SpatialScene` |
| `src/components/sections/HomeContentSections.tsx` | UI | 183 | Homepage hero, capabilities, partnership, process, audiences, FAQ, and contact sections |
| `src/components/sections/Partnership.tsx` | UI | 46 | Homepage partnership model section |
| `src/components/sections/Principles.tsx` | UI | 37 | Homepage engineering principles section |
| `src/components/sections/Process.tsx` | UI | 16 | Homepage delivery process section |
| `src/components/sections/ProductSpotlight.tsx` | UI | 53 | Dedicated Dawavanta product spotlight section linking to `dawavanta.dorvantech.in` |
| `src/components/sections/Services.tsx` | UI | 23 | Homepage services section wrapping `ServicesAccordion` |
| `src/components/sections/Work.tsx` | UI | 75 | Homepage work section rendering `ManagedProjects` or `LegacyWork` |
| `src/content/home-capabilities.ts` | Config | 172 | Reference capabilities catalog, layer artwork metadata, and need mapping |
| `src/content/home-delivery.ts` | Config | 125 | Engagement tracks, target audience groups, and guarantees copy |
| `src/content/home-faq-contact.ts` | Config | 85 | FAQ items, inquiry need options mapped to API keys, and timelines |
| `src/content/home-layers.ts` | Config | 174 | System layers, color-blocked chapters, and marquee phrases |
| `src/content/home-process.ts` | Config | 109 | Interactive 5-step delivery process copy |
| `src/content/home-work-themes.ts` | Config | 69 | Card color themes and `Explore more projects` gallery card config |
| `src/content/home-work.ts` | Config | 145 | Featured and archive case study records with studio photography paths |
| `src/content/site.ts` | Config | 552 | Static marketing copy, services, FAQs, and legacy case study data |
| `src/hooks/useReveal.ts` | UI | 63 | Scroll reveal IntersectionObserver and header scroll-metrics hooks |
| `src/lib/carousel-scroll.ts` | Logic | 102 | Pure scroll-progress math for the pinned horizontal work stage |
| `src/lib/home-inquiry.ts` | Logic | 62 | Pure inquiry validation, need toggle, and read-progress helpers |
| `src/hooks/useApplicationSession.ts` | UI | 196 | Multi-step application state, draft persistence, and submission hook |
| `src/hooks/useInView.ts` | UI | 61 | IntersectionObserver hook for scroll-triggered animations |
| `src/hooks/useInquiryForm.ts` | UI | 141 | Contact inquiry form state, validation, and submission hook |
| `src/lib/admin-data.ts` | DB | 110 | Cached admin dashboard/summary queries gated by `requireOwner()` |
| `src/lib/applicant-retention.ts` | Logic | 109 | Applicant erasure and expired applicant purge logic with suppression preservation |
| `src/lib/applicant-review-email.ts` | Logic | 70 | Review email preview generator and re-export of `sendApplicantReviewEmail` |
| `src/lib/applicant-review.ts` | Logic | 120 | Transactional applicant status updates, notes, and confirmation retry queuing |
| `src/lib/applicant-schema.ts` | Types | 149 | Zod schemas, Prisma filter builders, and label/date formatters for applicants |
| `src/lib/application-questions.ts` | Types | 150 | Internship application question metadata and conditional filter |
| `src/lib/application-schema.ts` | Types | 160 | Application form Zod validation, résumé checks, and draft restoration |
| `src/lib/application-submission.ts` | Logic | 60 | Submission Zod schema, PDF magic-byte check, and confirmation email text |
| `src/lib/auth.ts` | Logic | 56 | SHA-256 digest, AES-256-GCM encryption, cached `session()`, and `requireOwner()` |
| `src/lib/bounded-json.ts` | Logic | 23 | Stream-bounded JSON request body parser delegating to `readBoundedBytes` |
| `src/lib/database-config.ts` | Config | 14 | PostgreSQL connection string normalizer for runtime |
| `src/lib/database-errors.ts` | Logic | 11 | Helper detecting transient/unavailable Prisma database errors |
| `src/lib/db.ts` | DB | 30 | Singleton `PrismaClient` instance with connection-key caching |
| `src/lib/email-send-policy.ts` | Logic | 26 | Email retry backoff, lease duration, and retryable error classification |
| `src/lib/project-schema.ts` | Types | 51 | Zod schemas and empty defaults for portfolio projects and slugs |
| `src/lib/project-selection.ts` | Logic | 12 | Pure selector picking featured and visible homepage projects |
| `src/lib/project-write.ts` | DB | 52 | Atomic SQL CTE upserting a project and inserting its audit log |
| `src/lib/projects.ts` | DB | 55 | Cached public project list and single-project queries |
| `src/lib/rate-limit.ts` | Logic | 34 | In-memory sliding-window IP rate limiter |
| `src/lib/recruitment-config.ts` | Config | 9 | Recruitment readiness and `applicationsEnabled()` env helpers |
| `src/lib/recruitment-email-health.ts` | Logic | 56 | Prisma where-clause for email problems and review email state labels |
| `src/lib/recruitment-jobs.ts` | Logic | 133 | Background confirmation email sender and orphan résumé cleanup runner |
| `src/lib/recruitment-lifecycle-schema.ts` | Types | 62 | Zod schemas and helpers for retention, deletion, and delivery states |
| `src/lib/recruitment-readiness.ts` | Logic | 29 | Pure env-key readiness inspector and vacancy application mode resolver |
| `src/lib/recruitment-suppression.ts` | DB | 60 | Keyed recipient hash and suppression table read/write helpers |
| `src/lib/recruitment-webhooks.ts` | Logic | 171 | Svix webhook verification and delivery event reconciliation |
| `src/lib/resume-storage.ts` | Logic | 118 | Private Vercel Blob storage assertions, scanning, upload, read, and delete |
| `src/lib/review-email-template.ts` | Logic | 139 | Review email payload schema, template builder, and retry/block rules |
| `src/lib/spatial-scene-engine.ts` | UI | 130 | Three.js WebGL renderer, observers, and animation loop for `SpatialScene` |
| `src/lib/spatial-scene-geometry.ts` | UI | 90 | Three.js procedural geometry and lights builder for `SpatialScene` |
| `src/lib/vacancies.ts` | DB | 67 | Public and cached-ISR vacancy queries with outage fallback |
| `src/lib/vacancy-public.ts` | Logic | 55 | Pure helpers filtering published vacancies and formatting mode/deadlines |
| `src/lib/vacancy-schema.ts` | Types | 46 | Zod schemas, defaults, expiry check, and publication validation for vacancies |
| `src/logic/application-submit.ts` | Logic | 193 | Transactional internship application submission and résumé validation/upload |
| `src/logic/applications.ts` | Logic | 77 | Admin applicant list, detail, résumé lookup, and submission re-exports |
| `src/logic/auth-actions.ts` | Logic | 104 | Owner authentication, password updates, and session management |
| `src/logic/cache.ts` | Logic | 26 | Centralized Next.js cache tag and path revalidation helpers |
| `src/logic/email.ts` | Logic | 25 | Shared Resend email dispatch helper |
| `src/logic/http.ts` | Logic | 72 | Same-origin verification and stream-bounded body/form readers |
| `src/logic/inquiry.ts` | Logic | 115 | Contact inquiry validation, bot/rate-limit checks, and Resend dispatch |
| `src/logic/projects.ts` | Logic | 157 | Admin project dashboard, single-project, featured-ID queries, and project mutations |
| `src/logic/recruitment-settings.ts` | Logic | 37 | Recruitment retention policy read and transactional update helpers |
| `src/logic/review-email.ts` | Logic | 186 | Leased Resend dispatch and outcome recording for applicant review emails |
| `src/logic/throttle.ts` | Logic | 23 | Atomic PostgreSQL `AuthThrottle` rate-limiting helper |
| `src/logic/vacancies.ts` | Logic | 93 | Vacancy lookups and state-transition/revision persistence |
