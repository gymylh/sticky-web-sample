# Articles + Search — Design Spec

**Sub-project 3 of 6** in the Ayala Malls Website Revamp build (see [prd.md](../../../prd.md)). Builds directly on sub-project 2 ([Core Directories](2026-07-21-core-directories-design.md), merged to `main`).

Status: Approved
Date: 2026-07-22

## Context

Covers FR-ALMI-006 (Articles Hub and Article Detail) and FR-ALMI-012 (Search and AI-Ready Search Results). Foundation shipped Home's Articles strip rendering only its empty state, and both `/articles` and `/search` as "coming soon" stubs, since no Article content type existed and live search was explicitly deferred (see `Hero`'s search form comment). This sub-project builds the Article content type and makes search live for the first time.

FR-ALMI-012 specifies search results grouped by Malls, Stores, Events, Articles, FAQs. Events and FAQs content types don't exist until sub-project 4 (Visit Planning). Search this phase is scoped to the three content types that exist after this sub-project: Malls, Stores, Articles — same precedent Foundation and Core Directories set for deferring unbuilt content types, rather than shipping permanently-empty Events/FAQs result groups.

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Search scope | Malls, Stores, Articles only | Events/FAQs schemas don't exist until sub-project 4. Omit those groups entirely rather than render them as permanently-empty placeholders. |
| Search matching | Sanity GROQ `match` (case-insensitive wildcard) per content type, ranked in JS: exact/prefix match on primary field first, substring match next, category/tag match last | Fits the small seed dataset without an external search service; consistent with the existing per-type query pattern (`getMalls`, `getStores`). |
| Featured article selection | Most recent by `publishedAt` — no separate `featured` field | PRD says "most recent or featured"; most-recent needs no extra schema field and no editorial upkeep to keep pointed at a valid published article. |
| Seed articles | 7 articles: 5 with one `relatedMalls` reference each (parking/hours/getting-here-style guides tied to a specific seeded mall), 2 general guides with no `relatedMalls` | Matches the "small realistic set" precedent; exercises both the with-mall and general-guide states, and gives Related Guides real category-tag overlap to rank against. |
| Related Guides selection | Published articles sharing ≥1 `categoryTags` with the current article first; if fewer than 3 found, fill remaining slots with most-recent other published articles. Show up to 3. | Guarantees the section is never empty (as long as ≥2 published articles exist) while still favoring topical relevance over recency. |
| Article body rendering | Portable Text, paragraph/heading blocks only — no images or embeds | Matches the existing minimalism of `mall.parkingSummary`'s rich-text usage; no requirement for richer content this phase. |
| Header search entry point | Add a search icon to `Header` that expands an inline form (same `action="/search"` / `name="q"` contract as `Hero`'s form) | Completes FR-ALMI-002 A2, deferred in Foundation until search was real. Reuses the existing form contract rather than inventing a second search mechanism. |
| Search Results page indexing | `noindex` meta tag | It's a dynamic query surface, not canonical content — no JSON-LD schema is defined for it in Appendix C, unlike every other Phase 1 page. |

## Scope of This Phase

Covers FR-ALMI-006 and FR-ALMI-012. Replaces the Foundation-era `/articles` and `/search` stub pages with real implementations; adds `/articles/[slug]`. Home's `ArticlesStrip` switches from its hardcoded empty array to real featured-article data. Header gains a search icon. Events, FAQs, Plan Your Visit, Parking, Getting Here, corporate pages, and real MappedIn/analytics/migration work remain out of scope, per the plan's existing sub-project breakdown.

## Content Seeding

Extends the existing seed script (from Core Directories) rather than adding a second one:

1. Add 7 article documents via the same `@sanity/client` write-token path already configured (`SANITY_WRITE_TOKEN`).
2. 5 articles set `relatedMalls` to one of the 5 existing seeded malls each (e.g. "Where can I park at Glorietta?", "What time does Ayala Malls Manila Bay open?"); 2 are general guides with no `relatedMalls` (e.g. "How to plan a mall visit with kids").
3. `categoryTags` spread across the fixed 6-tag list (see Architecture) so at least two articles share a tag with each other article, giving Related Guides real overlap to rank on.
4. All seeded articles: `status: "Published"`, staggered `publishedAt` dates spanning several days so the most-recent one is unambiguous for the focal card.
5. From this point on, `getArticles()`/`getArticleBySlug()`/`getSearchResults()` read real data through the existing `safeFetch` pattern — no code path changes if the dataset is empty or unreachable; pages degrade to their documented empty states exactly as the existing contract guarantees.

## Architecture

- **Schema:** `sanity/schemaTypes/article.ts`, registered in `sanity/schemaTypes/index.ts`. Fields per PRD Appendix B.3: `title` (string, required), `slug` (slug, source `title`, required unique), `shortAnswer` (array of block, required), `body` (array of block, required), `categoryTags` (array of string, multi-select from a fixed list — `Parking & Access`, `Getting Here`, `Hours & Visiting`, `Events & Promos`, `Shopping & Dining`, `General Guide` — min 1 required), `relatedMalls` (array of reference to `mall`, optional), `publishedAt` (datetime, required), `status` (string select `Draft/Scheduled/Published/Unpublished`, initial `Draft`).
- **Queries** (`sanity/lib/queries.ts`):
  - `Article` type + `ARTICLE_PROJECTION` (slug flattened to string, `relatedMalls` resolved to `{slug, name}[]`).
  - `getArticles(): Promise<Article[]>` — all `status == "Published"`, `order(publishedAt desc)`.
  - `getArticleBySlug(slug: string): Promise<Article | null>` — single Published article; `null` if not found or not Published.
  - `getRelatedArticles(article: Article, all: Article[]): Article[]` — excludes self, ranks by shared `categoryTags` then `publishedAt desc`, returns up to 3. Pure function over an already-fetched list, not a separate round-trip.
  - `getSearchResults(query: string): Promise<SearchResults>` — runs 3 parallel GROQ `match` queries (mall `name`/`location`; store `name`/`category`; article `title`/`shortAnswer`/`categoryTags`), merges and ranks each group (exact/prefix > substring > tag match), caps each group at 5 results.
  - All routed through `safeFetch`, falling back to `[]`/`null` — consistent with the existing "never throw during render" contract.
- **Routes:**
  - `app/(site)/articles/page.tsx` — Articles Hub (Server Component: `getArticles()`, renders focal card for the first/most-recent article plus a grid of the rest; empty state if the list is empty).
  - `app/(site)/articles/[slug]/page.tsx` — Article Detail (Server Component: `getArticleBySlug`, `getArticles()` for `getRelatedArticles`; calls `notFound()` for a missing/unpublished slug, reusing the existing `app/not-found.tsx`). Exports `generateStaticParams` from `getArticles()`.
  - `app/(site)/search/page.tsx` — Search Results (Server Component: reads `searchParams.q`; no query renders the prompt/empty state without fetching; a query calls `getSearchResults(q)` and renders up to 3 result groups, omitting any empty group; renders the PRD's exact no-match copy if all groups are empty).
- **Components:**
  - `components/articles/ArticleCard.tsx`, `components/articles/ArticlesHubClient.tsx` or plain server-rendered grid (no filter/search state needed on this page, so no client component required unless a future phase adds one).
  - `components/articles/RelatedGuides.tsx`, `components/articles/PortableTextBody.tsx` (paragraph/heading-only renderer).
  - `components/search/SearchResultsGroup.tsx` (one per content type: title, list of links), `components/search/SuggestionChips.tsx` (hoisted out of `Hero` so both `Hero` and the Search page render the same chip set from one source).
  - `components/site/Header.tsx` updated in place: new search icon button toggling an inline `<form>` (same `action="/search"` contract as `Hero`).
  - `components/home/ArticlesStrip.tsx`: no prop-shape change; `app/(site)/page.tsx` now passes `getArticles()` results (mapped to `ArticlePreview`) instead of the hardcoded empty array.

## Data Flow

Unchanged from Foundation/Core Directories: only `page.tsx` files call `sanity/lib/queries.ts`. Card/list/group components are presentational, receiving data as props. `SuggestionChips` and the Header's inline form are the only client-interactive pieces this phase; neither fetches data itself.

## Error Handling

- Article Detail for a slug with no matching Published article → `notFound()` → existing `app/not-found.tsx` (FR-ALMI-006 A2).
- No Published articles yet → Articles Hub's documented empty state (A1); Home's `ArticlesStrip` falls back to its existing empty-state copy; Article Detail routes 404 for any slug since `generateStaticParams` would be empty.
- Search with no query in the URL → prompt/suggestion-chip state, no fetch attempted.
- Search with a query that matches nothing across all 3 groups → PRD's exact copy: "We could not find a match for that yet. Try a mall name, a store, or a full question like 'What time do the malls open?'" plus "Try asking" suggestion chips (FR-ALMI-012 A1).
- Sanity unreachable during a search → `safeFetch` fallback empty groups → same no-match empty state, not an error page.

## Testing

- Vitest: article schema/seed validation (required fields, status enum) mirroring the existing `seedData.test.ts` pattern; `getRelatedArticles` ranking (tag overlap first, recency fallback, excludes self, caps at 3); `getSearchResults` ranking/grouping (exact/prefix vs. substring vs. tag-match ordering, per-group cap, omits empty groups) — pure-function tests against fixture data, no live Sanity call.
- Vitest + RTL: `ArticleCard`, `RelatedGuides` (renders up to 3, omits section if fewer than 2 published articles exist total), `SuggestionChips`, `Header`'s search icon toggle.
- Playwright e2e (extends `tests/e2e/core-directories.spec.ts` pattern): Articles Hub renders focal card + grid → open an article → Related Guides link navigates correctly → "← All articles" returns to hub; submit a query from Home's hero → Search Results groups correctly by type; header search icon → same `/search?q=` flow; a no-match query renders the exact empty-state copy; an unpublished/invalid article slug 404s.
- JSON-LD check on Article Detail: rendered `<head>` contains an `Article` schema with `headline`, `datePublished`, `dateModified`, `author`.

## Ambiguities Resolved

- PRD says search results are "ranked by relevance; articles and FAQs are prioritized for question-based queries" — since FAQs don't exist this phase, that prioritization is deferred; Articles are still included as one of the 3 groups and rank internally by the match-quality rule above, but no cross-group reordering (e.g. always showing Articles above Malls) is implemented, since the PRD doesn't specify a group display order beyond listing them.
- The Search Results page has no JSON-LD entry in Appendix C's schema register (unlike every other Phase 1 page) — treated as intentional: it's a dynamic, non-canonical query surface, so it gets a `noindex` meta tag instead of a schema type.
- "Most recent or featured article" (FR-ALMI-006) resolved to most-recent only, per the Decisions table — no `featured` boolean is added to the schema.

## Out of Scope for This Phase

Events and FAQs search result groups (schemas don't exist until sub-project 4), Plan Your Visit, Parking, Getting Here, Careers, Leasing, Space at One Ayala, form routing, real MappedIn integration, AI-augmented answer generation (explicitly Phase 2 per FR-ALMI-012), content migration, deployment, analytics.
