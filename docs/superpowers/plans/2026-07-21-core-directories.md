# Core Directories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Foundation's `/malls` and `/stores` "coming soon" stubs with a real Malls Directory, Mall Page, and Stores Directory backed by a real Sanity dataset (FR-ALMI-003, FR-ALMI-004, FR-ALMI-005).

**Architecture:** Two new Sanity document schemas (`mall`, `store`) seeded via a one-off write-client script into project `eaioujau` / dataset `production`. Three new/updated query functions (`getMalls`, `getMallBySlug`, `getStores`) follow Foundation's `safeFetch` never-throw contract. Each route is a Server Component that fetches once and hands data to a `"use client"` component that does search/filter client-side and syncs filter state to the URL.

**Tech Stack:** Next.js 15 (App Router), Sanity v3 + `next-sanity`, `@sanity/client` (write, dev-only), `tsx` (dev-only, to run the seed script), Vitest + React Testing Library, Playwright.

## Global Constraints

- Sanity project ID `eaioujau`, dataset `production` — real project, not Foundation's placeholder. Already set in `.env.local`.
- `SANITY_WRITE_TOKEN` is server-side only — never prefix with `NEXT_PUBLIC_`, never commit it (`.env*.local` is already gitignored).
- Seed exactly 5 malls — Glorietta, Greenbelt, TriNoma, UP Town Center, Ayala Malls Manila Bay — spanning regions Makati / Quezon City / Diliman / Manila Bay.
- Seed 7 stores per mall (35 total) across Dining / Retail / Services / Entertainment, each referencing its mall.
- Mall schema includes the full PRD Appendix B.1 field set now (including `parkingSummary`, `geoCoordinates`), even though Parking/Getting Here pages aren't built until a later sub-project.
- No MappedIn integration — Stores Directory always shows the static landmark-fallback note (FR-ALMI-005 A2), never a runtime availability check.
- Mall Page's events preview renders only its documented empty state — no Event content type exists yet.
- List filtering: fetch the full list server-side once; filter/search client-side; sync filter state to the URL via `router.push` (both Malls Directory and Stores Directory, per the approved design spec).
- Only `page.tsx`/`layout.tsx` files call `sanity/lib/queries.ts` — every other component is presentational, receiving data as props (Foundation's existing data-flow rule).
- Mall switcher (`MallSwitcher`) is built as a standalone, reusable component for reuse by FAQs/Parking/Getting Here later.

---

### Task 1: Mall & Store Sanity schemas

**Files:**
- Create: `sanity/schemaTypes/mall.ts`
- Create: `sanity/schemaTypes/store.ts`
- Modify: `sanity/schemaTypes/index.ts`

**Interfaces:**
- Produces: schema type names `"mall"` and `"store"`, registered in the Studio schema, with the field names used by every later task's GROQ queries: mall — `name`, `slug` (Sanity `slug` type), `location`, `region`, `weekdayHours`, `weekendHours`, `parkingSummary` (Portable Text array), `geoCoordinates` (geopoint), `heroImage` (image, optional), `status`. store — `name`, `category`, `mall` (reference), `floorLocation` (optional), `mappedinId` (optional), `status`.

- [ ] **Step 1: Write the Mall schema**

```typescript
// sanity/schemaTypes/mall.ts
import { defineField, defineType } from "sanity";

export const REGION_OPTIONS = [
  "Makati",
  "Quezon City",
  "Diliman",
  "Manila Bay",
] as const;

export const MALL_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const mall = defineType({
  name: "mall",
  title: "Mall",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      description: "City / area description.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "region",
      title: "Region",
      type: "string",
      options: { list: [...REGION_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "weekdayHours",
      title: "Weekday Hours",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "weekendHours",
      title: "Weekend Hours",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "parkingSummary",
      title: "Parking Summary",
      type: "array",
      of: [{ type: "block" }],
      description: "Short answer block for the Parking page.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "geoCoordinates",
      title: "Geo Coordinates",
      type: "geopoint",
      description: "Required for the map embed on the Getting Here page.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "heroImage",
      title: "Hero Image",
      type: "image",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...MALL_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "location" },
  },
});
```

- [ ] **Step 2: Write the Store schema**

```typescript
// sanity/schemaTypes/store.ts
import { defineField, defineType } from "sanity";

export const STORE_CATEGORY_OPTIONS = [
  "Dining",
  "Retail",
  "Services",
  "Entertainment",
] as const;

export const STORE_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const store = defineType({
  name: "store",
  title: "Store",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: { list: [...STORE_CATEGORY_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mall",
      title: "Mall",
      type: "reference",
      to: [{ type: "mall" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "floorLocation",
      title: "Floor / Location",
      type: "string",
    }),
    defineField({
      name: "mappedinId",
      title: "MappedIn Store ID",
      type: "string",
      description: "MappedIn store identifier for indoor navigation context.",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...STORE_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "category" },
  },
});
```

- [ ] **Step 3: Register both schemas**

```typescript
// sanity/schemaTypes/index.ts
import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store],
};
```

- [ ] **Step 4: Type-check and visually verify in Studio**

Run: `npx tsc --noEmit`
Expected: no errors.

Run: `npm run dev`, open `http://localhost:3000/studio`.
Expected: "Mall" and "Store" document types appear in the Studio sidebar; creating one of each and filling required fields saves without validation errors.

- [ ] **Step 5: Commit**

```bash
git add sanity/schemaTypes/mall.ts sanity/schemaTypes/store.ts sanity/schemaTypes/index.ts
git commit -m "feat: add Mall and Store Sanity schemas"
```

---

### Task 2: Seed data + validation tests

**Files:**
- Create: `scripts/seed-data.ts`
- Test: `tests/unit/seedData.test.ts`

**Interfaces:**
- Produces: `MallSeed`, `StoreSeed` types; `MALLS_SEED: MallSeed[]`, `STORES_SEED: StoreSeed[]` — consumed by Task 3's `scripts/seed.ts`.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/unit/seedData.test.ts
import { describe, it, expect } from "vitest";
import { MALLS_SEED, STORES_SEED } from "@/scripts/seed-data";

const VALID_CATEGORIES = ["Dining", "Retail", "Services", "Entertainment"];

describe("seed data", () => {
  it("defines exactly 5 malls with unique slugs", () => {
    expect(MALLS_SEED).toHaveLength(5);
    const slugs = MALLS_SEED.map((mall) => mall.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("defines between 6 and 8 stores per mall", () => {
    for (const mall of MALLS_SEED) {
      const count = STORES_SEED.filter(
        (store) => store.mallSlug === mall.slug
      ).length;
      expect(count).toBeGreaterThanOrEqual(6);
      expect(count).toBeLessThanOrEqual(8);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const store of STORES_SEED) {
      expect(mallSlugs.has(store.mallSlug)).toBe(true);
    }
  });

  it("uses only the four documented store categories", () => {
    for (const store of STORES_SEED) {
      expect(VALID_CATEGORIES).toContain(store.category);
    }
  });

  it("spans every category across the whole seed set", () => {
    const categories = new Set(STORES_SEED.map((store) => store.category));
    for (const category of VALID_CATEGORIES) {
      expect(categories.has(category)).toBe(true);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/seedData.test.ts`
Expected: FAIL with "Cannot find module '@/scripts/seed-data'" (or similar).

- [ ] **Step 3: Write the seed data**

```typescript
// scripts/seed-data.ts
export type MallSeed = {
  slug: string;
  name: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: string;
  geoCoordinates: { lat: number; lng: number };
};

export type StoreSeed = {
  name: string;
  category: "Dining" | "Retail" | "Services" | "Entertainment";
  mallSlug: string;
  floorLocation: string;
};

export const MALLS_SEED: MallSeed[] = [
  {
    slug: "glorietta",
    name: "Glorietta",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary:
      "Basement and rooftop parking available, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  },
  {
    slug: "greenbelt",
    name: "Greenbelt",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary:
      "Multi-level parking across Greenbelt 1-5, PHP 50 for the first 3 hours.",
    geoCoordinates: { lat: 14.5537, lng: 121.0192 },
  },
  {
    slug: "trinoma",
    name: "TriNoma",
    location: "Quezon City",
    region: "Quezon City",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: "Covered multi-level parking, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.6547, lng: 121.0322 },
  },
  {
    slug: "up-town-center",
    name: "UP Town Center",
    location: "Diliman, Quezon City",
    region: "Diliman",
    weekdayHours: "10:00 AM – 10:00 PM",
    weekendHours: "10:00 AM – 11:00 PM",
    parkingSummary: "Open-air and covered parking, PHP 30 for the first 3 hours.",
    geoCoordinates: { lat: 14.6548, lng: 121.0645 },
  },
  {
    slug: "ayala-malls-manila-bay",
    name: "Ayala Malls Manila Bay",
    location: "Parañaque City",
    region: "Manila Bay",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: "Ample on-site parking, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.5241, lng: 120.9878 },
  },
];

export const STORES_SEED: StoreSeed[] = [
  // Glorietta
  { name: "Cibo", category: "Dining", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "Ramen Nagi", category: "Dining", mallSlug: "glorietta", floorLocation: "Level 2" },
  { name: "Rustan's Department Store", category: "Retail", mallSlug: "glorietta", floorLocation: "Level 1-2" },
  { name: "Fully Booked", category: "Retail", mallSlug: "glorietta", floorLocation: "Level 2" },
  { name: "BPI Branch", category: "Services", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "The Generics Pharmacy", category: "Services", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "Ayala Cinemas Glorietta", category: "Entertainment", mallSlug: "glorietta", floorLocation: "Level 3" },
  // Greenbelt
  { name: "Wildflour Cafe", category: "Dining", mallSlug: "greenbelt", floorLocation: "Greenbelt 2" },
  { name: "Locavore", category: "Dining", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "Kultura Filipino", category: "Retail", mallSlug: "greenbelt", floorLocation: "Greenbelt 5" },
  { name: "Undercover Colon", category: "Retail", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "BDO Branch", category: "Services", mallSlug: "greenbelt", floorLocation: "Greenbelt 1" },
  { name: "Salon De Manila", category: "Services", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "Greenbelt Chapel Grounds", category: "Entertainment", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  // TriNoma
  { name: "Conti's", category: "Dining", mallSlug: "trinoma", floorLocation: "Level 1" },
  { name: "Ramen Yushoken", category: "Dining", mallSlug: "trinoma", floorLocation: "Level 3" },
  { name: "SM Department Store", category: "Retail", mallSlug: "trinoma", floorLocation: "Level 1-2" },
  { name: "National Book Store", category: "Retail", mallSlug: "trinoma", floorLocation: "Level 2" },
  { name: "Metrobank Branch", category: "Services", mallSlug: "trinoma", floorLocation: "Level 1" },
  { name: "Physical Slimming Center", category: "Services", mallSlug: "trinoma", floorLocation: "Level 2" },
  { name: "SM Cinema TriNoma", category: "Entertainment", mallSlug: "trinoma", floorLocation: "Level 4" },
  // UP Town Center
  { name: "Yabu", category: "Dining", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "Coffee Bean & Tea Leaf", category: "Dining", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "Uniqlo", category: "Retail", mallSlug: "up-town-center", floorLocation: "Level 2" },
  { name: "Watsons", category: "Retail", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "UnionBank Branch", category: "Services", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "The Skin Store Clinic", category: "Services", mallSlug: "up-town-center", floorLocation: "Level 2" },
  { name: "Timezone", category: "Entertainment", mallSlug: "up-town-center", floorLocation: "Level 2" },
  // Ayala Malls Manila Bay
  { name: "Manam", category: "Dining", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "Tim Ho Wan", category: "Dining", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 2" },
  { name: "Landmark Department Store", category: "Retail", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1-2" },
  { name: "Toy Kingdom", category: "Retail", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 2" },
  { name: "Security Bank Branch", category: "Services", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "LBC Express", category: "Services", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "Ayala Cinemas Manila Bay", category: "Entertainment", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 3" },
];
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/seedData.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add scripts/seed-data.ts tests/unit/seedData.test.ts
git commit -m "feat: add Core Directories seed data"
```

---

### Task 3: Seed script (writes real Sanity content)

**Files:**
- Create: `scripts/seed.ts`
- Modify: `package.json`
- Modify: `.env.local.example`

**Interfaces:**
- Consumes: `MALLS_SEED`, `STORES_SEED` from Task 2's `scripts/seed-data.ts`.
- Produces: 5 `mall` documents and 35 `store` documents in the real Sanity dataset, with deterministic `_id`s (`mall.<slug>`, `store.<mallSlug>.<index>`) so re-running the script is idempotent (`createOrReplace`).

- [ ] **Step 1: Add write-client dependencies**

```bash
npm install --save-dev @sanity/client tsx
```

- [ ] **Step 2: Add the `seed` script to package.json**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "seed": "tsx scripts/seed.ts"
  }
}
```

- [ ] **Step 3: Document `SANITY_WRITE_TOKEN` in the example env file**

```bash
# .env.local.example
NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SANITY_WRITE_TOKEN=your-editor-write-token
```

- [ ] **Step 4: Write the seed script**

```typescript
// scripts/seed.ts
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";
import { MALLS_SEED, STORES_SEED } from "./seed-data";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;

  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvLocal();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION;
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !dataset || !apiVersion || !token) {
  throw new Error(
    "Missing one of NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, NEXT_PUBLIC_SANITY_API_VERSION, SANITY_WRITE_TOKEN in .env.local"
  );
}

const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

async function seed() {
  const mallIdBySlug = new Map<string, string>();

  for (const mall of MALLS_SEED) {
    const id = `mall.${mall.slug}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "mall",
      name: mall.name,
      slug: { _type: "slug", current: mall.slug },
      location: mall.location,
      region: mall.region,
      weekdayHours: mall.weekdayHours,
      weekendHours: mall.weekendHours,
      parkingSummary: [
        {
          _type: "block",
          _key: `${mall.slug}-parking`,
          style: "normal",
          children: [
            {
              _type: "span",
              _key: `${mall.slug}-parking-span`,
              text: mall.parkingSummary,
            },
          ],
        },
      ],
      geoCoordinates: {
        _type: "geopoint",
        lat: mall.geoCoordinates.lat,
        lng: mall.geoCoordinates.lng,
      },
      status: "Published",
    });
    mallIdBySlug.set(mall.slug, id);
    console.log(`Seeded mall: ${mall.name}`);
  }

  for (const [index, store] of STORES_SEED.entries()) {
    const mallId = mallIdBySlug.get(store.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${store.mallSlug}"`);
    }

    const id = `store.${store.mallSlug}.${index}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "store",
      name: store.name,
      category: store.category,
      mall: { _type: "reference", _ref: mallId },
      floorLocation: store.floorLocation,
      status: "Published",
    });
    console.log(`Seeded store: ${store.name} (${store.mallSlug})`);
  }

  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls and ${STORES_SEED.length} stores.`
  );
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
```

- [ ] **Step 5: Run the seed script against the real project**

Run: `npm run seed`
Expected: 5 "Seeded mall: ..." lines, 35 "Seeded store: ..." lines, then "Done. Seeded 5 malls and 35 stores."

- [ ] **Step 6: Verify in Studio**

Run: `npm run dev`, open `http://localhost:3000/studio`.
Expected: 5 Mall documents and 35 Store documents visible, all with Status "Published".

- [ ] **Step 7: Commit**

```bash
git add scripts/seed.ts package.json package-lock.json .env.local.example
git commit -m "feat: add Sanity seed script for malls and stores"
```

---

### Task 4: Mall and Store queries

**Files:**
- Modify: `sanity/lib/queries.ts`
- Test: `tests/unit/queries.test.ts`

**Interfaces:**
- Produces: `type PortableTextBlock`, `type Mall`, `type Store`, `getMalls(): Promise<Mall[]>`, `getMallBySlug(slug: string): Promise<Mall | null>`, `getStores(): Promise<Store[]>` — consumed by every route task below.

```typescript
export type Mall = {
  _id: string;
  name: string;
  slug: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: PortableTextBlock[];
  geoCoordinates: { lat: number; lng: number } | null;
  heroImageUrl: string | null;
};

export type Store = {
  _id: string;
  name: string;
  category: string;
  mallName: string;
  mallSlug: string;
  floorLocation: string | null;
};
```

- [ ] **Step 1: Write the failing tests**

```typescript
// tests/unit/queries.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const fetchMock = vi.fn();
vi.mock("@/sanity/lib/client", () => ({
  client: { fetch: (...args: unknown[]) => fetchMock(...args) },
}));

import { getMalls, getMallBySlug, getStores } from "@/sanity/lib/queries";

describe("Core Directories queries", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("getMalls returns the fetched mall list", async () => {
    const malls = [{ _id: "1", name: "Glorietta" }];
    fetchMock.mockResolvedValueOnce(malls);
    await expect(getMalls()).resolves.toEqual(malls);
  });

  it("getMalls falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getMalls()).resolves.toEqual([]);
  });

  it("getMallBySlug passes the slug as a query param and returns the match", async () => {
    const mall = { _id: "1", name: "Glorietta", slug: "glorietta" };
    fetchMock.mockResolvedValueOnce(mall);
    await expect(getMallBySlug("glorietta")).resolves.toEqual(mall);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      slug: "glorietta",
    });
  });

  it("getMallBySlug falls back to null when no mall matches", async () => {
    fetchMock.mockResolvedValueOnce(null);
    await expect(getMallBySlug("nope")).resolves.toBeNull();
  });

  it("getStores returns the fetched store list", async () => {
    const stores = [{ _id: "1", name: "Some Store" }];
    fetchMock.mockResolvedValueOnce(stores);
    await expect(getStores()).resolves.toEqual(stores);
  });

  it("getStores falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getStores()).resolves.toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/unit/queries.test.ts`
Expected: FAIL — `getMallBySlug`/`getStores` not exported.

- [ ] **Step 3: Add the types and query functions**

```typescript
// sanity/lib/queries.ts
import { safeFetch } from "./fetch";

export type NavLink = {
  label: string;
  href: string;
};

export type SiteSettings = {
  orgName: string;
  logoText: string;
  navLinks: NavLink[];
  socialLinks?: string[];
};

const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  orgName,
  logoText,
  navLinks,
  socialLinks
}`;

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgName: "Ayala Malls",
  logoText: "Ayala Malls",
  navLinks: [
    { label: "Malls", href: "/malls" },
    { label: "Stores", href: "/stores" },
    { label: "Events", href: "/events" },
    { label: "Plan Your Visit", href: "/plan-your-visit" },
    { label: "Articles", href: "/articles" },
  ],
};

export async function getSiteSettings(): Promise<SiteSettings> {
  return safeFetch<SiteSettings>(SITE_SETTINGS_QUERY, {}, DEFAULT_SITE_SETTINGS);
}

export type PortableTextBlock = {
  _type: string;
  _key?: string;
  children?: { text: string; _key?: string }[];
};

export type Mall = {
  _id: string;
  name: string;
  slug: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: PortableTextBlock[];
  geoCoordinates: { lat: number; lng: number } | null;
  heroImageUrl: string | null;
};

export type Store = {
  _id: string;
  name: string;
  category: string;
  mallName: string;
  mallSlug: string;
  floorLocation: string | null;
};

const MALL_PROJECTION = `{
  "_id": _id,
  name,
  "slug": slug.current,
  location,
  region,
  weekdayHours,
  weekendHours,
  parkingSummary,
  "geoCoordinates": geoCoordinates{lat, lng},
  "heroImageUrl": heroImage.asset->url
}`;

const GET_MALLS_QUERY = `*[_type == "mall" && status == "Published"] | order(name asc) ${MALL_PROJECTION}`;

const GET_MALL_BY_SLUG_QUERY = `*[_type == "mall" && status == "Published" && slug.current == $slug][0] ${MALL_PROJECTION}`;

const GET_STORES_QUERY = `*[_type == "store" && status == "Published"] | order(name asc) {
  _id,
  name,
  category,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  floorLocation
}`;

export async function getMalls(): Promise<Mall[]> {
  return safeFetch<Mall[]>(GET_MALLS_QUERY, {}, []);
}

export async function getMallBySlug(slug: string): Promise<Mall | null> {
  return safeFetch<Mall | null>(GET_MALL_BY_SLUG_QUERY, { slug }, null);
}

export async function getStores(): Promise<Store[]> {
  return safeFetch<Store[]>(GET_STORES_QUERY, {}, []);
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/unit/queries.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add sanity/lib/queries.ts tests/unit/queries.test.ts
git commit -m "feat: add getMalls, getMallBySlug, getStores queries"
```

---

### Task 5: Malls Directory

**Files:**
- Create: `components/malls/MallCard.tsx`
- Create: `components/malls/MallsDirectoryClient.tsx`
- Modify: `app/(site)/malls/page.tsx`
- Test: `tests/unit/MallsDirectoryClient.test.tsx`

**Interfaces:**
- Consumes: `Mall` type and `getMalls()` from Task 4.
- Produces: `MallCard({ mall })`, `MallsDirectoryClient({ malls })` — both reused as-is; no later task imports these.

- [ ] **Step 1: Write the failing test**

```typescript
// tests/unit/MallsDirectoryClient.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { MallsDirectoryClient } from "@/components/malls/MallsDirectoryClient";

const MALLS: Mall[] = [
  {
    _id: "1",
    name: "Glorietta",
    slug: "glorietta",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: [],
    geoCoordinates: null,
    heroImageUrl: null,
  },
  {
    _id: "2",
    name: "TriNoma",
    slug: "trinoma",
    location: "Quezon City",
    region: "Quezon City",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: [],
    geoCoordinates: null,
    heroImageUrl: null,
  },
];

describe("MallsDirectoryClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every mall by default", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    expect(screen.getByRole("link", { name: /Glorietta/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /TriNoma/ })).toBeInTheDocument();
  });

  it("filters by search text and syncs the URL", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search malls"), {
      target: { value: "trinoma" },
    });
    expect(screen.queryByText("Glorietta")).not.toBeInTheDocument();
    expect(screen.getByText("TriNoma")).toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/malls?q=trinoma", { scroll: false });
  });

  it("filters by region", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by region"), {
      target: { value: "Quezon City" },
    });
    expect(screen.queryByText("Glorietta")).not.toBeInTheDocument();
    expect(screen.getByText("TriNoma")).toBeInTheDocument();
  });

  it("shows a no-results empty state and clears filters", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search malls"), {
      target: { value: "nonexistent" },
    });
    expect(screen.getByTestId("malls-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Glorietta")).toBeInTheDocument();
  });

  it("shows the no-malls-published empty state when the list is empty", () => {
    render(<MallsDirectoryClient malls={[]} />);
    expect(screen.getByTestId("malls-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/MallsDirectoryClient.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Write MallCard**

```tsx
// components/malls/MallCard.tsx
import Link from "next/link";
import type { Mall } from "@/sanity/lib/queries";

export type MallCardProps = {
  mall: Pick<Mall, "_id" | "slug" | "name" | "location">;
};

export function MallCard({ mall }: MallCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{mall.name}</h3>
      <p className="text-sm text-slate-600">{mall.location}</p>
      <Link
        href={`/malls/${mall.slug}`}
        className="mt-2 inline-block text-sm underline"
      >
        View mall →
      </Link>
    </li>
  );
}
```

- [ ] **Step 4: Write MallsDirectoryClient**

```tsx
// components/malls/MallsDirectoryClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MallCard } from "./MallCard";
import type { Mall } from "@/sanity/lib/queries";

export type MallsDirectoryClientProps = {
  malls: Mall[];
};

export function MallsDirectoryClient({ malls }: MallsDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [region, setRegion] = useState(searchParams.get("region") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (region) params.set("region", region);
    const queryString = params.toString();
    router.push(queryString ? `/malls?${queryString}` : "/malls", {
      scroll: false,
    });
  }, [query, region, router]);

  const regions = useMemo(
    () => Array.from(new Set(malls.map((mall) => mall.region))).sort(),
    [malls]
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return malls.filter((mall) => {
      const matchesQuery =
        normalizedQuery === "" ||
        mall.name.toLowerCase().includes(normalizedQuery) ||
        mall.location.toLowerCase().includes(normalizedQuery);
      const matchesRegion = region === "" || mall.region === region;
      return matchesQuery && matchesRegion;
    });
  }, [malls, query, region]);

  function clearFilters() {
    setQuery("");
    setRegion("");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Malls Directory</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or location"
          aria-label="Search malls"
          className="rounded border border-slate-300 px-3 py-2 sm:flex-1"
        />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          aria-label="Filter by region"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {malls.length === 0 ? (
        <p data-testid="malls-empty-state" className="mt-8 text-slate-600">
          No malls are published yet — check back soon.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="malls-no-results" className="mt-8 text-slate-600">
          No malls match your search.{" "}
          <button type="button" onClick={clearFilters} className="underline">
            Clear filters
          </button>
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {filtered.map((mall) => (
            <MallCard key={mall._id} mall={mall} />
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 5: Rewrite the Malls Directory page**

```tsx
// app/(site)/malls/page.tsx
import { Suspense } from "react";
import { getMalls } from "@/sanity/lib/queries";
import { MallsDirectoryClient } from "@/components/malls/MallsDirectoryClient";

export default async function MallsPage() {
  const malls = await getMalls();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: malls.map((mall, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Place",
        name: mall.name,
        address: mall.location,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Suspense>
        <MallsDirectoryClient malls={malls} />
      </Suspense>
    </>
  );
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run tests/unit/MallsDirectoryClient.test.tsx`
Expected: PASS (5 tests).

- [ ] **Step 7: Commit**

```bash
git add components/malls/MallCard.tsx components/malls/MallsDirectoryClient.tsx "app/(site)/malls/page.tsx" tests/unit/MallsDirectoryClient.test.tsx
git commit -m "feat: build real Malls Directory with search and region filter"
```

---

### Task 6: Mall Page

**Files:**
- Create: `components/shared/PortableText.tsx`
- Create: `components/mall-page/MallEssentials.tsx`
- Create: `components/mall-page/MallQuickFacts.tsx`
- Create: `components/mall-page/MallStoresPreview.tsx`
- Create: `components/mall-page/MallEventsPreview.tsx`
- Create: `components/mall-page/MallSwitcher.tsx`
- Create: `app/(site)/malls/[slug]/page.tsx`
- Test: `tests/unit/MallPage.test.tsx`

**Interfaces:**
- Consumes: `Mall`, `Store`, `PortableTextBlock`, `getMallBySlug`, `getMalls`, `getStores` from Task 4.
- Produces: default export `MallPage({ params: Promise<{ slug: string }> })`, plus `generateStaticParams()` — not consumed elsewhere in this plan.

- [ ] **Step 1: Write the failing test**

```tsx
// tests/unit/MallPage.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall, Store } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();
const getStoresMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
  getStores: (...args: unknown[]) => getStoresMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import MallPage from "@/app/(site)/malls/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [
    {
      _type: "block",
      children: [{ text: "Basement parking, PHP 40/hr." }],
    },
  ],
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
};

const STORES: Store[] = [
  {
    _id: "s1",
    name: "Rustan's",
    category: "Retail",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    floorLocation: "Level 1",
  },
];

describe("MallPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
    getStoresMock.mockReset();
  });

  it("renders the mall's essentials, quick facts, and stores preview", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getStoresMock.mockResolvedValueOnce(STORES);

    const page = await MallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Glorietta" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Basement parking, PHP 40/hr.")
    ).toBeInTheDocument();
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
  });

  it("shows the events and stores empty states when there are none", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getStoresMock.mockResolvedValueOnce([]);

    const page = await MallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(screen.getByTestId("mall-events-empty-state")).toBeInTheDocument();
    expect(screen.getByTestId("mall-stores-empty-state")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      MallPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/MallPage.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the Portable Text helper**

```tsx
// components/shared/PortableText.tsx
import type { PortableTextBlock } from "@/sanity/lib/queries";

export function renderPlainText(
  blocks: PortableTextBlock[] | null | undefined
): string {
  if (!blocks || blocks.length === 0) return "";
  return blocks
    .map((block) => (block.children ?? []).map((child) => child.text).join(""))
    .join("\n\n");
}
```

- [ ] **Step 4: Write MallEssentials**

```tsx
// components/mall-page/MallEssentials.tsx
import type { Mall } from "@/sanity/lib/queries";

export type MallEssentialsProps = {
  mall: Mall;
};

export function MallEssentials({ mall }: MallEssentialsProps) {
  return (
    <section
      aria-label="The Essentials"
      className="mx-auto max-w-6xl px-4 pt-8"
    >
      <h1 className="text-3xl font-semibold">{mall.name}</h1>
      <p className="mt-2 text-slate-600">{mall.location}</p>
    </section>
  );
}
```

- [ ] **Step 5: Write MallQuickFacts**

```tsx
// components/mall-page/MallQuickFacts.tsx
import type { Mall } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type MallQuickFactsProps = {
  mall: Mall;
};

export function MallQuickFacts({ mall }: MallQuickFactsProps) {
  return (
    <section aria-label="Quick Facts" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-xl font-semibold">Quick Facts</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold text-slate-500">Location</dt>
          <dd>{mall.location}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">
            Weekday hours
          </dt>
          <dd>{mall.weekdayHours}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">
            Weekend hours
          </dt>
          <dd>{mall.weekendHours}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">Parking</dt>
          <dd>{renderPlainText(mall.parkingSummary)}</dd>
        </div>
      </dl>
    </section>
  );
}
```

- [ ] **Step 6: Write MallStoresPreview**

```tsx
// components/mall-page/MallStoresPreview.tsx
import Link from "next/link";
import type { Store } from "@/sanity/lib/queries";

const PREVIEW_COUNT = 4;

export type MallStoresPreviewProps = {
  mallSlug: string;
  stores: Store[];
};

export function MallStoresPreview({
  mallSlug,
  stores,
}: MallStoresPreviewProps) {
  const preview = stores.slice(0, PREVIEW_COUNT);

  return (
    <section
      aria-label="Stores and Dining Here"
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Stores and Dining Here</h2>
        <Link href={`/stores?mall=${mallSlug}`} className="text-sm underline">
          Full directory →
        </Link>
      </div>

      {preview.length === 0 ? (
        <p data-testid="mall-stores-empty-state" className="text-slate-600">
          No stores published for this mall yet.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-4">
          {preview.map((store) => (
            <li
              key={store._id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{store.name}</h3>
              <p className="text-sm text-slate-600">{store.category}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 7: Write MallEventsPreview**

```tsx
// components/mall-page/MallEventsPreview.tsx
export type MallEventsPreviewProps = {
  mallName: string;
};

export function MallEventsPreview({ mallName }: MallEventsPreviewProps) {
  return (
    <section
      aria-label={`Happening at ${mallName}`}
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <h2 className="text-xl font-semibold">Happening at {mallName}</h2>
      <p data-testid="mall-events-empty-state" className="mt-2 text-slate-600">
        No upcoming events at this mall.
      </p>
    </section>
  );
}
```

- [ ] **Step 8: Write MallSwitcher**

```tsx
// components/mall-page/MallSwitcher.tsx
"use client";

import { useRouter } from "next/navigation";
import type { Mall } from "@/sanity/lib/queries";

export type MallSwitcherProps = {
  malls: Pick<Mall, "slug" | "name">[];
  currentSlug: string;
};

export function MallSwitcher({ malls, currentSlug }: MallSwitcherProps) {
  const router = useRouter();

  return (
    <label className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4 text-sm">
      <span>Viewing mall</span>
      <select
        aria-label="Switch mall"
        value={currentSlug}
        onChange={(event) => router.push(`/malls/${event.target.value}`)}
        className="rounded border border-slate-300 px-2 py-1"
      >
        {malls.map((mall) => (
          <option key={mall.slug} value={mall.slug}>
            {mall.name}
          </option>
        ))}
      </select>
    </label>
  );
}
```

- [ ] **Step 9: Write the Mall Page route**

```tsx
// app/(site)/malls/[slug]/page.tsx
import { notFound } from "next/navigation";
import { getMallBySlug, getMalls, getStores } from "@/sanity/lib/queries";
import { MallEssentials } from "@/components/mall-page/MallEssentials";
import { MallQuickFacts } from "@/components/mall-page/MallQuickFacts";
import { MallStoresPreview } from "@/components/mall-page/MallStoresPreview";
import { MallEventsPreview } from "@/components/mall-page/MallEventsPreview";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function MallPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const [malls, stores] = await Promise.all([getMalls(), getStores()]);
  const mallStores = stores.filter((store) => store.mallSlug === slug);

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: mall.name,
    address: mall.location,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Weekdays",
        description: mall.weekdayHours,
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Weekend",
        description: mall.weekendHours,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} />
      <MallEssentials mall={mall} />
      <MallQuickFacts mall={mall} />
      <MallStoresPreview mallSlug={slug} stores={mallStores} />
      <MallEventsPreview mallName={mall.name} />
    </>
  );
}
```

- [ ] **Step 10: Run tests to verify they pass**

Run: `npx vitest run tests/unit/MallPage.test.tsx`
Expected: PASS (3 tests).

- [ ] **Step 11: Commit**

```bash
git add components/shared/PortableText.tsx components/mall-page "app/(site)/malls/[slug]/page.tsx" tests/unit/MallPage.test.tsx
git commit -m "feat: build Mall Page with essentials, quick facts, stores preview, and switcher"
```

---

### Task 7: Stores Directory

**Files:**
- Create: `components/stores/StoreCard.tsx`
- Create: `components/stores/StoresDirectoryClient.tsx`
- Modify: `app/(site)/stores/page.tsx`
- Test: `tests/unit/StoresDirectoryClient.test.tsx`

**Interfaces:**
- Consumes: `Mall`, `Store`, `getMalls`, `getStores` from Task 4.
- Produces: `StoreCard({ store })`, `StoresDirectoryClient({ stores, malls })` — not consumed elsewhere in this plan.

- [ ] **Step 1: Write the failing test**

```tsx
// tests/unit/StoresDirectoryClient.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Store } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { StoresDirectoryClient } from "@/components/stores/StoresDirectoryClient";

const MALLS = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

const STORES: Store[] = [
  {
    _id: "1",
    name: "Rustan's",
    category: "Retail",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    floorLocation: "Level 1",
  },
  {
    _id: "2",
    name: "Starbucks",
    category: "Dining",
    mallName: "TriNoma",
    mallSlug: "trinoma",
    floorLocation: null,
  },
];

describe("StoresDirectoryClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every store by default with the listing count", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    expect(screen.getByText("2 listings")).toBeInTheDocument();
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
  });

  it("filters by search text and syncs the URL", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search stores"), {
      target: { value: "rustan" },
    });
    expect(screen.getByText("1 listings")).toBeInTheDocument();
    expect(screen.queryByText("Starbucks")).not.toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/stores?q=rustan", {
      scroll: false,
    });
  });

  it("filters by mall", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by mall"), {
      target: { value: "trinoma" },
    });
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
  });

  it("filters by category", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by category"), {
      target: { value: "Dining" },
    });
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
  });

  it("shows the no-results empty state and clears filters", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search stores"), {
      target: { value: "nonexistent" },
    });
    expect(screen.getByTestId("stores-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
  });

  it("shows the no-stores-published empty state when the list is empty", () => {
    render(<StoresDirectoryClient stores={[]} malls={MALLS} />);
    expect(screen.getByTestId("stores-empty-state")).toBeInTheDocument();
  });

  it("reads initial filters from the URL", () => {
    mockSearch = "mall=trinoma";
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/StoresDirectoryClient.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Write StoreCard**

```tsx
// components/stores/StoreCard.tsx
import type { Store } from "@/sanity/lib/queries";

export type StoreCardProps = {
  store: Store;
};

export function StoreCard({ store }: StoreCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{store.name}</h3>
      <p className="text-sm text-slate-600">
        {store.category} · {store.mallName}
        {store.floorLocation ? ` · ${store.floorLocation}` : ""}
      </p>
    </li>
  );
}
```

- [ ] **Step 4: Write StoresDirectoryClient**

```tsx
// components/stores/StoresDirectoryClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { StoreCard } from "./StoreCard";
import type { Mall, Store } from "@/sanity/lib/queries";

export type StoresDirectoryClientProps = {
  stores: Store[];
  malls: Pick<Mall, "slug" | "name">[];
};

const CATEGORIES = ["Dining", "Retail", "Services", "Entertainment"] as const;

export function StoresDirectoryClient({
  stores,
  malls,
}: StoresDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [mall, setMall] = useState(searchParams.get("mall") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (mall) params.set("mall", mall);
    if (category) params.set("category", category);
    const queryString = params.toString();
    router.push(queryString ? `/stores?${queryString}` : "/stores", {
      scroll: false,
    });
  }, [query, mall, category, router]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return stores.filter((store) => {
      const matchesQuery =
        normalizedQuery === "" ||
        store.name.toLowerCase().includes(normalizedQuery);
      const matchesMall = mall === "" || store.mallSlug === mall;
      const matchesCategory = category === "" || store.category === category;
      return matchesQuery && matchesMall && matchesCategory;
    });
  }, [stores, query, mall, category]);

  function clearFilters() {
    setQuery("");
    setMall("");
    setCategory("");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Stores Directory</h1>
      <p className="mt-2 text-sm text-slate-600">
        Step-by-step indoor navigation is coming in a later phase. Directional
        guidance below uses static landmark-based descriptions.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search stores"
          aria-label="Search stores"
          className="rounded border border-slate-300 px-3 py-2 sm:flex-1"
        />
        <select
          value={mall}
          onChange={(event) => setMall(event.target.value)}
          aria-label="Filter by mall"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All malls</option>
          {malls.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-4 text-sm text-slate-600">{filtered.length} listings</p>

      {stores.length === 0 ? (
        <p data-testid="stores-empty-state" className="mt-4 text-slate-600">
          No stores are published yet — check back soon.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="stores-no-results" className="mt-4 text-slate-600">
          No stores match your filters yet. Try a different category or clear
          your search.{" "}
          <button type="button" onClick={clearFilters} className="underline">
            Clear filters
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {filtered.map((store) => (
            <StoreCard key={store._id} store={store} />
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 5: Rewrite the Stores Directory page**

```tsx
// app/(site)/stores/page.tsx
import { Suspense } from "react";
import { getMalls, getStores } from "@/sanity/lib/queries";
import { StoresDirectoryClient } from "@/components/stores/StoresDirectoryClient";

export default async function StoresPage() {
  const [stores, malls] = await Promise.all([getStores(), getMalls()]);

  return (
    <Suspense>
      <StoresDirectoryClient stores={stores} malls={malls} />
    </Suspense>
  );
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run tests/unit/StoresDirectoryClient.test.tsx`
Expected: PASS (7 tests).

- [ ] **Step 7: Commit**

```bash
git add components/stores "app/(site)/stores/page.tsx" tests/unit/StoresDirectoryClient.test.tsx
git commit -m "feat: build real Stores Directory with search, mall, and category filters"
```

---

### Task 8: Full test suite + e2e smoke test

**Files:**
- Create: `tests/e2e/core-directories.spec.ts`

**Interfaces:**
- Consumes: seeded Sanity data from Task 3 (must have run `npm run seed` against the real project before this task's e2e test can pass).

- [ ] **Step 1: Run the full unit test suite**

Run: `npm test`
Expected: all tests pass, including every test file from Tasks 2, 4, 5, 6, 7.

- [ ] **Step 2: Write the e2e smoke test**

```typescript
// tests/e2e/core-directories.spec.ts
import { test, expect } from "@playwright/test";

test("malls directory lists malls and links to a mall page", async ({
  page,
}) => {
  await page.goto("/malls");

  await expect(
    page.getByRole("heading", { name: "Malls Directory" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Glorietta/ })).toBeVisible();

  await page.getByRole("link", { name: /Glorietta/ }).click();
  await expect(page).toHaveURL(/\/malls\/glorietta$/);
  await expect(page.getByRole("heading", { name: "Glorietta" })).toBeVisible();
});

test("stores directory filters by category and updates the URL", async ({
  page,
}) => {
  await page.goto("/stores");

  await expect(
    page.getByRole("heading", { name: "Stores Directory" })
  ).toBeVisible();

  await page.getByLabel("Filter by category").selectOption("Dining");
  await expect(page).toHaveURL(/category=Dining/);
});
```

- [ ] **Step 3: Run the e2e suite**

Run: `npm run test:e2e`
Expected: both tests pass (requires `npm run seed` to have already populated the real Sanity dataset).

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/core-directories.spec.ts
git commit -m "test: add e2e smoke test for Malls and Stores directories"
```

---

### Task 9: Merge to main

**Files:** none (integration step only).

- [ ] **Step 1: Confirm the full suite is green**

Run: `npm test && npm run test:e2e`
Expected: all unit and e2e tests pass.

- [ ] **Step 2: Merge**

Use the superpowers:finishing-a-development-branch skill to decide how to integrate (direct merge to `main` vs. PR), matching how Foundation (sub-project 1/6) was merged.
