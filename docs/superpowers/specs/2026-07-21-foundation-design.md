# Foundation — Design Spec

**Sub-project 1 of 6** in the Ayala Malls Website Revamp build (see [prd.md](../../../prd.md)).

Status: Approved
Date: 2026-07-21

## Context

This is a practice/portfolio build of the Ayala Malls Website Revamp PRD, not a real ALMI production engagement. No real ALMI credentials, CMS accounts, or vendor accounts (MappedIn, SmartSheet, Elastic Email, GA4) exist. Integrations that depend on those will be mocked or stubbed behind clean interfaces so real credentials can be swapped in later without a rewrite.

The full PRD covers 17 screens, a CMS, corporate lead-capture forms, and several third-party integrations — too large for one spec. Work is split into 6 sub-projects, each with its own spec → plan → implementation cycle:

1. **Foundation** (this spec) — stack scaffold, CMS setup, design system, header/nav, Home page shell, SEO/JSON-LD plumbing
2. Core directories — Malls Directory, Mall Page, Stores Directory
3. Articles + Search
4. Visit planning — Plan Your Visit hub, FAQs, Parking, Getting Here, Events
5. Corporate forms — Careers, Leasing, Space at One Ayala + form routing
6. Migration & launch prep — content migration, redirects, analytics, accessibility polish

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Build purpose | Practice/demo | No real vendor accounts exist. Mock/stub integrations behind interfaces real credentials can later fill in. |
| CMS | Sanity | Hosted, no server to run, fast to stand up for a demo; Studio deploys as part of the app. |
| Deployment | Local dev only for now | Avoids hosting/env-secret setup this early; deploy once further along. |
| Styling | Tailwind CSS | Utility-first, fast for responsive/mobile-first layouts across 17 screens. |
| Seed content volume | Small realistic set (~4-5 real Ayala malls, a handful of stores/FAQs/articles/events each) | Enough to demo every screen state including empty states, without heavy data-entry overhead. |
| Form submission handling | Log to local store + console | Stands in for "routed to nominated email" without a real Elastic Email/SmartSheet account. Confirmation UI still fires. Swappable later behind the same interface. |
| Sanity Studio placement | Embedded in the Next.js app at `/studio` via `next-sanity` | Single dev server, single repo — simplest to run and demo end-to-end. |

## Scope of This Phase

Covers FR-ALMI-001 (Home Page) and FR-ALMI-002 (Persistent Header and Navigation), plus the SEO/JSON-LD foundation (NFR-ALMI-002) and project scaffolding. All other functional requirements are out of scope for this phase; their nav destinations get minimal stub pages so links resolve instead of 404ing.

## Architecture

- **Framework**: Next.js 15, App Router, TypeScript.
- **Styling**: Tailwind CSS.
- **CMS**: Sanity, embedded Studio.
- Route structure:
  - `app/(site)/layout.tsx` — root layout: header, footer, base `<head>` metadata (Open Graph, Organization JSON-LD sourced from CMS `siteSettings`).
  - `app/(site)/page.tsx` — Home page (SSR).
  - Stub routes: `/malls`, `/stores`, `/events`, `/plan-your-visit`, `/articles`, `/search` — each a minimal "Coming soon" page so nav links resolve.
  - `app/studio/[[...tool]]/page.tsx` — embedded Sanity Studio.
  - `app/not-found.tsx` — 404 page (reused by later phases, e.g. FR-ALMI-004 A2).
- **Sanity schemas this phase**: only `siteSettings` (singleton: logo, nav links, org name/social links for JSON-LD). Article/Event/Mall schemas are deferred to their own sub-projects (2, 3, 4) — Home's Articles/Events preview strips render the PRD-specified empty states (FR-ALMI-001 A1/A2) until those content types exist, which is the correct acceptance behavior for this phase, not a placeholder to revisit.
- Sanity client at `sanity/lib/client.ts`; typed fetch helpers wrap all queries — Server Components call helpers, never the raw client.

## Components

- `Header` — solid/transparent variants (transparent overlay on Home hero before scroll, solid everywhere else and on scroll), scroll listener, mobile hamburger/drawer. Nav links sourced from `siteSettings`.
- `Hero` — headline ("Find Your Mall, Plan Your Visit"), search bar (UI only this phase — submits to `/search?q=`, live search logic is sub-project 3), 3 static suggestion chips.
- `QuickAccessTiles` — 4 tiles (Malls, Stores, Events, Plan Your Visit) linking to stub routes.
- `ArticlesStrip`, `EventsStrip` — render only the empty state this phase (no Article/Event schema yet).

## Data Flow

Sanity client → typed fetch helpers (`sanity/lib/queries.ts` or similar) → Server Components. No client-side data fetching for content; the search bar's client interactivity is limited to capturing input and navigating, not fetching.

## Error Handling

Missing or empty CMS data renders the documented empty state — never throws or shows a broken page. Fetch-helper layer catches Sanity client errors, logs them, and returns an empty result so pages degrade gracefully (per NFR-ALMI-001/006 intent).

## Testing

- Vitest + React Testing Library: `Header` (transparent/solid state switching, nav rendering, mobile drawer), `Home` (empty-state rendering for Articles/Events strips).
- One Playwright smoke test: `/` loads, header is present, nav links navigate to their stub routes.

## Ambiguities Resolved

- PRD describes Header nav as "CMS-configurable" without specifying a content model. Implemented as a single `siteSettings` singleton document (one global record), not a list-type content type, since there is exactly one navigation configuration for the whole site.
- PRD's Home page main flow assumes at least one featured article and one upcoming event are already published (its stated precondition). This phase intentionally ships before Article/Event content types exist, so Home is expected to render in its alternate-flow empty states (A1, A2) at the end of this phase — that is the correct, testable outcome here, not a bug.

## Out of Scope for This Phase

Everything under sub-projects 2-6: Malls Directory, Mall Page, Stores Directory, Articles Hub/Detail, live Search, Plan Your Visit, FAQs, Parking, Getting Here, Events Listing/Detail, Careers, Leasing, Space at One Ayala, form routing, content migration, real deployment, analytics, MappedIn/SmartSheet/Elastic Email/GA4 integrations.
