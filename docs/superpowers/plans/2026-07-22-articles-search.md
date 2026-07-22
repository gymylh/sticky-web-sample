# Articles + Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `/articles` and `/search` "coming soon" stubs with a real Articles Hub, Article Detail page, and live cross-content Search (FR-ALMI-006, FR-ALMI-012), backed by a new `article` Sanity schema and seed content.

**Architecture:** One new Sanity document schema (`article`), seeded via the existing write-client script extended in place. Four new query functions in `sanity/lib/queries.ts` (`getArticles`, `getArticleBySlug`, `getRelatedArticles`, `getSearchResults`) follow the existing `safeFetch` never-throw contract. Each route is a Server Component that fetches once and renders presentational components — no client-side filtering, since Search and Articles don't need in-page filter state (unlike Core Directories' Malls/Stores lists). Search runs three parallel GROQ `match` queries (one per content type) and ranks/caps results in plain JS.

**Tech Stack:** Next.js 15 (App Router), Sanity v3 + `next-sanity`, `@sanity/client` (write, dev-only), Vitest + React Testing Library, Playwright.

## Global Constraints

- Search this phase covers Malls, Stores, Articles only — Events and FAQs content types don't exist until sub-project 4; their result groups are omitted entirely, not rendered empty.
- Featured article on the Articles Hub is the most-recent by `publishedAt` — no `featured` boolean field.
- Related Guides on Article Detail: published articles sharing ≥1 `categoryTags` first, then most-recent fallback to fill up to 3 total.
- Article body renders as Portable Text paragraph blocks only — no images or embeds.
- Search Results page gets a `noindex` meta tag — no JSON-LD schema (Appendix C has no entry for it).
- Header gets a new search icon that expands the same `action="/search"` / `name="q"` form contract as the Home hero's search form.
- Seed exactly 7 articles: 5 with one `relatedMalls` reference each (to the 5 existing seeded malls), 2 general guides with none. `categoryTags` drawn from a fixed 6-value list, spread so every tag is used at least once.
- Only `page.tsx` files call `sanity/lib/queries.ts` — every other component is presentational, receiving data as props (existing data-flow rule).

---

### Task 1: Article Sanity schema

**Files:**
- Create: `sanity/schemaTypes/article.ts`
- Modify: `sanity/schemaTypes/index.ts`

**Interfaces:**
- Produces: schema type name `"article"`, registered in the Studio schema, with field names used by every later task's GROQ queries: `title`, `slug` (Sanity `slug` type), `shortAnswer` (Portable Text array), `body` (Portable Text array), `categoryTags` (array of string), `relatedMalls` (array of reference to `mall`), `publishedAt` (datetime), `status`. Also exports `ARTICLE_CATEGORY_OPTIONS` (the fixed 6-tag list) and `ARTICLE_STATUS_OPTIONS`.

- [ ] **Step 1: Write the Article schema**

```typescript
// sanity/schemaTypes/article.ts
import { defineArrayMember, defineField, defineType } from "sanity";

export const ARTICLE_CATEGORY_OPTIONS = [
  "Parking & Access",
  "Getting Here",
  "Hours & Visiting",
  "Events & Promos",
  "Shopping & Dining",
  "General Guide",
] as const;

export const ARTICLE_STATUS_OPTIONS = [
  "Draft",
  "Scheduled",
  "Published",
  "Unpublished",
] as const;

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortAnswer",
      title: "Short Answer",
      type: "array",
      of: [{ type: "block" }],
      description:
        "Displayed as 'The Short Answer' pull-quote — the text AI assistants are most likely to index and cite.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "categoryTags",
      title: "Category Tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: [...ARTICLE_CATEGORY_OPTIONS] },
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "relatedMalls",
      title: "Related Malls",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "mall" }] })],
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...ARTICLE_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "status" },
  },
});
```

- [ ] **Step 2: Register the schema**

```typescript
// sanity/schemaTypes/index.ts
import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";
import { article } from "./article";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store, article],
};
```

- [ ] **Step 3: Verify the Studio picks up the new schema**

Run: `npm run dev`, open `http://localhost:3000/studio`.
Expected: an "Article" document type appears in the Studio's document list, with all fields from Step 1.

- [ ] **Step 4: Commit**

```bash
git add sanity/schemaTypes/article.ts sanity/schemaTypes/index.ts
git commit -m "feat: add Article Sanity schema"
```

---

### Task 2: Article seed data + validation tests

**Files:**
- Modify: `scripts/seed-data.ts`
- Modify: `tests/unit/seedData.test.ts`

**Interfaces:**
- Consumes: `MALLS_SEED` slugs from `scripts/seed-data.ts` (Core Directories).
- Produces: `ArticleSeed` type and `ARTICLES_SEED: ArticleSeed[]` (7 entries), consumed by Task 3's seed script.

- [ ] **Step 1: Add the article seed data**

```typescript
// scripts/seed-data.ts
// ...(existing MallSeed, StoreSeed, MALLS_SEED, STORES_SEED unchanged above)...

export type ArticleCategoryTag =
  | "Parking & Access"
  | "Getting Here"
  | "Hours & Visiting"
  | "Events & Promos"
  | "Shopping & Dining"
  | "General Guide";

export type ArticleSeed = {
  slug: string;
  title: string;
  shortAnswer: string;
  body: string[];
  categoryTags: ArticleCategoryTag[];
  relatedMallSlug: string | null;
  publishedAt: string;
};

export const ARTICLES_SEED: ArticleSeed[] = [
  {
    slug: "parking-at-glorietta",
    title: "Where Can I Park at Glorietta?",
    shortAnswer:
      "Glorietta offers basement and rooftop parking across its wings, at PHP 40 for the first 3 hours.",
    body: [
      "Glorietta's parking is spread across the basement levels and a rooftop deck, connected to every wing by covered walkways.",
      "Rates start at PHP 40 for the first 3 hours, with an hourly rate after that. Validation is available at select stores.",
    ],
    categoryTags: ["Parking & Access"],
    relatedMallSlug: "glorietta",
    publishedAt: "2026-07-15T09:00:00Z",
  },
  {
    slug: "hours-ayala-malls-manila-bay",
    title: "What Time Does Ayala Malls Manila Bay Open?",
    shortAnswer:
      "Ayala Malls Manila Bay is open 10:00 AM to 9:00 PM on weekdays, and until 10:00 PM on weekends.",
    body: [
      "Store hours at Ayala Malls Manila Bay run from 10:00 AM to 9:00 PM Monday through Friday.",
      "On weekends, most stores stay open an extra hour, closing at 10:00 PM.",
    ],
    categoryTags: ["Hours & Visiting"],
    relatedMallSlug: "ayala-malls-manila-bay",
    publishedAt: "2026-07-16T09:00:00Z",
  },
  {
    slug: "getting-to-trinoma",
    title: "Getting to TriNoma by Train and Bus",
    shortAnswer:
      "TriNoma is directly connected to the MRT North Avenue Station, with several bus routes stopping at its main entrance.",
    body: [
      "TriNoma sits right beside MRT North Avenue Station, with a covered walkway linking the station to the mall's ground floor.",
      "Several city bus routes along EDSA also stop directly in front of the mall's main entrance.",
    ],
    categoryTags: ["Getting Here"],
    relatedMallSlug: "trinoma",
    publishedAt: "2026-07-17T09:00:00Z",
  },
  {
    slug: "parking-at-up-town-center",
    title: "Parking Guide for UP Town Center Visitors",
    shortAnswer:
      "UP Town Center has open-air and covered parking at PHP 30 for the first 3 hours, with entrances off Katipunan Avenue.",
    body: [
      "UP Town Center offers a mix of open-air and covered parking, with entrances accessible from Katipunan Avenue.",
      "Rates start at PHP 30 for the first 3 hours. The lot tends to fill up quickly on weekends, so early arrival is recommended.",
    ],
    categoryTags: ["Parking & Access", "Getting Here"],
    relatedMallSlug: "up-town-center",
    publishedAt: "2026-07-18T09:00:00Z",
  },
  {
    slug: "greenbelt-hours-and-holidays",
    title: "Greenbelt Hours and Holiday Schedule",
    shortAnswer:
      "Greenbelt is open 10:00 AM to 9:00 PM on weekdays and until 10:00 PM on weekends, with extended hours on select holidays.",
    body: [
      "Greenbelt's regular hours run from 10:00 AM to 9:00 PM on weekdays, extending to 10:00 PM on weekends.",
      "During major holidays, individual stores may extend their hours further — check with specific tenants for holiday schedules.",
    ],
    categoryTags: ["Hours & Visiting"],
    relatedMallSlug: "greenbelt",
    publishedAt: "2026-07-19T09:00:00Z",
  },
  {
    slug: "plan-visit-with-kids",
    title: "How to Plan a Mall Visit with Kids",
    shortAnswer:
      "Bring snacks, plan around nap times, and check ahead for stroller-friendly entrances and nursing rooms.",
    body: [
      "A smooth mall visit with kids starts with timing — plan around nap schedules and bring snacks for the ride.",
      "Most Ayala Malls locations have stroller-friendly entrances and nursing rooms; check the mall's Quick Facts before you go.",
    ],
    categoryTags: ["General Guide", "Events & Promos"],
    relatedMallSlug: null,
    publishedAt: "2026-07-20T09:00:00Z",
  },
  {
    slug: "dining-shopping-deals",
    title: "A Guide to Dining and Shopping Deals at Ayala Malls",
    shortAnswer:
      "Ayala Malls rotates dining and retail promotions seasonally — check each mall's page for what's currently running.",
    body: [
      "Dining and retail promotions across Ayala Malls change seasonally, from holiday markdowns to restaurant tasting menus.",
      "The best way to catch a current deal is to check the specific mall's page, since promotions vary by location.",
    ],
    categoryTags: ["Shopping & Dining", "General Guide"],
    relatedMallSlug: null,
    publishedAt: "2026-07-21T09:00:00Z",
  },
];
```

- [ ] **Step 2: Write the validation tests**

```typescript
// tests/unit/seedData.test.ts
// ...(existing "seed data" describe block for MALLS_SEED/STORES_SEED unchanged above)...
import { ARTICLES_SEED } from "@/scripts/seed-data";

const VALID_ARTICLE_TAGS = [
  "Parking & Access",
  "Getting Here",
  "Hours & Visiting",
  "Events & Promos",
  "Shopping & Dining",
  "General Guide",
] as const;

describe("article seed data", () => {
  it("defines exactly 7 articles with unique slugs", () => {
    expect(ARTICLES_SEED).toHaveLength(7);
    const slugs = ARTICLES_SEED.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has exactly 5 mall-linked articles and 2 general guides", () => {
    const linked = ARTICLES_SEED.filter(
      (article) => article.relatedMallSlug !== null
    );
    const general = ARTICLES_SEED.filter(
      (article) => article.relatedMallSlug === null
    );
    expect(linked).toHaveLength(5);
    expect(general).toHaveLength(2);
  });

  it("references only existing malls when relatedMallSlug is set", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const article of ARTICLES_SEED) {
      if (article.relatedMallSlug !== null) {
        expect(mallSlugs.has(article.relatedMallSlug)).toBe(true);
      }
    }
  });

  it("uses only the six documented category tags, at least one each", () => {
    for (const article of ARTICLES_SEED) {
      expect(article.categoryTags.length).toBeGreaterThanOrEqual(1);
      for (const tag of article.categoryTags) {
        expect(VALID_ARTICLE_TAGS).toContain(tag);
      }
    }
  });

  it("spans every category tag across the whole seed set", () => {
    const tags = new Set(ARTICLES_SEED.flatMap((article) => article.categoryTags));
    for (const tag of VALID_ARTICLE_TAGS) {
      expect(tags.has(tag)).toBe(true);
    }
  });

  it("gives every article a non-empty body", () => {
    for (const article of ARTICLES_SEED) {
      expect(article.body.length).toBeGreaterThan(0);
    }
  });
});
```

Note: `MALLS_SEED` is already imported at the top of `tests/unit/seedData.test.ts` from the existing Core Directories test — reuse that import, don't add a duplicate.

- [ ] **Step 3: Run the tests to verify they pass**

Run: `npm test -- seedData`
Expected: all tests in both the existing "seed data" block and the new "article seed data" block pass.

- [ ] **Step 4: Commit**

```bash
git add scripts/seed-data.ts tests/unit/seedData.test.ts
git commit -m "feat: add Articles + Search seed data and validation tests"
```

---

### Task 3: Seed script extension (writes article content)

**Files:**
- Modify: `scripts/seed.ts`

**Interfaces:**
- Consumes: `ARTICLES_SEED` from Task 2, `mallIdBySlug` map already built earlier in `seed()` from the mall-seeding loop.
- Produces: 7 `article` documents in the real Sanity dataset, with deterministic `_id`s (`article.<slug>`), idempotent via `createOrReplace`.

- [ ] **Step 1: Import the article seed data**

```typescript
// scripts/seed.ts
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED } from "./seed-data";
```

- [ ] **Step 2: Add the article-seeding loop**

Add this inside `seed()`, after the existing stores loop and before the final `console.log("Done. ...")` line:

```typescript
  for (const article of ARTICLES_SEED) {
    const id = `article.${article.slug}`;
    const relatedMalls = article.relatedMallSlug
      ? [
          {
            _type: "reference" as const,
            _ref: mallIdBySlug.get(article.relatedMallSlug),
            _key: `${article.slug}-related-mall`,
          },
        ]
      : [];

    if (article.relatedMallSlug && !mallIdBySlug.get(article.relatedMallSlug)) {
      throw new Error(
        `No seeded mall found for slug "${article.relatedMallSlug}"`
      );
    }

    await writeClient.createOrReplace({
      _id: id,
      _type: "article",
      title: article.title,
      slug: { _type: "slug", current: article.slug },
      shortAnswer: [
        {
          _type: "block",
          _key: `${article.slug}-short-answer`,
          style: "normal",
          children: [
            {
              _type: "span",
              _key: `${article.slug}-short-answer-span`,
              text: article.shortAnswer,
            },
          ],
        },
      ],
      body: article.body.map((paragraph, index) => ({
        _type: "block",
        _key: `${article.slug}-body-${index}`,
        style: "normal",
        children: [
          {
            _type: "span",
            _key: `${article.slug}-body-${index}-span`,
            text: paragraph,
          },
        ],
      })),
      categoryTags: article.categoryTags,
      relatedMalls,
      publishedAt: article.publishedAt,
      status: "Published",
    });
    console.log(`Seeded article: ${article.title}`);
  }
```

Also update the final summary log line:

```typescript
  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls, ${STORES_SEED.length} stores, and ${ARTICLES_SEED.length} articles.`
  );
```

- [ ] **Step 3: Run the seed script against the real project**

Run: `npm run seed`
Expected: existing mall/store lines, then 7 "Seeded article: ..." lines, then "Done. Seeded 5 malls, 35 stores, and 7 articles."

- [ ] **Step 4: Verify in Studio**

Run: `npm run dev`, open `http://localhost:3000/studio`.
Expected: 7 Article documents visible, all with Status "Published", 5 with a Related Mall set.

- [ ] **Step 5: Commit**

```bash
git add scripts/seed.ts
git commit -m "feat: extend Sanity seed script with Article content"
```

---

### Task 4: Article queries and Related Guides ranking

**Files:**
- Modify: `sanity/lib/queries.ts`
- Modify: `tests/unit/queries.test.ts`

**Interfaces:**
- Consumes: `safeFetch` from `sanity/lib/fetch.ts`, `PortableTextBlock` type already exported from `sanity/lib/queries.ts`.
- Produces: `Article` type, `getArticles(): Promise<Article[]>`, `getArticleBySlug(slug: string): Promise<Article | null>`, `getRelatedArticles(article: Pick<Article, "_id" | "categoryTags">, all: Article[], limit?: number): Article[]` — all consumed by Tasks 6 and 7.

- [ ] **Step 1: Add the Article type, projection, and fetch functions**

```typescript
// sanity/lib/queries.ts
// ...(add below the existing Mall/Store types, queries, and getStores())...

export type Article = {
  _id: string;
  title: string;
  slug: string;
  shortAnswer: PortableTextBlock[];
  body: PortableTextBlock[];
  categoryTags: string[];
  relatedMalls: { slug: string; name: string }[];
  publishedAt: string;
};

const ARTICLE_PROJECTION = `{
  "_id": _id,
  title,
  "slug": slug.current,
  shortAnswer,
  body,
  categoryTags,
  "relatedMalls": relatedMalls[]->{ "slug": slug.current, name },
  publishedAt
}`;

const GET_ARTICLES_QUERY = `*[_type == "article" && status == "Published"] | order(publishedAt desc) ${ARTICLE_PROJECTION}`;

const GET_ARTICLE_BY_SLUG_QUERY = `*[_type == "article" && status == "Published" && slug.current == $slug][0] ${ARTICLE_PROJECTION}`;

export async function getArticles(): Promise<Article[]> {
  return safeFetch<Article[]>(GET_ARTICLES_QUERY, {}, []);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return safeFetch<Article | null>(GET_ARTICLE_BY_SLUG_QUERY, { slug }, null);
}

export function getRelatedArticles(
  article: Pick<Article, "_id" | "categoryTags">,
  all: Article[],
  limit = 3
): Article[] {
  const others = all.filter((candidate) => candidate._id !== article._id);
  const tagSet = new Set(article.categoryTags);
  const shareTag = others.filter((candidate) =>
    candidate.categoryTags.some((tag) => tagSet.has(tag))
  );
  const rest = others.filter((candidate) => !shareTag.includes(candidate));
  return [...shareTag, ...rest].slice(0, limit);
}
```

- [ ] **Step 2: Write the query tests**

```typescript
// tests/unit/queries.test.ts
// ...(existing "Core Directories queries" describe block unchanged above)...
import {
  getMalls,
  getMallBySlug,
  getStores,
  getArticles,
  getArticleBySlug,
  getRelatedArticles,
  type Article,
} from "@/sanity/lib/queries";

describe("Article queries", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("getArticles returns the fetched article list", async () => {
    const articles = [{ _id: "1", title: "Where Can I Park at Glorietta?" }];
    fetchMock.mockResolvedValueOnce(articles);
    await expect(getArticles()).resolves.toEqual(articles);
  });

  it("getArticles falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getArticles()).resolves.toEqual([]);
  });

  it("getArticleBySlug passes the slug as a query param and returns the match", async () => {
    const article = { _id: "1", title: "Where Can I Park at Glorietta?", slug: "parking-at-glorietta" };
    fetchMock.mockResolvedValueOnce(article);
    await expect(getArticleBySlug("parking-at-glorietta")).resolves.toEqual(article);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      slug: "parking-at-glorietta",
    });
  });

  it("getArticleBySlug falls back to null when no article matches", async () => {
    fetchMock.mockResolvedValueOnce(null);
    await expect(getArticleBySlug("nope")).resolves.toBeNull();
  });
});

describe("getRelatedArticles", () => {
  function makeArticle(overrides: Partial<Article>): Article {
    return {
      _id: "id",
      title: "title",
      slug: "slug",
      shortAnswer: [],
      body: [],
      categoryTags: [],
      relatedMalls: [],
      publishedAt: "2026-07-15T09:00:00Z",
      ...overrides,
    };
  }

  it("excludes the current article", () => {
    const current = makeArticle({ _id: "1", categoryTags: ["Parking & Access"] });
    const other = makeArticle({ _id: "2", categoryTags: ["Parking & Access"] });
    const related = getRelatedArticles(current, [current, other]);
    expect(related.map((a) => a._id)).toEqual(["2"]);
  });

  it("ranks shared-tag articles above non-matching articles", () => {
    const current = makeArticle({ _id: "1", categoryTags: ["Parking & Access"] });
    const noMatch = makeArticle({ _id: "2", categoryTags: ["General Guide"], publishedAt: "2026-07-20T09:00:00Z" });
    const sharedTag = makeArticle({ _id: "3", categoryTags: ["Parking & Access"], publishedAt: "2026-07-10T09:00:00Z" });
    const related = getRelatedArticles(current, [current, noMatch, sharedTag]);
    expect(related.map((a) => a._id)).toEqual(["3", "2"]);
  });

  it("caps results at the given limit", () => {
    const current = makeArticle({ _id: "1", categoryTags: ["Parking & Access"] });
    const others = Array.from({ length: 5 }, (_, i) =>
      makeArticle({ _id: `${i + 2}`, categoryTags: ["Parking & Access"] })
    );
    const related = getRelatedArticles(current, [current, ...others], 3);
    expect(related).toHaveLength(3);
  });
});
```

- [ ] **Step 3: Run the tests to verify they pass**

Run: `npm test -- queries`
Expected: all tests in "Core Directories queries", "Article queries", and "getRelatedArticles" pass.

- [ ] **Step 4: Commit**

```bash
git add sanity/lib/queries.ts tests/unit/queries.test.ts
git commit -m "feat: add Article queries and Related Guides ranking"
```

---

### Task 5: Search queries and ranking

**Files:**
- Modify: `sanity/lib/queries.ts`
- Modify: `tests/unit/queries.test.ts`

**Interfaces:**
- Consumes: `Mall`, `Store`, `Article`, `MALL_PROJECTION`, `ARTICLE_PROJECTION`, `safeFetch` — all already in the file from earlier tasks.
- Produces: `SearchResults` type and `getSearchResults(query: string): Promise<SearchResults>`, consumed by Task 9.

- [ ] **Step 1: Add the search queries, ranking helpers, and `getSearchResults`**

```typescript
// sanity/lib/queries.ts
// ...(add below getRelatedArticles)...

export type SearchResults = {
  malls: Mall[];
  stores: Store[];
  articles: Article[];
};

const SEARCH_RESULT_LIMIT = 5;

const SEARCH_MALLS_QUERY = `*[_type == "mall" && status == "Published" && (name match $q || location match $q)] ${MALL_PROJECTION}`;

const SEARCH_STORES_QUERY = `*[_type == "store" && status == "Published" && (name match $q || category match $q)] {
  _id,
  name,
  category,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  floorLocation
}`;

const SEARCH_ARTICLES_QUERY = `*[_type == "article" && status == "Published" && (title match $q || count(categoryTags[@ match $q]) > 0)] ${ARTICLE_PROJECTION}`;

function rankByFields(primary: string, secondary: string[], query: string): number {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedPrimary = primary.toLowerCase();

  if (normalizedPrimary === normalizedQuery || normalizedPrimary.startsWith(normalizedQuery)) {
    return 0;
  }
  if (normalizedPrimary.includes(normalizedQuery)) {
    return 1;
  }
  if (secondary.some((field) => field.toLowerCase().includes(normalizedQuery))) {
    return 2;
  }
  return 3;
}

function rankAndCap<T>(items: T[], rank: (item: T) => number, limit: number): T[] {
  return [...items].sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}

export async function getSearchResults(query: string): Promise<SearchResults> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { malls: [], stores: [], articles: [] };
  }

  const wildcard = `*${trimmed}*`;
  const [malls, stores, articles] = await Promise.all([
    safeFetch<Mall[]>(SEARCH_MALLS_QUERY, { q: wildcard }, []),
    safeFetch<Store[]>(SEARCH_STORES_QUERY, { q: wildcard }, []),
    safeFetch<Article[]>(SEARCH_ARTICLES_QUERY, { q: wildcard }, []),
  ]);

  return {
    malls: rankAndCap(
      malls,
      (mall) => rankByFields(mall.name, [mall.location], trimmed),
      SEARCH_RESULT_LIMIT
    ),
    stores: rankAndCap(
      stores,
      (store) => rankByFields(store.name, [store.category], trimmed),
      SEARCH_RESULT_LIMIT
    ),
    articles: rankAndCap(
      articles,
      (article) => rankByFields(article.title, article.categoryTags, trimmed),
      SEARCH_RESULT_LIMIT
    ),
  };
}
```

- [ ] **Step 2: Write the search ranking tests**

```typescript
// tests/unit/queries.test.ts
// ...(add below the "getRelatedArticles" describe block)...
import { getSearchResults } from "@/sanity/lib/queries";

describe("getSearchResults", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("returns empty groups for a blank query without fetching", async () => {
    const results = await getSearchResults("   ");
    expect(results).toEqual({ malls: [], stores: [], articles: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ranks a prefix match above a substring match within a group", async () => {
    const substringMatch = { _id: "1", name: "Ayala Malls Glorietta Wing", location: "Makati City" };
    const prefixMatch = { _id: "2", name: "Glorietta", location: "Makati City" };
    fetchMock.mockResolvedValueOnce([substringMatch, prefixMatch]); // malls
    fetchMock.mockResolvedValueOnce([]); // stores
    fetchMock.mockResolvedValueOnce([]); // articles

    const results = await getSearchResults("Glorietta");
    expect(results.malls.map((m) => m._id)).toEqual(["2", "1"]);
  });

  it("caps each group at 5 results", async () => {
    const manyMalls = Array.from({ length: 8 }, (_, i) => ({
      _id: `${i}`,
      name: `Mall ${i}`,
      location: "Somewhere",
    }));
    fetchMock.mockResolvedValueOnce(manyMalls);
    fetchMock.mockResolvedValueOnce([]);
    fetchMock.mockResolvedValueOnce([]);

    const results = await getSearchResults("Mall");
    expect(results.malls).toHaveLength(5);
  });

  it("groups malls, stores, and articles from the three parallel queries", async () => {
    fetchMock.mockResolvedValueOnce([{ _id: "m1", name: "Glorietta", location: "Makati City" }]);
    fetchMock.mockResolvedValueOnce([{ _id: "s1", name: "Rustan's", category: "Retail" }]);
    fetchMock.mockResolvedValueOnce([{ _id: "a1", title: "Where Can I Park at Glorietta?", categoryTags: [] }]);

    const results = await getSearchResults("Glorietta");
    expect(results.malls).toHaveLength(1);
    expect(results.stores).toHaveLength(1);
    expect(results.articles).toHaveLength(1);
  });
});
```

- [ ] **Step 3: Run the tests to verify they pass**

Run: `npm test -- queries`
Expected: all tests pass, including the new "getSearchResults" block.

- [ ] **Step 4: Commit**

```bash
git add sanity/lib/queries.ts tests/unit/queries.test.ts
git commit -m "feat: add cross-content search query and relevance ranking"
```

---

### Task 6: Articles Hub

**Files:**
- Create: `components/articles/ArticleCard.tsx`
- Modify: `app/(site)/articles/page.tsx`
- Test: `tests/unit/ArticlesPage.test.tsx`

**Interfaces:**
- Consumes: `getArticles()` from Task 4, `renderPlainText` from `components/shared/PortableText.tsx`.
- Produces: `ArticleCard` component consumed only by this page.

- [ ] **Step 1: Write the ArticleCard component**

```typescript
// components/articles/ArticleCard.tsx
import Link from "next/link";
import type { Article } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type ArticleCardProps = {
  article: Pick<Article, "_id" | "slug" | "title" | "shortAnswer">;
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{article.title}</h3>
      <p className="text-sm text-slate-600">{renderPlainText(article.shortAnswer)}</p>
      <Link
        href={`/articles/${article.slug}`}
        className="mt-2 inline-block text-sm underline"
      >
        Read the guide →
      </Link>
    </li>
  );
}
```

- [ ] **Step 2: Write the Articles Hub page**

```typescript
// app/(site)/articles/page.tsx
import { getArticles } from "@/sanity/lib/queries";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { renderPlainText } from "@/components/shared/PortableText";
import Link from "next/link";

export default async function ArticlesPage() {
  const articles = await getArticles();

  if (articles.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Articles</h1>
        <p data-testid="articles-hub-empty-state" className="mt-2 text-slate-600">
          Guides are on the way — check back soon.
        </p>
      </section>
    );
  }

  const [featured, ...rest] = articles;

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    hasPart: articles.map((article) => ({
      "@type": "Article",
      headline: article.title,
      url: `/articles/${article.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
      />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Articles</h1>

        <div className="mt-6 rounded-lg border border-slate-200 p-6">
          <h2 className="text-xl font-semibold">{featured.title}</h2>
          <p className="mt-2 text-slate-600">{renderPlainText(featured.shortAnswer)}</p>
          <Link
            href={`/articles/${featured.slug}`}
            className="mt-3 inline-block text-sm underline"
          >
            Read the guide →
          </Link>
        </div>

        {rest.length > 0 && (
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {rest.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
```

- [ ] **Step 3: Write the page tests**

```typescript
// tests/unit/ArticlesPage.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Article } from "@/sanity/lib/queries";

const getArticlesMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getArticles: (...args: unknown[]) => getArticlesMock(...args),
}));

import ArticlesPage from "@/app/(site)/articles/page";

const ARTICLES: Article[] = [
  {
    _id: "1",
    title: "A Guide to Dining and Shopping Deals at Ayala Malls",
    slug: "dining-shopping-deals",
    shortAnswer: [{ _type: "block", children: [{ text: "Deals are updated every quarter." }] }],
    body: [],
    categoryTags: ["Shopping & Dining"],
    relatedMalls: [],
    publishedAt: "2026-07-21T09:00:00Z",
  },
  {
    _id: "2",
    title: "How to Plan a Mall Visit with Kids",
    slug: "plan-visit-with-kids",
    shortAnswer: [{ _type: "block", children: [{ text: "Bring snacks and plan for stroller access." }] }],
    body: [],
    categoryTags: ["General Guide"],
    relatedMalls: [],
    publishedAt: "2026-07-20T09:00:00Z",
  },
];

describe("ArticlesPage", () => {
  beforeEach(() => {
    getArticlesMock.mockReset();
  });

  it("renders the first article as the featured card and the rest in a grid", async () => {
    getArticlesMock.mockResolvedValueOnce(ARTICLES);
    const page = await ArticlesPage();
    render(page);

    expect(
      screen.getByRole("heading", { name: "A Guide to Dining and Shopping Deals at Ayala Malls" })
    ).toBeInTheDocument();
    expect(screen.getByText("How to Plan a Mall Visit with Kids")).toBeInTheDocument();
  });

  it("renders the empty state when no articles are published", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    const page = await ArticlesPage();
    render(page);

    expect(screen.getByTestId("articles-hub-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- ArticlesPage`
Expected: both tests pass.

- [ ] **Step 5: Commit**

```bash
git add components/articles/ArticleCard.tsx "app/(site)/articles/page.tsx" tests/unit/ArticlesPage.test.tsx
git commit -m "feat: build real Articles Hub with focal card and grid"
```

---

### Task 7: Article Detail

**Files:**
- Create: `components/articles/ArticleBody.tsx`
- Create: `components/articles/RelatedGuides.tsx`
- Create: `app/(site)/articles/[slug]/page.tsx`
- Test: `tests/unit/ArticleDetailPage.test.tsx`

**Interfaces:**
- Consumes: `getArticleBySlug`, `getArticles`, `getRelatedArticles` from Task 4; `renderPlainText` from `components/shared/PortableText.tsx`; Next's `notFound()`.

- [ ] **Step 1: Write the ArticleBody component**

```typescript
// components/articles/ArticleBody.tsx
import type { PortableTextBlock } from "@/sanity/lib/queries";

export type ArticleBodyProps = {
  blocks: PortableTextBlock[];
};

export function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="mt-6 max-w-none space-y-4">
      {blocks.map((block, index) => (
        <p key={block._key ?? index}>
          {(block.children ?? []).map((child) => child.text).join("")}
        </p>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Write the RelatedGuides component**

```typescript
// components/articles/RelatedGuides.tsx
import Link from "next/link";
import type { Article } from "@/sanity/lib/queries";

export type RelatedGuidesProps = {
  articles: Pick<Article, "_id" | "slug" | "title">[];
};

export function RelatedGuides({ articles }: RelatedGuidesProps) {
  if (articles.length === 0) return null;

  return (
    <section aria-label="Related Guides" className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-lg font-semibold">Related Guides</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {articles.map((article) => (
          <li key={article._id}>
            <Link href={`/articles/${article.slug}`} className="underline">
              {article.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 3: Write the Article Detail page**

```typescript
// app/(site)/articles/[slug]/page.tsx
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getArticles,
  getRelatedArticles,
} from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { RelatedGuides } from "@/components/articles/RelatedGuides";
import Link from "next/link";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await getArticles();
  const related = getRelatedArticles(article, allArticles);

  const updatedDate = new Date(article.publishedAt).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: { "@type": "Organization", name: "Ayala Malls Editorial" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/articles" className="text-sm underline">
          ← All articles
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{article.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Ayala Malls Editorial · Updated {updatedDate}
        </p>
        <blockquote className="mt-6 border-l-4 border-slate-300 pl-4 text-lg font-medium text-slate-800">
          {renderPlainText(article.shortAnswer)}
        </blockquote>
        <ArticleBody blocks={article.body} />
        <RelatedGuides articles={related} />
      </article>
    </>
  );
}
```

- [ ] **Step 4: Write the page tests**

```typescript
// tests/unit/ArticleDetailPage.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Article } from "@/sanity/lib/queries";

const getArticleBySlugMock = vi.fn();
const getArticlesMock = vi.fn();

vi.mock("@/sanity/lib/queries", async () => {
  const actual = await vi.importActual<typeof import("@/sanity/lib/queries")>(
    "@/sanity/lib/queries"
  );
  return {
    ...actual,
    getArticleBySlug: (...args: unknown[]) => getArticleBySlugMock(...args),
    getArticles: (...args: unknown[]) => getArticlesMock(...args),
  };
});

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

import ArticleDetailPage from "@/app/(site)/articles/[slug]/page";

const PARKING_ARTICLE: Article = {
  _id: "1",
  title: "Where Can I Park at Glorietta?",
  slug: "parking-at-glorietta",
  shortAnswer: [
    { _type: "block", children: [{ text: "Basement and rooftop parking, PHP 40 for the first 3 hours." }] },
  ],
  body: [
    { _type: "block", children: [{ text: "Glorietta offers basement and rooftop parking across its wings." }] },
    { _type: "block", children: [{ text: "Rates start at PHP 40 for the first 3 hours, with hourly rates after." }] },
  ],
  categoryTags: ["Parking & Access"],
  relatedMalls: [{ slug: "glorietta", name: "Glorietta" }],
  publishedAt: "2026-07-15T09:00:00Z",
};

const KIDS_ARTICLE: Article = {
  _id: "2",
  title: "How to Plan a Mall Visit with Kids",
  slug: "plan-visit-with-kids",
  shortAnswer: [{ _type: "block", children: [{ text: "Bring snacks and plan for stroller access." }] }],
  body: [],
  categoryTags: ["General Guide"],
  relatedMalls: [],
  publishedAt: "2026-07-20T09:00:00Z",
};

describe("ArticleDetailPage", () => {
  beforeEach(() => {
    getArticleBySlugMock.mockReset();
    getArticlesMock.mockReset();
  });

  it("renders the article's title, short answer, body, and related guides", async () => {
    getArticleBySlugMock.mockResolvedValueOnce(PARKING_ARTICLE);
    getArticlesMock.mockResolvedValueOnce([PARKING_ARTICLE, KIDS_ARTICLE]);

    const page = await ArticleDetailPage({
      params: Promise.resolve({ slug: "parking-at-glorietta" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Where Can I Park at Glorietta?" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Basement and rooftop parking, PHP 40 for the first 3 hours.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Rates start at PHP 40 for the first 3 hours, with hourly rates after.")
    ).toBeInTheDocument();
    expect(screen.getByText("How to Plan a Mall Visit with Kids")).toBeInTheDocument();
  });

  it("renders an Article JSON-LD schema with headline, dates, and author", async () => {
    getArticleBySlugMock.mockResolvedValueOnce(PARKING_ARTICLE);
    getArticlesMock.mockResolvedValueOnce([PARKING_ARTICLE]);

    const page = await ArticleDetailPage({
      params: Promise.resolve({ slug: "parking-at-glorietta" }),
    });
    render(page);

    const script = document.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const jsonLd = JSON.parse(script!.innerHTML);
    expect(jsonLd).toMatchObject({
      "@type": "Article",
      headline: "Where Can I Park at Glorietta?",
      datePublished: "2026-07-15T09:00:00Z",
      dateModified: "2026-07-15T09:00:00Z",
      author: { "@type": "Organization", name: "Ayala Malls Editorial" },
    });
  });

  it("calls notFound for an unpublished or missing slug", async () => {
    getArticleBySlugMock.mockResolvedValueOnce(null);

    await expect(
      ArticleDetailPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test -- ArticleDetailPage`
Expected: both tests pass.

- [ ] **Step 6: Commit**

```bash
git add components/articles/ArticleBody.tsx components/articles/RelatedGuides.tsx "app/(site)/articles/[slug]/page.tsx" tests/unit/ArticleDetailPage.test.tsx
git commit -m "feat: build Article Detail page with Related Guides"
```

---

### Task 8: Wire real articles into the Home page

**Files:**
- Modify: `app/(site)/page.tsx`
- Modify: `tests/unit/Home.test.tsx`

**Interfaces:**
- Consumes: `getArticles()` from Task 4, `renderPlainText` from `components/shared/PortableText.tsx`.

- [ ] **Step 1: Update the Home page to fetch real articles**

```typescript
// app/(site)/page.tsx
import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";
import { getArticles } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

// Event content type doesn't exist yet (sub-project 4).
// Home renders the documented empty state (FR-ALMI-001 A2) until then.
const UPCOMING_EVENTS: EventPreview[] = [];

export default async function HomePage() {
  const articles = await getArticles();
  const featuredArticles: ArticlePreview[] = articles.slice(0, 3).map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: renderPlainText(article.shortAnswer),
  }));

  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={featuredArticles} />
      <EventsStrip events={UPCOMING_EVENTS} />
    </>
  );
}
```

- [ ] **Step 2: Update the Home page tests for the new async data fetch**

```typescript
// tests/unit/Home.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Article } from "@/sanity/lib/queries";

const getArticlesMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getArticles: (...args: unknown[]) => getArticlesMock(...args),
}));

import HomePage from "@/app/(site)/page";

const ARTICLE: Article = {
  _id: "1",
  title: "Where Can I Park at Glorietta?",
  slug: "parking-at-glorietta",
  shortAnswer: [
    { _type: "block", children: [{ text: "Basement and rooftop parking, PHP 40 for the first 3 hours." }] },
  ],
  body: [],
  categoryTags: ["Parking & Access"],
  relatedMalls: [],
  publishedAt: "2026-07-15T09:00:00Z",
};

describe("HomePage", () => {
  beforeEach(() => {
    getArticlesMock.mockReset();
  });

  it("renders the hero headline", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    render(await HomePage());
    expect(
      screen.getByRole("heading", { name: "Find Your Mall, Plan Your Visit" })
    ).toBeInTheDocument();
  });

  it("renders all four quick-access tiles", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    render(await HomePage());
    expect(screen.getByRole("link", { name: /Malls/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Stores/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Events/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Plan Your Visit/ })
    ).toBeInTheDocument();
  });

  it("renders the articles empty state when no articles are published", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    render(await HomePage());
    expect(screen.getByTestId("articles-empty-state")).toBeInTheDocument();
  });

  it("renders real articles in the articles strip when published", async () => {
    getArticlesMock.mockResolvedValueOnce([ARTICLE]);
    render(await HomePage());
    expect(screen.getByText("Where Can I Park at Glorietta?")).toBeInTheDocument();
    expect(screen.queryByTestId("articles-empty-state")).not.toBeInTheDocument();
  });

  it("renders the events empty state when no events are published", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    render(await HomePage());
    expect(screen.getByTestId("events-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the tests to verify they pass**

Run: `npm test -- Home`
Expected: all 5 tests pass.

- [ ] **Step 4: Commit**

```bash
git add "app/(site)/page.tsx" tests/unit/Home.test.tsx
git commit -m "feat: wire real Articles data into the Home page strip"
```

---

### Task 9: Search Results page

**Files:**
- Create: `components/search/SuggestionChips.tsx`
- Create: `components/search/SearchResultsGroup.tsx`
- Modify: `components/home/Hero.tsx`
- Modify: `app/(site)/search/page.tsx`
- Test: `tests/unit/SearchPage.test.tsx`

**Interfaces:**
- Consumes: `getSearchResults` from Task 5.
- Produces: `SuggestionChips` (consumed by `Hero` and the Search page), `SearchResultsGroup` (consumed only by the Search page).

- [ ] **Step 1: Extract SuggestionChips as a shared component**

```typescript
// components/search/SuggestionChips.tsx
import Link from "next/link";

export const SUGGESTION_CHIPS = [
  "What time do the malls open?",
  "Where can I park at Glorietta?",
  "What events are happening this weekend?",
];

export type SuggestionChipsProps = {
  variant?: "light" | "dark";
};

export function SuggestionChips({ variant = "light" }: SuggestionChipsProps) {
  const chipClassName =
    variant === "dark"
      ? "rounded-full border border-white/40 px-3 py-1 text-sm"
      : "rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700";

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {SUGGESTION_CHIPS.map((chip) => (
        <Link key={chip} href={`/search?q=${encodeURIComponent(chip)}`} className={chipClassName}>
          {chip}
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Update Hero to use the shared component**

```typescript
// components/home/Hero.tsx
import { SuggestionChips } from "@/components/search/SuggestionChips";

export function Hero() {
  return (
    <section className="bg-slate-900 px-4 py-24 text-center text-white">
      <h1 className="text-3xl font-bold sm:text-5xl">
        Find Your Mall, Plan Your Visit
      </h1>

      <form
        action="/search"
        method="GET"
        role="search"
        className="mx-auto mt-8 flex max-w-xl gap-2"
      >
        <label htmlFor="search-input" className="sr-only">
          Ask a question about Ayala Malls
        </label>
        <input
          id="search-input"
          name="q"
          type="search"
          placeholder="Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?"
          className="w-full rounded-md px-4 py-3 text-slate-900"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-white px-4 py-3 font-medium text-slate-900"
        >
          Search
        </button>
      </form>

      <div className="mx-auto mt-4 max-w-xl">
        <SuggestionChips variant="dark" />
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Write the SearchResultsGroup component**

```typescript
// components/search/SearchResultsGroup.tsx
import Link from "next/link";

export type SearchResultItem = {
  key: string;
  label: string;
  href: string;
  meta?: string;
};

export type SearchResultsGroupProps = {
  title: string;
  items: SearchResultItem[];
};

export function SearchResultsGroup({ title, items }: SearchResultsGroupProps) {
  if (items.length === 0) return null;

  return (
    <section aria-label={title} className="mt-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.key} className="rounded-lg border border-slate-200 p-3">
            <Link href={item.href} className="font-medium underline">
              {item.label}
            </Link>
            {item.meta && <p className="text-sm text-slate-600">{item.meta}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 4: Write the Search Results page**

```typescript
// app/(site)/search/page.tsx
import type { Metadata } from "next";
import { getSearchResults } from "@/sanity/lib/queries";
import {
  SearchResultsGroup,
  type SearchResultItem,
} from "@/components/search/SearchResultsGroup";
import { SuggestionChips } from "@/components/search/SuggestionChips";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  if (!query) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Search</h1>
        <p className="mt-2 text-slate-600">
          Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?
        </p>
        <div className="mt-6">
          <SuggestionChips />
        </div>
      </section>
    );
  }

  const results = await getSearchResults(query);

  const mallItems: SearchResultItem[] = results.malls.map((mall) => ({
    key: mall._id,
    label: mall.name,
    href: `/malls/${mall.slug}`,
    meta: mall.location,
  }));
  const storeItems: SearchResultItem[] = results.stores.map((store) => ({
    key: store._id,
    label: store.name,
    href: `/stores?mall=${store.mallSlug}`,
    meta: `${store.category} · ${store.mallName}`,
  }));
  const articleItems: SearchResultItem[] = results.articles.map((article) => ({
    key: article._id,
    label: article.title,
    href: `/articles/${article.slug}`,
  }));

  const hasResults = mallItems.length + storeItems.length + articleItems.length > 0;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Search results for &quot;{query}&quot;</h1>

      {!hasResults ? (
        <div data-testid="search-empty-state" className="mt-8 text-center">
          <p className="text-slate-600">
            We could not find a match for that yet. Try a mall name, a store, or a full
            question like &quot;What time do the malls open?&quot;
          </p>
          <p className="mt-4 text-sm font-medium text-slate-700">Try asking</p>
          <div className="mt-2">
            <SuggestionChips />
          </div>
        </div>
      ) : (
        <>
          <SearchResultsGroup title="Malls" items={mallItems} />
          <SearchResultsGroup title="Stores" items={storeItems} />
          <SearchResultsGroup title="Articles" items={articleItems} />
        </>
      )}
    </section>
  );
}
```

- [ ] **Step 5: Write the page tests**

```typescript
// tests/unit/SearchPage.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { SearchResults } from "@/sanity/lib/queries";

const getSearchResultsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getSearchResults: (...args: unknown[]) => getSearchResultsMock(...args),
}));

import SearchPage from "@/app/(site)/search/page";

describe("SearchPage", () => {
  beforeEach(() => {
    getSearchResultsMock.mockReset();
  });

  it("renders the prompt and suggestion chips when there is no query", async () => {
    const page = await SearchPage({ searchParams: Promise.resolve({}) });
    render(page);

    expect(screen.getByRole("heading", { name: "Search" })).toBeInTheDocument();
    expect(getSearchResultsMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole("link", { name: "Where can I park at Glorietta?" })
    ).toBeInTheDocument();
  });

  it("renders results grouped by content type", async () => {
    const results: SearchResults = {
      malls: [
        {
          _id: "1",
          name: "Glorietta",
          slug: "glorietta",
          location: "Makati City",
          region: "Makati",
          weekdayHours: "",
          weekendHours: "",
          parkingSummary: [],
          geoCoordinates: null,
          heroImageUrl: null,
        },
      ],
      stores: [
        {
          _id: "s1",
          name: "Rustan's",
          category: "Retail",
          mallName: "Glorietta",
          mallSlug: "glorietta",
          floorLocation: null,
        },
      ],
      articles: [
        {
          _id: "a1",
          title: "Where Can I Park at Glorietta?",
          slug: "parking-at-glorietta",
          shortAnswer: [],
          body: [],
          categoryTags: ["Parking & Access"],
          relatedMalls: [],
          publishedAt: "2026-07-15T09:00:00Z",
        },
      ],
    };
    getSearchResultsMock.mockResolvedValueOnce(results);

    const page = await SearchPage({ searchParams: Promise.resolve({ q: "Glorietta" }) });
    render(page);

    expect(screen.getByRole("heading", { name: "Malls" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Stores" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Articles" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Glorietta" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Rustan's" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Where Can I Park at Glorietta?" })
    ).toBeInTheDocument();
  });

  it("renders the exact no-match empty state when every group is empty", async () => {
    getSearchResultsMock.mockResolvedValueOnce({ malls: [], stores: [], articles: [] });

    const page = await SearchPage({ searchParams: Promise.resolve({ q: "zzz-nonexistent" }) });
    render(page);

    expect(screen.getByTestId("search-empty-state")).toBeInTheDocument();
    expect(
      screen.getByText(/We could not find a match for that yet/)
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test -- SearchPage`
Expected: all 3 tests pass.

- [ ] **Step 7: Commit**

```bash
git add components/search/SuggestionChips.tsx components/search/SearchResultsGroup.tsx components/home/Hero.tsx "app/(site)/search/page.tsx" tests/unit/SearchPage.test.tsx
git commit -m "feat: build live Search Results page grouped by content type"
```

---

### Task 10: Header search icon

**Files:**
- Modify: `components/site/Header.tsx`
- Modify: `tests/unit/Header.test.tsx`

**Interfaces:**
- Produces: no new exports — `Header`'s props are unchanged; this adds internal UI state only.

- [ ] **Step 1: Add the search toggle and inline form to Header**

```typescript
// components/site/Header.tsx
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { NavLink } from "@/sanity/lib/queries";

export type HeaderProps = {
  logoText: string;
  navLinks: NavLink[];
};

const SCROLL_THRESHOLD = 8;

export function Header({ logoText, navLinks }: HeaderProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!isHomePage) return;

    function handleScroll() {
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const transparent = isHomePage && !scrolled;

  return (
    <header
      data-testid="site-header"
      data-variant={transparent ? "transparent" : "solid"}
      className={
        transparent
          ? "absolute top-0 left-0 right-0 z-40 bg-transparent text-white"
          : "sticky top-0 z-40 bg-white text-slate-900 shadow-sm"
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          {logoText}
        </Link>

        <nav className="hidden md:flex md:gap-6" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="border-b-2 border-transparent pb-1 hover:border-current"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={searchOpen}
            aria-controls="header-search-form"
            aria-label={searchOpen ? "Close search" : "Open search"}
            onClick={() => setSearchOpen((open) => !open)}
          >
            {searchOpen ? "Close search" : "Open search"}
          </button>

          <button
            type="button"
            className="md:hidden"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            {drawerOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form
          id="header-search-form"
          action="/search"
          method="GET"
          role="search"
          className="border-t border-slate-200 bg-white px-4 py-3 text-slate-900"
        >
          <label htmlFor="header-search-input" className="sr-only">
            Ask a question about Ayala Malls
          </label>
          <input
            id="header-search-input"
            name="q"
            type="search"
            placeholder="Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?"
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            className="mt-2 rounded-md bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Search
          </button>
        </form>
      )}

      {drawerOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="bg-white px-4 pb-4 text-slate-900 md:hidden"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-2"
              onClick={() => setDrawerOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
```

- [ ] **Step 2: Add the search toggle tests**

```typescript
// tests/unit/Header.test.tsx
// ...(existing tests unchanged above — append these)...

it("toggles the inline search form on the search button click", () => {
  render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
  expect(screen.queryByRole("search")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Open search" }));
  expect(screen.getByRole("search")).toBeInTheDocument();
  expect(
    screen.getByLabelText("Ask a question about Ayala Malls")
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Close search" }));
  expect(screen.queryByRole("search")).not.toBeInTheDocument();
});

it("submits the header search form to /search via GET", () => {
  render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
  fireEvent.click(screen.getByRole("button", { name: "Open search" }));

  const form = screen.getByRole("search");
  expect(form).toHaveAttribute("action", "/search");
  expect(form).toHaveAttribute("method", "GET");
});
```

- [ ] **Step 3: Run the tests to verify they pass**

Run: `npm test -- Header`
Expected: all tests, including the 2 new ones, pass.

- [ ] **Step 4: Commit**

```bash
git add components/site/Header.tsx tests/unit/Header.test.tsx
git commit -m "feat: add header search icon with inline search form"
```

---

### Task 11: Full test suite + e2e smoke tests

**Files:**
- Create: `tests/e2e/articles-search.spec.ts`

**Interfaces:**
- Consumes: seeded Sanity data from Task 3 (must have run `npm run seed` against the real project before this task's e2e tests can pass), the real Home/Header/Articles Hub/Article Detail/Search routes from Tasks 6-10.

- [ ] **Step 1: Run the full unit test suite**

Run: `npm test`
Expected: all tests pass, including every test file from Tasks 2, 4, 5, 6, 7, 8, 9, 10.

- [ ] **Step 2: Write the e2e smoke tests**

```typescript
// tests/e2e/articles-search.spec.ts
import { test, expect } from "@playwright/test";

test("articles hub lists articles and links to article detail with related guides", async ({
  page,
}) => {
  await page.goto("/articles");

  await expect(page.getByRole("heading", { name: "Articles" })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "A Guide to Dining and Shopping Deals at Ayala Malls",
    })
  ).toBeVisible();

  await page.getByRole("link", { name: /Where Can I Park at Glorietta/ }).click();
  await expect(page).toHaveURL(/\/articles\/parking-at-glorietta$/);
  await expect(
    page.getByRole("heading", { name: "Where Can I Park at Glorietta?" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "← All articles" })).toBeVisible();
});

test("searching from the home hero returns grouped results", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Ask a question about Ayala Malls").fill("Glorietta");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(/\/search\?q=Glorietta/);
  await expect(page.getByRole("heading", { name: "Malls" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Glorietta" })).toBeVisible();
});

test("a no-match search shows the documented empty state", async ({ page }) => {
  await page.goto("/search?q=zzzznonexistentquery");

  await expect(page.getByTestId("search-empty-state")).toBeVisible();
});

test("an unpublished or unknown article slug 404s", async ({ page }) => {
  const response = await page.goto("/articles/does-not-exist");
  expect(response?.status()).toBe(404);
});
```

- [ ] **Step 3: Run the e2e suite**

Run: `npm run test:e2e`
Expected: all 4 tests pass (requires `npm run seed` to have already populated the real Sanity dataset from Task 3).

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/articles-search.spec.ts
git commit -m "test: add e2e smoke test for Articles and Search"
```

---

### Task 12: Merge to main

**Files:** none (integration step only).

- [ ] **Step 1: Confirm the full suite is green**

Run: `npm test && npm run test:e2e`
Expected: all unit and e2e tests pass.

- [ ] **Step 2: Merge**

Use the superpowers:finishing-a-development-branch skill to decide how to integrate (direct merge to `main` vs. PR), matching how Foundation (sub-project 1/6) and Core Directories (sub-project 2/6) were merged.
