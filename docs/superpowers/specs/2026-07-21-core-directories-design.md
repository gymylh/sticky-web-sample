# Core Directories — Design Spec

**Sub-project 2 of 6** in the Ayala Malls Website Revamp build (see [prd.md](../../../prd.md)). Builds directly on sub-project 1 ([Foundation](2026-07-21-foundation-design.md), merged to `main`).

Status: Approved
Date: 2026-07-21

## Context

Covers FR-ALMI-003 (Malls Directory), FR-ALMI-004 (Mall Page), and FR-ALMI-005 (Stores Directory) — the "Before Visit" and "During Visit" directory surfaces. Foundation shipped `/malls` and `/stores` as "coming soon" stub pages and deliberately used placeholder Sanity credentials, since Home's Articles/Events strips only needed to demonstrate their empty states. This sub-project is the first one where that changes: a Malls Directory with nothing to list, or a Stores Directory that only ever shows its empty state, defeats the purpose of building it. Real content is required.

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Content source | Connect a real, free Sanity project now (`npx sanity login` + project creation), seed via script | Foundation's placeholder-credentials approach doesn't serve this sub-project — these pages need real, browsable content to be worth building. |
| Seed malls | Glorietta, Greenbelt, TriNoma, UP Town Center, Ayala Malls Manila Bay (5 real malls) | Spans multiple regions (Makati, Quezon City, Diliman, Manila Bay) — enough variety to demo the region filter and mall-switcher meaningfully, without heavy data-entry overhead. |
| Seed stores | ~6-8 per mall (~35 total), spread across Dining/Retail/Services/Entertainment | Enough to demo search, mall filter, and category filter with real results in every combination, without being a data-entry burden. |
| Seeding method | One-off Node script using Sanity's write client, run once against the real project | Scripted seeding is repeatable and avoids ~35 records of manual Studio data entry; requires a write-access API token (Editor role) generated once from the Sanity project dashboard. |
| Mall schema scope | Full field set per PRD Appendix B.1 now, including `parking_summary` and `geo_coordinates` | Parking/Getting Here pages (sub-project 4) aren't built yet, but Mall is one content type — adding fields incrementally later would mean a schema migration; adding them now costs nothing extra. |
| List filtering | Fetch each full list server-side once; filter/search client-side in a `"use client"` wrapper; sync filter state to the URL via `router.push` | Matches the PRD's explicit "client-side filter, no server round-trip" validation rule (FR-ALMI-003, FR-ALMI-009 precedent) while still satisfying Stores Directory's "filtering must update URL query parameters" rule. Re-fetching server-side per filter change would also satisfy the URL-sync rule but means a full navigation per filter click — worse UX, and contradicts the explicit client-side-for-speed rule. |
| MappedIn integration | None — static landmark-based fallback text, unconditionally | No real MappedIn account exists for this practice build. FR-ALMI-005's own alternate flow (A2) already specifies a landmark-based fallback when MappedIn is unavailable; here it's simply always in that state, not gated behind a runtime availability check. |
| Mall Page events preview | Renders only its documented empty state ("No upcoming events at this mall") | No Event content type exists until sub-project 4 — same precedent Foundation set for Home's Articles/Events strips. |
| Mall switcher | Built as a standalone, reusable component now | FR-ALMI-008 (Plan Your Visit, sub-project 4) explicitly calls for the same mall-switcher pattern across FAQs/Parking/Getting Here — building it once here avoids rework. |

## Scope of This Phase

Covers FR-ALMI-003, FR-ALMI-004, FR-ALMI-005. Replaces the Foundation-era `/malls` and `/stores` stub pages with real implementations; adds `/malls/[slug]`. Everything else (Articles, Events, Plan Your Visit, FAQs, Parking, Getting Here, Search, corporate pages) remains out of scope, per the plan's existing sub-project breakdown.

## Content Seeding

1. **Manual (you):** run `npx sanity login`, create a new Sanity project (free tier), note the project ID and dataset name (`production`).
2. **Manual (you):** in the Sanity project dashboard (sanity.io/manage → your project → API → Tokens), generate a token with **Editor** (write) permission.
3. **Automated:** update `.env.local` with the real project ID/dataset (replacing Foundation's placeholder values); add the write token to `.env.local` as `SANITY_WRITE_TOKEN` (server-side only, never `NEXT_PUBLIC_*`).
4. **Automated:** a one-off script (`scripts/seed.ts` or similar, run via `npx tsx` and not part of the app's runtime) creates the 5 mall documents and ~35 store documents via `@sanity/client`'s write methods, referencing each store to its mall.
5. From this point on, `getMalls()`/`getMallBySlug()`/`getStores()` read real data through the existing `safeFetch` pattern — no code path changes if the dataset is ever empty or unreachable; it degrades to the documented empty states exactly as Foundation's contract already guarantees.

## Architecture

- **Schemas:** `sanity/schemaTypes/mall.ts` and `sanity/schemaTypes/store.ts`, registered in `sanity/schemaTypes/index.ts` alongside `siteSettings`. Field sets match PRD Appendix B.1 (Mall) and B.2 (Store).
- **Queries** (`sanity/lib/queries.ts`): `getMalls(): Promise<Mall[]>`, `getMallBySlug(slug: string): Promise<Mall | null>`, `getStores(): Promise<Store[]>`. All routed through `safeFetch`, falling back to `[]` (lists) or `null` (single mall) — consistent with Foundation's "never throw during render" contract.
- **Routes:**
  - `app/(site)/malls/page.tsx` — Malls Directory (Server Component: fetches `getMalls()`, renders `MallsDirectoryClient`).
  - `app/(site)/malls/[slug]/page.tsx` — Mall Page (Server Component: fetches `getMallBySlug`, `getMalls` for the switcher, and the mall's own stores subset; calls Next's `notFound()` when the slug doesn't resolve, reusing Foundation's `app/not-found.tsx`). Also exports `generateStaticParams` from `getMalls()`.
  - `app/(site)/stores/page.tsx` — Stores Directory (Server Component: fetches `getMalls()` for the filter dropdown and `getStores()` for the list, renders `StoresDirectoryClient`).
- **Components:**
  - `components/malls/MallCard.tsx`, `components/malls/MallsDirectoryClient.tsx` (search + region filter, client-side, receives the full mall list as a prop).
  - `components/mall-page/MallEssentials.tsx`, `MallQuickFacts.tsx`, `MallStoresPreview.tsx` (first few stores + "Full directory →" link to `/stores?mall=<slug>`), `MallEventsPreview.tsx` (empty-state only), `MallSwitcher.tsx` (select control, `"use client"`, navigates via `router.push(`/malls/${slug}`)`).
  - `components/stores/StoreCard.tsx`, `components/stores/StoresDirectoryClient.tsx` (search + mall filter + category filter, syncs to the URL query string via `useSearchParams`/`router.push`, shows the "X listings" count, empty state, and the static MappedIn-unavailable note).

## Data Flow

Unchanged from Foundation: only `page.tsx`/`layout.tsx` files call `sanity/lib/queries.ts`. Every list/filter/card component is presentational or filter-interactive, receiving data as props — never fetching itself.

## Error Handling

- Mall Page for a slug with no matching published mall → `notFound()` → Foundation's existing `app/not-found.tsx`.
- No malls published yet (e.g. before seeding runs, or Sanity unreachable) → Malls Directory's documented empty state; Mall Page routes 404 for any slug since `generateStaticParams` would be empty; Stores Directory's mall filter dropdown is simply empty and the store list (also empty) shows its own empty state.
- No stores published for a given mall → Mall Page's "Stores and Dining Here" preview and Stores Directory (when filtered to that mall) both show their documented empty states, not an error.

## Testing

- Vitest + RTL: `MallCard` (renders name/location, handles missing optional fields), `MallsDirectoryClient` (search filters by name/location, region filter, empty state), `MallSwitcher` (renders all malls, navigates on selection), `StoresDirectoryClient` (search + mall + category filters compose correctly, URL query params update, listing count, empty state).
- Playwright e2e: browse Malls Directory → filter by region → open a Mall Page → use the mall switcher to jump to a different mall → from that Mall Page's stores preview, follow "Full directory →" to Stores Directory pre-filtered to that mall → confirm the mall filter and listing count are correct.

## Ambiguities Resolved

- PRD's Mall Page "Happening at [Mall]" section assumes at least one published event exists (its stated precondition). No Event content type exists until sub-project 4, so this section intentionally ships showing only its alternate-flow empty state — same precedent Foundation set for Home.
- The "Full directory →" link from a Mall Page's stores preview passes the mall as a URL query parameter (`/stores?mall=<slug>`), consistent with Stores Directory's own requirement that filtered views be linkable/shareable via query params — `StoresDirectoryClient` reads this on mount to pre-apply the mall filter.
- MappedIn's alternate flow (A2, "landmark-based fallback when unavailable") is implemented as the only behavior this phase, since no real MappedIn configuration exists for any mall — there's no "available" branch to build yet.

## Out of Scope for This Phase

Articles, Events (real content — Mall Page's events preview stays empty-state-only), Plan Your Visit, FAQs, Parking, Getting Here (the Mall schema carries `parking_summary`/`geo_coordinates` fields now, but no dedicated Parking/Getting Here pages are built), Search, Careers, Leasing, Space at One Ayala, form routing, real MappedIn integration, content migration, deployment, analytics.
