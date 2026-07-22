# Visit Planning — Design Spec

**Sub-project 4 of 6** in the Ayala Malls Website Revamp build (see [prd.md](../../../prd.md)). Builds directly on sub-project 2 ([Core Directories](2026-07-21-core-directories-design.md), merged to `main`) and sub-project 3 ([Articles + Search](2026-07-22-articles-search-design.md), merged to `main`).

Status: Approved
Date: 2026-07-22

## Context

Covers FR-ALMI-007 (Events Listing and Event Detail), FR-ALMI-008 (Plan Your Visit Hub), FR-ALMI-009 (Localized FAQs), FR-ALMI-010 (Parking Page), and FR-ALMI-011 (Getting Here Page) — the remaining "Before Visit" journey surfaces. Foundation shipped `/plan-your-visit` and `/events` as "coming soon" stubs; `/faqs`, `/parking`, `/getting-here` don't exist yet. Core Directories already added the Mall schema's `parkingSummary`/`geoCoordinates` fields and built `MallSwitcher` as a standalone reusable component specifically anticipating this sub-project (see that spec's Decisions table).

This is the largest sub-project by FR count (5, vs. 2-3 for prior sub-projects) but was kept as a single spec/plan cycle rather than split, since four of the five FRs (Plan Your Visit, FAQs, Parking, Getting Here) share the same mall-switcher pattern and content shape, and Events is a small, self-contained addition alongside them.

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| New schemas | `event`, `faq` per PRD Appendix B.4/B.5 | Neither content type exists yet. |
| Mall schema additions (parking) | `parkingEntrances[]`, `parkingExits[]` (each `{name, direction}`), `parkingZones[]` (`{name, description}`), `parkingNotes[]` (strings) — all optional | Appendix B.1 only defines `parkingSummary`; FR-ALMI-010 requires entrances, exits, zones, and a "Good to Know" notes section. Optional so the page degrades per the FR's own validation rule ("optional fields must not break the page if absent"). Appendix B is explicitly "the minimum viable schema for Phase 1" with more fields expected during design. |
| Mall schema additions (getting here) | `byTrain`, `byBus`, `rideHailing` (each optional rich text), `mainAccessPoints[]` (strings, required min 1) | Not in Appendix B.1; FR-ALMI-011 requires per-mode transport content and access points. |
| Getting Here intro copy | Static template, not a CMS field: "`{mallName}` is reachable by train, bus, and ride-hailing, with signposted pedestrian access from the main road." | PRD quotes this as fixed copy in the main flow, not as per-mall editorial content. |
| Map embed | Static placeholder: address text + coordinates + a "map coming soon" note, no live map | No real Google Maps/Mapbox account exists for this practice build — same stub treatment Foundation established for MappedIn/SmartSheet/Elastic Email. |
| Routes | Flat top-level: `/faqs/[slug]`, `/parking/[slug]`, `/getting-here/[slug]`, `/events`, `/events/[slug]` | Matches the nav table's separate `isFAQ`/`isParking`/`isGetting` entries and the existing `/malls/[slug]` precedent, rather than nesting under `/plan-your-visit/`. |
| `MallSwitcher` | Generalized to accept a `basePath` prop instead of a hardcoded `/malls/` | Built reusable in Core Directories for exactly this reuse; now consumed by 4 more per-mall pages. |
| Event registration display | `registration_enabled: true` → "Want to register? — Registration opens soon, coming in a later phase." `false` → section omitted entirely | Resolves the PRD's literal main-flow text (shown unconditionally) vs. its own validation rule (gated on the flag) in favor of the validation rule, which is more specific. |
| Event Detail access | 404 unless `status: Published` AND the event has not ended (`endDatetime ?? startDatetime >= now`) | FR-ALMI-007 A2 says a past or unpublished event 404s/redirects; no "view past event" flow is specified anywhere in the PRD. |
| FAQ search | Client-side keyword filter across question + answer text, grouped by `topicCategory` | Matches FR-ALMI-009's explicit "client-side, no server round-trip" validation rule — same precedent as Search Results ranking and Stores Directory filtering. |
| Events mall filter | Client-side filter synced to URL query (`?mall=`), same as `StoresDirectoryClient` | Consistent existing pattern; also makes filtered views linkable. |
| Seed volume | 5 FAQs/mall (25 total), 3 events/mall (15 total, mix of upcoming/past), parking/getting-here fields filled for all 5 existing malls | "Small realistic set" precedent from prior sub-projects; past events included specifically to exercise the 404/exclusion rule, not just the happy path. |
| Home's `EventsStrip` | Wired to `getEvents()`, same as Articles + Search wired `ArticlesStrip` to `getArticles()` | `app/(site)/page.tsx` currently hardcodes `UPCOMING_EVENTS: EventPreview[] = []` with a comment stating this is stubbed "until sub-project 4" — this is that sub-project. |
| Mall Page's `MallEventsPreview` | Wired to real per-mall upcoming events (filtered from `getEvents()` by `mallSlug`), keeping its existing empty-state copy when there are none | Same precedent — Core Directories' Out-of-Scope section explicitly deferred this to "sub-project 4". |

## Scope of This Phase

Covers FR-ALMI-007, FR-ALMI-008, FR-ALMI-009, FR-ALMI-010, FR-ALMI-011. Replaces the Foundation-era `/plan-your-visit` and `/events` stub pages with real implementations; adds `/faqs/[slug]`, `/parking/[slug]`, `/getting-here/[slug]`, `/events/[slug]`. Also completes the Home page's Events strip (FR-ALMI-001) and the Mall Page's "Happening at [Mall]" section (FR-ALMI-004), both of which were explicitly left in their empty-state stub form pending this sub-project. Search (FR-ALMI-012) is not extended to include Events/FAQs result groups in this phase — that was explicitly deferred to "when sub-project 4 ships" by the Articles + Search spec, and is called out as a small follow-on below, not silently dropped. Careers, Leasing, Space at One Ayala, form routing, content migration, deployment, analytics, and real MappedIn/Google Maps integration remain out of scope.

## Content Seeding

Extends the existing seed script:

1. Add parking/getting-here fields to all 5 existing seeded malls via the same write-token path.
2. Add 25 FAQ documents (5 per mall), spread across `topicCategory` values (Parking, Hours, Accessibility, Events, Transport), all `status: "Published"`.
3. Add 15 event documents (3 per mall): per mall, 1-2 upcoming (staggered future dates) and 1 past, so listing/detail exclusion and the 404 rule both have real data to demonstrate. `registration_enabled` set `true` on some, `false` on others, to exercise both display branches.
4. `getFaqsByMall()`/`getEvents()`/`getEventBySlug()` read real data through the existing `safeFetch` pattern from this point on — no code path changes if the dataset is empty or unreachable.

## Architecture

- **Schemas:**
  - `sanity/schemaTypes/event.ts`: `name` (string, required), `slug` (slug, required unique), `mall` (reference, required), `startDatetime`/`endDatetime` (datetime, start required), `description` (array of block, required), `registrationEnabled` (boolean, default `false`), `image` (image, optional), `status` (select Draft/Published/Archived, default Draft).
  - `sanity/schemaTypes/faq.ts`: `question` (string, required), `answer` (array of block, required), `topicCategory` (select: Parking/Hours/Accessibility/Events/Transport/Services/Other, required), `mall` (reference, required), `status` (select Draft/Published/Archived, default Draft).
  - `sanity/schemaTypes/mall.ts` extended with the parking/getting-here fields listed in Decisions. Both registered in `sanity/schemaTypes/index.ts`.
- **Queries** (`sanity/lib/queries.ts`):
  - `Event`, `Faq` types + projections (mall reference flattened to `{slug, name}`).
  - `getFaqsByMall(slug): Promise<Faq[]>` — Published FAQs for the given mall slug, ordered by `topicCategory`.
  - `getEvents(): Promise<Event[]>` — Published events where `coalesce(endDatetime, startDatetime) >= now`, ordered by `startDatetime` ascending.
  - `getEventBySlug(slug): Promise<Event | null>` — same not-ended + Published filter as `getEvents`; `null` for anything else (past, unpublished, or missing).
  - `getUpcomingEventsExcluding(event, all, limit=3): Event[]` — pure function, same shape as `getRelatedArticles`: excludes the current event, returns up to `limit` from the already-fetched upcoming list.
  - All routed through `safeFetch`, falling back to `[]`/`null`.
- **Routes:**
  - `app/(site)/plan-your-visit/page.tsx` — hub (Server Component: `getMalls()`, defaults to the first mall if none selected via query param, renders 4 topic tiles + `MallSwitcher`).
  - `app/(site)/faqs/[slug]/page.tsx` — Server Component: `getMallBySlug`, `getFaqsByMall(slug)`, `getMalls()` for the switcher; `notFound()` for an unresolvable mall slug. Renders `FaqListClient`.
  - `app/(site)/parking/[slug]/page.tsx` — Server Component, static render of mall's parking fields; `notFound()` for an unresolvable mall slug.
  - `app/(site)/getting-here/[slug]/page.tsx` — Server Component, static render of transport sections (each hidden if empty) + access points + map placeholder; `notFound()` for an unresolvable mall slug.
  - `app/(site)/events/page.tsx` — Server Component: `getEvents()`, `getMalls()` for the filter; renders `EventsListingClient`.
  - `app/(site)/events/[slug]/page.tsx` — Server Component: `getEventBySlug`, `getEvents()` for `getUpcomingEventsExcluding`; `notFound()` per the Decisions rule. Exports `generateStaticParams` from `getEvents()`.
- **Components:**
  - `components/plan-your-visit/TopicTile.tsx`.
  - `components/faqs/FaqListClient.tsx` (search input, groups by `topicCategory`, expand/collapse per question, renders A1/A2 empty states).
  - `components/parking/ParkingSections.tsx` (entrances/exits/zones/notes; each block renders only if present).
  - `components/getting-here/TransportSection.tsx`, `components/getting-here/MapPlaceholder.tsx` (address/coordinates text + "map coming soon" note).
  - `components/events/EventCard.tsx`, `components/events/EventsListingClient.tsx` (mall filter, URL-synced via `useSearchParams`/`router.push`, empty state), `components/events/MoreEvents.tsx`.
  - `components/mall-page/MallSwitcher.tsx` updated in place: accepts `basePath` prop (defaults to `/malls`), navigates via `router.push(`${basePath}/${slug}`)`. Existing callers (`/malls/[slug]`) pass no prop and are unaffected.
  - `app/(site)/page.tsx` updated in place: replaces the hardcoded `UPCOMING_EVENTS = []` with `getEvents()` results mapped to `EventPreview`. `EventsStrip` itself is unchanged (already accepts this prop shape).
  - `components/mall-page/MallEventsPreview.tsx` updated in place: accepts an `events: EventPreview[]` prop; renders up to 3 upcoming events for the mall or its existing empty-state copy if none. `app/(site)/malls/[slug]/page.tsx` passes `getEvents()` filtered to the current mall slug.

## Data Flow

Unchanged from prior sub-projects: only `page.tsx` files call `sanity/lib/queries.ts`. All list/filter/card components are presentational or filter-interactive, receiving data as props. `FaqListClient` and `EventsListingClient` are the only client-interactive pieces this phase; neither fetches data itself.

## Error Handling

- FAQs: search with no match → PRD's exact copy, "No questions match that search. Try a simpler keyword like 'parking' or 'hours'." (A1). No FAQs published for the mall → empty state, no error (A2).
- Parking: no parking data published for the mall → placeholder message (A1). Missing optional fields (exits/zones/notes) → that section is simply omitted, page still renders.
- Getting Here: a transport mode section with no content for the mall → hidden (A2). Map placeholder always renders (static, nothing to fail).
- Events Listing: no upcoming events → "No upcoming events. Check back later." (A1).
- Event Detail: past, unpublished, or missing slug → `notFound()` → existing `app/not-found.tsx` (A2).
- Plan Your Visit hub: no malls published at all → same empty-state precedent as Malls Directory (not explicit in the PRD, but consistent with the existing contract).
- Sanity unreachable for any of the above → `safeFetch` fallback (`[]`/`null`) → same documented empty/404 states, never an error page.

## JSON-LD

- FAQs → `FAQPage` with `mainEntity` Question/acceptedAnswer pairs.
- Parking → `Place` with `amenityFeature` (parking facility details).
- Getting Here → `Place` with `geo`/`address`.
- Event Detail → `Event` with `name`, `startDate`, `endDate`, `location`.
- All via the existing `toJsonLdScript` helper (`components/shared/jsonLd.ts`). Incidental fix: migrate `malls/[slug]/page.tsx`'s existing raw `JSON.stringify` JSON-LD to `toJsonLdScript` too, for consistency across the mall-page family — a one-line change touched while working in this area, not a separate cleanup pass.

## Testing

- Vitest: `event`/`faq` schema and seed validation (required fields, status/topicCategory enums), mirroring the existing `seedData.test.ts` pattern; `getUpcomingEventsExcluding` (excludes self, caps at limit, only from already-upcoming input); FAQ search/group pure-function logic (matches question or answer text, groups by category).
- Vitest + RTL: `FaqListClient` (search, grouping, both empty states), `EventsListingClient` (mall filter + URL sync, empty state), `ParkingSections`/`TransportSection` (omit missing optional blocks), `MallSwitcher` (generalized `basePath` prop — verify existing `/malls` usage still navigates correctly with no prop passed).
- Playwright e2e (extends `tests/e2e/core-directories.spec.ts` pattern): Plan Your Visit hub → each of the 3 real tiles → mall switcher persists selection across FAQs/Parking/Getting Here; Events Listing → filter by mall → open an event → "More Events" → back to listing; a past or unpublished event slug 404s; FAQ search with no match renders the exact empty-state copy.
- JSON-LD checks: FAQs page `<head>` contains `FAQPage` schema; Event Detail contains `Event` schema with `startDate`.

## Ambiguities Resolved

- FR-ALMI-007's main flow describes the "Want to register?" section unconditionally, while its validation rule gates the "Registration opens soon" text on `registration_enabled`. Resolved in favor of the validation rule (more specific): the whole section is omitted when the flag is `false`, not shown in some registration-less form.
- FR-ALMI-007 A2 ("past or unpublished event → 404 or redirect") doesn't specify whether "past" means strictly before `startDatetime` or before `endDatetime`. Resolved as `coalesce(endDatetime, startDatetime) >= now`, so multi-hour/day events remain viewable until they actually end, not just until they start.
- FR-ALMI-011's page-intro copy is quoted verbatim in the PRD without indicating it varies per mall; resolved as a static template with only the mall name interpolated, not a CMS-authored field.
- Appendix B.1 (Mall) doesn't list the parking/getting-here detail fields FR-ALMI-010/011 require (entrances, exits, zones, notes, transport modes, access points); Appendix B is explicitly scoped as "minimum viable... additional fields defined during Phase 1 Discovery and Design," so these are added now as mall schema extensions rather than a new content type, since they're 1:1 per-mall data, not their own list-worthy entities.
- Search (FR-ALMI-012) is not extended to add Events/FAQs result groups in this phase, even though both content types now exist. The Articles + Search spec deferred this explicitly to "when sub-project 4 ships" — treated here as a known, named follow-on rather than in-scope work, since it touches `getSearchResults()` ranking logic that's better revisited deliberately than bolted on as a side effect of this phase's own schema work.

## Out of Scope for This Phase

Search result groups for Events/FAQs (existing content types, deferred extension per above), Careers, Leasing, Space at One Ayala, form routing, real Google Maps/Mapbox integration, real MappedIn integration, event registration (receipt upload, digital pass, wallet integration — explicitly Phase 2), content migration, deployment, analytics.

## Correction Note

An earlier draft of this spec omitted wiring Home's `EventsStrip` and Mall Page's `MallEventsPreview` to real event data, even though both were explicitly left as empty-state stubs pending this exact sub-project (see `app/(site)/page.tsx`'s existing comment and Core Directories' Out-of-Scope section). Added to the Decisions table and Architecture/Components sections above before planning began.
