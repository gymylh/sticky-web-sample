# Visit Planning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship FR-ALMI-007 through FR-ALMI-011 (Events, Plan Your Visit hub, FAQs, Parking, Getting Here) and wire the previously-stubbed Home/Mall Page events strips to real data, per `docs/superpowers/specs/2026-07-22-visit-planning-design.md`.

**Architecture:** Extends the existing Sanity + Next.js App Router stack with two new content types (`event`, `faq`) and eight new fields on `mall`. Follows the established pattern exactly: typed `safeFetch`-wrapped query functions in `sanity/lib/queries.ts`, Server Component pages, presentational/filter-client components, `toJsonLdScript`-based JSON-LD, and the existing seed script/seed-data split.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Sanity (`next-sanity`, `@sanity/client`), Vitest + React Testing Library, Playwright.

## Global Constraints

- Node 20 required (`nvm use 20`) — default shell Node 16 breaks `vitest`/`tsc`.
- All Sanity reads go through `safeFetch<T>(query, params, fallback)` (`sanity/lib/fetch.ts`) — never call `client.fetch` directly from a page or query function without it.
- Only `page.tsx`/`layout.tsx` files call `sanity/lib/queries.ts` — every other component is presentational or filter-interactive, receiving data as props.
- JSON-LD is emitted via `toJsonLdScript()` (`components/shared/jsonLd.ts`), never raw `JSON.stringify`.
- Portable Text plain-text extraction goes through `renderPlainText()` (`components/shared/PortableText.tsx`).
- Run `npm test` (Vitest) after every task; run `npm run test:e2e` (Playwright) only after Task 15.
- Commit after every task with a Conventional Commits message.

---

### Task 1: Extend Mall schema, type, and projection with parking/getting-here fields

**Files:**
- Modify: `sanity/schemaTypes/mall.ts`
- Modify: `sanity/lib/queries.ts` (`Mall` type, `MALL_PROJECTION`)
- Modify: `tests/unit/MallPage.test.tsx:25-41` (`GLORIETTA` fixture)
- Modify: `tests/unit/MallsDirectoryClient.test.tsx:15-40` (`MALLS` fixture)

**Interfaces:**
- Produces: `Mall` type gains `parkingEntrances: ParkingEntryPoint[] | null`, `parkingExits: ParkingEntryPoint[] | null`, `parkingZones: ParkingZone[] | null`, `parkingNotes: string[] | null`, `byTrain: PortableTextBlock[] | null`, `byBus: PortableTextBlock[] | null`, `rideHailing: PortableTextBlock[] | null`, `mainAccessPoints: string[] | null`. New exported types `ParkingEntryPoint = { name: string; direction: string | null }`, `ParkingZone = { name: string; description: string }`. Every later task that touches `Mall` uses these exact names.

This task is schema/type plumbing (no new runtime behavior yet), so it follows a run-before/after check instead of red-green TDD.

- [ ] **Step 1: Run the full test suite to confirm the current baseline passes**

Run: `npm test`
Expected: all tests pass (this is the pre-change baseline).

- [ ] **Step 2: Add the new fields to the Mall schema**

Edit `sanity/schemaTypes/mall.ts` — change the import line and insert the new fields before the closing `status` field:

```ts
import { defineArrayMember, defineField, defineType } from "sanity";
```

```ts
    defineField({
      name: "parkingEntrances",
      title: "Parking Entrances",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingEntryPoint",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "direction",
              title: "Direction",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingExits",
      title: "Parking Exits",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingExitPoint",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "direction",
              title: "Direction",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingZones",
      title: "Parking Zones",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingZone",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingNotes",
      title: "Parking Good to Know Notes",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "E.g. peak-hour advisories, PWD/senior/family bays.",
    }),
    defineField({
      name: "byTrain",
      title: "By Train",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "byBus",
      title: "By Bus",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "rideHailing",
      title: "Ride-hailing",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "mainAccessPoints",
      title: "Main Access Points",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (Rule) => Rule.min(1),
    }),
```

- [ ] **Step 3: Add the matching types and projection fields to queries.ts**

In `sanity/lib/queries.ts`, add these two exported types directly above the `Mall` type definition:

```ts
export type ParkingEntryPoint = { name: string; direction: string | null };
export type ParkingZone = { name: string; description: string };
```

Update the `Mall` type (existing fields unchanged, new fields appended):

```ts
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
  parkingEntrances: ParkingEntryPoint[] | null;
  parkingExits: ParkingEntryPoint[] | null;
  parkingZones: ParkingZone[] | null;
  parkingNotes: string[] | null;
  byTrain: PortableTextBlock[] | null;
  byBus: PortableTextBlock[] | null;
  rideHailing: PortableTextBlock[] | null;
  mainAccessPoints: string[] | null;
};
```

Update `MALL_PROJECTION`:

```ts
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
  "heroImageUrl": heroImage.asset->url,
  parkingEntrances,
  parkingExits,
  parkingZones,
  parkingNotes,
  byTrain,
  byBus,
  rideHailing,
  mainAccessPoints
}`;
```

- [ ] **Step 4: Update existing test fixtures to satisfy the widened Mall type**

In `tests/unit/MallPage.test.tsx`, change:

```ts
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
};
```

to:

```ts
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: null,
  byBus: null,
  rideHailing: null,
  mainAccessPoints: null,
};
```

In `tests/unit/MallsDirectoryClient.test.tsx`, change both mall objects (currently ending each with `heroImageUrl: null,\n  },`) to add the same 8 fields before the closing brace of each object, e.g. the first becomes:

```ts
    parkingSummary: [],
    geoCoordinates: null,
    heroImageUrl: null,
    parkingEntrances: null,
    parkingExits: null,
    parkingZones: null,
    parkingNotes: null,
    byTrain: null,
    byBus: null,
    rideHailing: null,
    mainAccessPoints: null,
  },
```

Apply the same 8-field addition to the second (`TriNoma`) object.

- [ ] **Step 5: Run the full test suite to confirm nothing broke**

Run: `npm test`
Expected: all tests pass, same count as Step 1 (no new tests yet — this task only widens a type).

- [ ] **Step 6: Commit**

```bash
git add sanity/schemaTypes/mall.ts sanity/lib/queries.ts tests/unit/MallPage.test.tsx tests/unit/MallsDirectoryClient.test.tsx
git commit -m "feat: add parking and getting-here fields to Mall schema"
```

---

### Task 2: Add Event and FAQ Sanity schemas

**Files:**
- Create: `sanity/schemaTypes/event.ts`
- Create: `sanity/schemaTypes/faq.ts`
- Modify: `sanity/schemaTypes/index.ts`

**Interfaces:**
- Produces: `event` document type (`name`, `slug`, `mall` ref, `startDatetime`, `endDatetime`, `description`, `registrationEnabled`, `image`, `status`) and `faq` document type (`question`, `answer`, `topicCategory`, `mall` ref, `status`), both registered in the schema. Later tasks (queries, seed data) reference these exact field names.

- [ ] **Step 1: Create the event schema**

Create `sanity/schemaTypes/event.ts`:

```ts
import { defineField, defineType } from "sanity";

export const EVENT_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const event = defineType({
  name: "event",
  title: "Event",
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
      name: "mall",
      title: "Mall",
      type: "reference",
      to: [{ type: "mall" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "startDatetime",
      title: "Start Date/Time",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "endDatetime",
      title: "End Date/Time",
      type: "datetime",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "registrationEnabled",
      title: "Registration Enabled",
      type: "boolean",
      description: "Controls whether the 'Registration opens soon' section shows.",
      initialValue: false,
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...EVENT_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "status" },
  },
});
```

- [ ] **Step 2: Create the FAQ schema**

Create `sanity/schemaTypes/faq.ts`:

```ts
import { defineField, defineType } from "sanity";

export const FAQ_TOPIC_OPTIONS = [
  "Parking",
  "Hours",
  "Accessibility",
  "Events",
  "Transport",
  "Services",
  "Other",
] as const;

export const FAQ_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "topicCategory",
      title: "Topic Category",
      type: "string",
      options: { list: [...FAQ_TOPIC_OPTIONS] },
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
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...FAQ_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "question", subtitle: "topicCategory" },
  },
});
```

- [ ] **Step 3: Register both schemas**

Replace the contents of `sanity/schemaTypes/index.ts`:

```ts
import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";
import { article } from "./article";
import { event } from "./event";
import { faq } from "./faq";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store, article, event, faq],
};
```

- [ ] **Step 4: Run the full test suite and the Next.js type check**

Run: `npm test && npx tsc --noEmit`
Expected: all tests pass; no new type errors (these files aren't imported by app code yet).

- [ ] **Step 5: Commit**

```bash
git add sanity/schemaTypes/event.ts sanity/schemaTypes/faq.ts sanity/schemaTypes/index.ts
git commit -m "feat: add Event and FAQ Sanity schemas"
```

---

### Task 3: Add Event and FAQ query functions

**Files:**
- Modify: `sanity/lib/queries.ts`
- Modify: `tests/unit/queries.test.ts`

**Interfaces:**
- Consumes: `safeFetch<T>(query, params, fallback)` from `sanity/lib/fetch.ts`; `Mall` type from Task 1.
- Produces: `Event` type (`_id, name, slug, mallName, mallSlug, startDatetime, endDatetime, description, registrationEnabled`), `Faq` type (`_id, question, answer, topicCategory, mallSlug`), `getEvents(): Promise<Event[]>`, `getEventBySlug(slug: string): Promise<Event | null>`, `getUpcomingEventsExcluding(event: Pick<Event,"_id">, all: Event[], limit = 3): Event[]`, `getFaqsByMall(slug: string): Promise<Faq[]>`. Every later task consuming events/FAQs uses these exact names.

- [ ] **Step 1: Write the failing tests**

Append to `tests/unit/queries.test.ts` (add to the existing `import` list first: `getEvents, getEventBySlug, getUpcomingEventsExcluding, getFaqsByMall, type Event,` alongside the existing imports), then add:

```ts
describe("Event queries", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("getEvents returns the fetched event list", async () => {
    const events = [{ _id: "1", name: "Holiday Bazaar" }];
    fetchMock.mockResolvedValueOnce(events);
    await expect(getEvents()).resolves.toEqual(events);
  });

  it("getEvents falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getEvents()).resolves.toEqual([]);
  });

  it("getEventBySlug passes the slug as a query param and returns the match", async () => {
    const ev = { _id: "1", name: "Holiday Bazaar", slug: "holiday-bazaar" };
    fetchMock.mockResolvedValueOnce(ev);
    await expect(getEventBySlug("holiday-bazaar")).resolves.toEqual(ev);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      slug: "holiday-bazaar",
    });
  });

  it("getEventBySlug falls back to null when no event matches", async () => {
    fetchMock.mockResolvedValueOnce(null);
    await expect(getEventBySlug("nope")).resolves.toBeNull();
  });

  it("getEvents filters for events that have not ended, via coalesce(endDatetime, startDatetime)", async () => {
    fetchMock.mockResolvedValueOnce([]);
    await getEvents();
    const query = fetchMock.mock.calls[0][0] as string;
    expect(query).toContain("coalesce(endDatetime, startDatetime) >= now()");
  });
});

describe("getUpcomingEventsExcluding", () => {
  function makeEvent(overrides: Partial<Event>): Event {
    return {
      _id: "id",
      name: "name",
      slug: "slug",
      mallName: "Glorietta",
      mallSlug: "glorietta",
      startDatetime: "2026-08-01T09:00:00Z",
      endDatetime: null,
      description: [],
      registrationEnabled: false,
      ...overrides,
    };
  }

  it("excludes the current event", () => {
    const current = makeEvent({ _id: "1" });
    const other = makeEvent({ _id: "2" });
    const result = getUpcomingEventsExcluding(current, [current, other]);
    expect(result.map((e) => e._id)).toEqual(["2"]);
  });

  it("caps results at the given limit", () => {
    const current = makeEvent({ _id: "1" });
    const others = Array.from({ length: 5 }, (_, i) =>
      makeEvent({ _id: `${i + 2}` })
    );
    const result = getUpcomingEventsExcluding(current, [current, ...others], 3);
    expect(result).toHaveLength(3);
  });
});

describe("FAQ queries", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("getFaqsByMall passes the slug as a query param and returns the match", async () => {
    const faqs = [{ _id: "1", question: "Is parking free?" }];
    fetchMock.mockResolvedValueOnce(faqs);
    await expect(getFaqsByMall("glorietta")).resolves.toEqual(faqs);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      slug: "glorietta",
    });
  });

  it("getFaqsByMall falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getFaqsByMall("glorietta")).resolves.toEqual([]);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- queries.test.ts`
Expected: FAIL — `getEvents`, `getEventBySlug`, `getUpcomingEventsExcluding`, `getFaqsByMall`, `Event` are not exported from `@/sanity/lib/queries`.

- [ ] **Step 3: Implement the query functions**

Append to `sanity/lib/queries.ts`:

```ts
export type Event = {
  _id: string;
  name: string;
  slug: string;
  mallName: string;
  mallSlug: string;
  startDatetime: string;
  endDatetime: string | null;
  description: PortableTextBlock[];
  registrationEnabled: boolean;
};

const EVENT_PROJECTION = `{
  "_id": _id,
  name,
  "slug": slug.current,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  startDatetime,
  endDatetime,
  description,
  registrationEnabled
}`;

const GET_EVENTS_QUERY = `*[_type == "event" && status == "Published" && coalesce(endDatetime, startDatetime) >= now()] | order(startDatetime asc) ${EVENT_PROJECTION}`;

const GET_EVENT_BY_SLUG_QUERY = `*[_type == "event" && status == "Published" && coalesce(endDatetime, startDatetime) >= now() && slug.current == $slug][0] ${EVENT_PROJECTION}`;

export async function getEvents(): Promise<Event[]> {
  return safeFetch<Event[]>(GET_EVENTS_QUERY, {}, []);
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  return safeFetch<Event | null>(GET_EVENT_BY_SLUG_QUERY, { slug }, null);
}

export function getUpcomingEventsExcluding(
  event: Pick<Event, "_id">,
  all: Event[],
  limit = 3
): Event[] {
  return all.filter((candidate) => candidate._id !== event._id).slice(0, limit);
}

export type Faq = {
  _id: string;
  question: string;
  answer: PortableTextBlock[];
  topicCategory: string;
  mallSlug: string;
};

const FAQ_PROJECTION = `{
  "_id": _id,
  question,
  answer,
  topicCategory,
  "mallSlug": mall->slug.current
}`;

const GET_FAQS_BY_MALL_QUERY = `*[_type == "faq" && status == "Published" && mall->slug.current == $slug] | order(topicCategory asc) ${FAQ_PROJECTION}`;

export async function getFaqsByMall(slug: string): Promise<Faq[]> {
  return safeFetch<Faq[]>(GET_FAQS_BY_MALL_QUERY, { slug }, []);
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- queries.test.ts`
Expected: PASS, all tests in the file including the new ones.

- [ ] **Step 5: Commit**

```bash
git add sanity/lib/queries.ts tests/unit/queries.test.ts
git commit -m "feat: add getEvents, getEventBySlug, getUpcomingEventsExcluding, getFaqsByMall"
```

---

### Task 4: Extend seed data with parking/getting-here mall fields, FAQs, and events

**Files:**
- Modify: `scripts/seed-data.ts`
- Modify: `tests/unit/seedData.test.ts`

**Interfaces:**
- Produces: `MallSeed` type gains `parkingEntrances`, `parkingExits`, `parkingZones`, `parkingNotes`, `byTrain`, `byBus`, `rideHailing`, `mainAccessPoints`. New exported `FaqSeed` type (`question, answer, topicCategory, mallSlug`) and `FAQS_SEED: FaqSeed[]` (25 entries, 5 per mall). New exported `EventSeed` type (`slug, name, mallSlug, startDatetime, endDatetime, description, registrationEnabled`) and `EVENTS_SEED: EventSeed[]` (15 entries, 3 per mall: 2 upcoming + 1 past). Task 5's seed script consumes these exact exports.

- [ ] **Step 1: Write the failing tests**

Append to `tests/unit/seedData.test.ts` (update the import line to include `FAQS_SEED, EVENTS_SEED`):

```ts
const VALID_TOPIC_CATEGORIES = [
  "Parking",
  "Hours",
  "Accessibility",
  "Events",
  "Transport",
  "Services",
  "Other",
] as const;

describe("FAQ seed data", () => {
  it("defines exactly 25 FAQs, 5 per mall", () => {
    expect(FAQS_SEED).toHaveLength(25);
    for (const mall of MALLS_SEED) {
      const count = FAQS_SEED.filter((faq) => faq.mallSlug === mall.slug).length;
      expect(count).toBe(5);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const faq of FAQS_SEED) {
      expect(mallSlugs.has(faq.mallSlug)).toBe(true);
    }
  });

  it("uses only the documented topic categories", () => {
    for (const faq of FAQS_SEED) {
      expect(VALID_TOPIC_CATEGORIES).toContain(faq.topicCategory);
    }
  });
});

describe("Event seed data", () => {
  it("defines exactly 15 events, 3 per mall", () => {
    expect(EVENTS_SEED).toHaveLength(15);
    for (const mall of MALLS_SEED) {
      const count = EVENTS_SEED.filter((event) => event.mallSlug === mall.slug).length;
      expect(count).toBe(3);
    }
  });

  it("gives every mall at least one past event and at least one upcoming event", () => {
    const now = new Date("2026-07-22T00:00:00Z").getTime();
    for (const mall of MALLS_SEED) {
      const mallEvents = EVENTS_SEED.filter((event) => event.mallSlug === mall.slug);
      const past = mallEvents.filter((event) => new Date(event.startDatetime).getTime() < now);
      const upcoming = mallEvents.filter((event) => new Date(event.startDatetime).getTime() >= now);
      expect(past.length).toBeGreaterThanOrEqual(1);
      expect(upcoming.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const event of EVENTS_SEED) {
      expect(mallSlugs.has(event.mallSlug)).toBe(true);
    }
  });

  it("has unique slugs", () => {
    const slugs = EVENTS_SEED.map((event) => event.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("sets registrationEnabled true on some events and false on others", () => {
    const enabled = EVENTS_SEED.filter((event) => event.registrationEnabled);
    const disabled = EVENTS_SEED.filter((event) => !event.registrationEnabled);
    expect(enabled.length).toBeGreaterThan(0);
    expect(disabled.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- seedData.test.ts`
Expected: FAIL — `FAQS_SEED`/`EVENTS_SEED` are not exported from `@/scripts/seed-data`.

- [ ] **Step 3: Add the seed data**

In `scripts/seed-data.ts`, update the `MallSeed` type:

```ts
export type MallSeed = {
  slug: string;
  name: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: string;
  geoCoordinates: { lat: number; lng: number };
  parkingEntrances: { name: string; direction: string | null }[];
  parkingExits: { name: string; direction: string | null }[];
  parkingZones: { name: string; description: string }[];
  parkingNotes: string[];
  byTrain: string;
  byBus: string;
  rideHailing: string;
  mainAccessPoints: string[];
};
```

Add these 8 fields to each of the 5 objects in `MALLS_SEED`, inserted after each mall's `geoCoordinates` field and before its closing `},`.

Glorietta (`slug: "glorietta"`):

```ts
    parkingEntrances: [
      { name: "Palm Drive Entrance", direction: "From Ayala Avenue" },
      { name: "Makati Avenue Entrance", direction: "From Makati Avenue" },
    ],
    parkingExits: [{ name: "Palm Drive Exit", direction: "Toward Ayala Avenue" }],
    parkingZones: [
      { name: "Basement 1", description: "Reserved for cars, closest to the main wing." },
      { name: "Rooftop", description: "Open-air, higher clearance for SUVs." },
    ],
    parkingNotes: [
      "Expect longer queues on weekend evenings.",
      "PWD, senior, and family bays are located near the Palm Drive entrance.",
    ],
    byTrain: "The nearest MRT station is Ayala Station, a 5-minute walk via the elevated walkway.",
    byBus: "City buses along Ayala Avenue stop directly in front of the Palm Drive entrance.",
    rideHailing: "Ride-hailing pickup and drop-off is available at the Makati Avenue entrance.",
    mainAccessPoints: ["Palm Drive Entrance", "Makati Avenue Entrance"],
```

Greenbelt (`slug: "greenbelt"`):

```ts
    parkingEntrances: [
      { name: "Greenbelt 3 Entrance", direction: "From Esperanza Street" },
      { name: "Greenbelt 5 Entrance", direction: "From Legazpi Street" },
    ],
    parkingExits: [{ name: "Greenbelt 3 Exit", direction: "Toward Esperanza Street" }],
    parkingZones: [
      { name: "Greenbelt 3 Basement", description: "Multi-level, closest to the dining wing." },
      { name: "Greenbelt 5 Podium", description: "Open-air deck above the retail wing." },
    ],
    parkingNotes: [
      "Validation is available at select Greenbelt 5 boutiques.",
      "PWD, senior, and family bays are located at the Greenbelt 3 basement level.",
    ],
    byTrain: "The nearest MRT station is Ayala Station, roughly a 10-minute walk through Ayala Triangle Gardens.",
    byBus: "City buses along Ayala Avenue stop a short walk from the Greenbelt 3 entrance.",
    rideHailing: "Ride-hailing pickup and drop-off is available at the Greenbelt 5 entrance.",
    mainAccessPoints: ["Greenbelt 3 Entrance", "Greenbelt 5 Entrance"],
```

TriNoma (`slug: "trinoma"`):

```ts
    parkingEntrances: [
      { name: "North Wing Entrance", direction: "From EDSA" },
      { name: "South Wing Entrance", direction: "From Mindanao Avenue" },
    ],
    parkingExits: [{ name: "North Wing Exit", direction: "Toward EDSA" }],
    parkingZones: [
      { name: "Level P1", description: "Covered, nearest the North Wing entrance." },
      { name: "Level P2", description: "Covered, nearest the South Wing entrance." },
    ],
    parkingNotes: [
      "The lot fills up quickly on weekends — early arrival is recommended.",
      "PWD, senior, and family bays are located near the North Wing entrance.",
    ],
    byTrain: "TriNoma is directly connected to MRT North Avenue Station via a covered walkway.",
    byBus: "Several city bus routes along EDSA stop directly in front of the mall's main entrance.",
    rideHailing: "Ride-hailing pickup and drop-off is available at the South Wing entrance.",
    mainAccessPoints: ["North Wing Entrance", "South Wing Entrance"],
```

UP Town Center (`slug: "up-town-center"`):

```ts
    parkingEntrances: [{ name: "Katipunan Entrance", direction: "From Katipunan Avenue" }],
    parkingExits: [{ name: "Katipunan Exit", direction: "Toward Katipunan Avenue" }],
    parkingZones: [
      { name: "Open-air Lot", description: "Ground level, closest to the Katipunan entrance." },
      { name: "Covered Deck", description: "Upper level, sheltered from weather." },
    ],
    parkingNotes: [
      "The lot tends to fill up quickly on weekends — early arrival is recommended.",
      "PWD, senior, and family bays are located at the Katipunan entrance.",
    ],
    byTrain: "The nearest rail option is LRT2 Katipunan Station, a short ride or long walk away.",
    byBus: "City buses along Katipunan Avenue stop directly in front of the mall.",
    rideHailing: "Ride-hailing pickup and drop-off is available at the Katipunan entrance.",
    mainAccessPoints: ["Katipunan Entrance"],
```

Ayala Malls Manila Bay (`slug: "ayala-malls-manila-bay"`):

```ts
    parkingEntrances: [
      { name: "Seaside Boulevard Entrance", direction: "From Seaside Boulevard" },
      { name: "Macapagal Avenue Entrance", direction: "From Macapagal Avenue" },
    ],
    parkingExits: [{ name: "Seaside Boulevard Exit", direction: "Toward Seaside Boulevard" }],
    parkingZones: [
      { name: "Ground Level Lot", description: "Ample on-site parking near the main entrance." },
      { name: "Covered Deck", description: "Sheltered parking, closest to the cinema wing." },
    ],
    parkingNotes: [
      "Expect heavier traffic on weekends and during events at the adjacent arena.",
      "PWD, senior, and family bays are located at the Seaside Boulevard entrance.",
    ],
    byTrain: "The nearest rail option is LRT1 Redemptorist-Aseana Station, a short ride away.",
    byBus: "City buses along Macapagal Avenue stop directly in front of the mall's main entrance.",
    rideHailing: "Ride-hailing pickup and drop-off is available at the Macapagal Avenue entrance.",
    mainAccessPoints: ["Seaside Boulevard Entrance", "Macapagal Avenue Entrance"],
```

Add exported types and seed arrays after `ARTICLES_SEED`:

```ts
export type FaqSeed = {
  question: string;
  answer: string;
  topicCategory:
    | "Parking"
    | "Hours"
    | "Accessibility"
    | "Events"
    | "Transport"
    | "Services"
    | "Other";
  mallSlug: string;
};

export const FAQS_SEED: FaqSeed[] = MALLS_SEED.flatMap((mall) => [
  {
    question: `Is parking available at ${mall.name}?`,
    answer: mall.parkingSummary,
    topicCategory: "Parking",
    mallSlug: mall.slug,
  },
  {
    question: `What are ${mall.name}'s weekday hours?`,
    answer: `${mall.name} is open ${mall.weekdayHours} on weekdays.`,
    topicCategory: "Hours",
    mallSlug: mall.slug,
  },
  {
    question: `What are ${mall.name}'s weekend hours?`,
    answer: `${mall.name} is open ${mall.weekendHours} on weekends.`,
    topicCategory: "Hours",
    mallSlug: mall.slug,
  },
  {
    question: `Are there PWD and family-friendly facilities at ${mall.name}?`,
    answer: "Yes, PWD, senior, and family parking bays are available near the main entrance.",
    topicCategory: "Accessibility",
    mallSlug: mall.slug,
  },
  {
    question: `How do I get to ${mall.name} by public transport?`,
    answer: mall.byTrain,
    topicCategory: "Transport",
    mallSlug: mall.slug,
  },
]);

export type EventSeed = {
  slug: string;
  name: string;
  mallSlug: string;
  startDatetime: string;
  endDatetime: string | null;
  description: string;
  registrationEnabled: boolean;
};

export const EVENTS_SEED: EventSeed[] = MALLS_SEED.flatMap((mall, mallIndex) => [
  {
    slug: `${mall.slug}-summer-bazaar`,
    name: `${mall.name} Summer Bazaar`,
    mallSlug: mall.slug,
    startDatetime: "2026-06-01T10:00:00Z",
    endDatetime: "2026-06-01T20:00:00Z",
    description: `A weekend bazaar featuring local vendors at ${mall.name}, held ${mall.location}.`,
    registrationEnabled: false,
  },
  {
    slug: `${mall.slug}-holiday-market`,
    name: `${mall.name} Holiday Market`,
    mallSlug: mall.slug,
    startDatetime: `2026-08-${String(10 + mallIndex).padStart(2, "0")}T10:00:00Z`,
    endDatetime: `2026-08-${String(10 + mallIndex).padStart(2, "0")}T20:00:00Z`,
    description: `A holiday-themed market with gift vendors and live music at ${mall.name}.`,
    registrationEnabled: mallIndex % 2 === 0,
  },
  {
    slug: `${mall.slug}-food-fest`,
    name: `${mall.name} Food Fest`,
    mallSlug: mall.slug,
    startDatetime: `2026-09-${String(5 + mallIndex).padStart(2, "0")}T11:00:00Z`,
    endDatetime: `2026-09-${String(5 + mallIndex).padStart(2, "0")}T21:00:00Z`,
    description: `A weekend food festival featuring dining tenants at ${mall.name}.`,
    registrationEnabled: mallIndex % 2 !== 0,
  },
]);
```

Note: `2026-06-01` is in the past relative to the seed data's other `2026-07-*` dates (see `ARTICLES_SEED`'s `publishedAt` values), giving every mall one past event and two upcoming (`2026-08-*`, `2026-09-*`), satisfying the "at least one past, at least one upcoming" test.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- seedData.test.ts`
Expected: PASS, all tests including the new FAQ/Event describe blocks.

- [ ] **Step 5: Run the full suite**

Run: `npm test`
Expected: PASS (confirms the `MallSeed` type change didn't break anything importing it).

- [ ] **Step 6: Commit**

```bash
git add scripts/seed-data.ts tests/unit/seedData.test.ts
git commit -m "feat: add FAQ and Event seed data, extend mall seed with parking/getting-here fields"
```

---

### Task 5: Extend the seed script to write the new fields, FAQs, and events

**Files:**
- Modify: `scripts/seed.ts`

**Interfaces:**
- Consumes: `FAQS_SEED`, `EVENTS_SEED` from `scripts/seed-data.ts` (Task 4); `mallIdBySlug` map already built in the existing mall-seeding loop.

This task has no unit test (it's a live-Sanity write script, same as the existing mall/store/article loops it extends) — verified manually against a real Sanity project, not in CI.

- [ ] **Step 1: Update the import line**

Change:

```ts
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED } from "./seed-data";
```

to:

```ts
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED, FAQS_SEED, EVENTS_SEED } from "./seed-data";
```

- [ ] **Step 2: Write the new parking/getting-here fields onto each mall document**

In the existing mall-seeding loop's `createOrReplace` call, add these fields after `geoCoordinates` and before `status`:

```ts
      parkingEntrances: mall.parkingEntrances.map((entry, i) => ({
        _type: "parkingEntryPoint",
        _key: `${mall.slug}-entrance-${i}`,
        ...entry,
      })),
      parkingExits: mall.parkingExits.map((exit, i) => ({
        _type: "parkingExitPoint",
        _key: `${mall.slug}-exit-${i}`,
        ...exit,
      })),
      parkingZones: mall.parkingZones.map((zone, i) => ({
        _type: "parkingZone",
        _key: `${mall.slug}-zone-${i}`,
        ...zone,
      })),
      parkingNotes: mall.parkingNotes,
      byTrain: [
        {
          _type: "block",
          _key: `${mall.slug}-by-train`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-by-train-span`, text: mall.byTrain }],
        },
      ],
      byBus: [
        {
          _type: "block",
          _key: `${mall.slug}-by-bus`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-by-bus-span`, text: mall.byBus }],
        },
      ],
      rideHailing: [
        {
          _type: "block",
          _key: `${mall.slug}-ride-hailing`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-ride-hailing-span`, text: mall.rideHailing }],
        },
      ],
      mainAccessPoints: mall.mainAccessPoints,
```

- [ ] **Step 3: Add FAQ and Event seeding loops**

Add after the existing article-seeding loop, before the final `console.log("Done. ...")`:

```ts
  for (const [index, faq] of FAQS_SEED.entries()) {
    const mallId = mallIdBySlug.get(faq.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${faq.mallSlug}"`);
    }

    const id = `faq.${faq.mallSlug}.${index}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "faq",
      question: faq.question,
      answer: [
        {
          _type: "block",
          _key: `${id}-answer`,
          style: "normal",
          children: [{ _type: "span", _key: `${id}-answer-span`, text: faq.answer }],
        },
      ],
      topicCategory: faq.topicCategory,
      mall: { _type: "reference", _ref: mallId },
      status: "Published",
    });
    console.log(`Seeded FAQ: ${faq.question}`);
  }

  for (const event of EVENTS_SEED) {
    const mallId = mallIdBySlug.get(event.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${event.mallSlug}"`);
    }

    const id = `event.${event.slug}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "event",
      name: event.name,
      slug: { _type: "slug", current: event.slug },
      mall: { _type: "reference", _ref: mallId },
      startDatetime: event.startDatetime,
      endDatetime: event.endDatetime ?? undefined,
      description: [
        {
          _type: "block",
          _key: `${event.slug}-description`,
          style: "normal",
          children: [{ _type: "span", _key: `${event.slug}-description-span`, text: event.description }],
        },
      ],
      registrationEnabled: event.registrationEnabled,
      status: "Published",
    });
    console.log(`Seeded event: ${event.name}`);
  }
```

- [ ] **Step 4: Update the final summary log**

Change:

```ts
  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls, ${STORES_SEED.length} stores, and ${ARTICLES_SEED.length} articles.`
  );
```

to:

```ts
  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls, ${STORES_SEED.length} stores, ${ARTICLES_SEED.length} articles, ${FAQS_SEED.length} FAQs, and ${EVENTS_SEED.length} events.`
  );
```

- [ ] **Step 5: Run the type check and run the seed script against the real Sanity project**

Run: `npx tsc --noEmit && npm run seed`
Expected: type check passes; the script logs each seeded mall/store/article/FAQ/event and ends with the updated "Done." summary line.

- [ ] **Step 6: Commit**

```bash
git add scripts/seed.ts
git commit -m "feat: seed FAQ/Event documents and mall parking/getting-here fields"
```

---

### Task 6: Add the shared event date-formatting helper

**Files:**
- Create: `components/shared/formatDate.ts`
- Create: `tests/unit/formatDate.test.ts`

**Interfaces:**
- Produces: `formatEventDate(iso: string): string` (e.g. "August 10, 2026"), `formatEventDateTime(iso: string): string` (e.g. "August 10, 2026, 10:00 AM"). Consumed by Tasks 12, 13, 14.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/formatDate.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { formatEventDate, formatEventDateTime } from "@/components/shared/formatDate";

describe("formatEventDate", () => {
  it("formats an ISO datetime as a long date", () => {
    expect(formatEventDate("2026-08-10T10:00:00Z")).toBe("August 10, 2026");
  });
});

describe("formatEventDateTime", () => {
  it("formats an ISO datetime as a long date with time", () => {
    expect(formatEventDateTime("2026-08-10T10:00:00Z")).toContain("August 10, 2026");
    expect(formatEventDateTime("2026-08-10T10:00:00Z")).toMatch(/\d{1,2}:\d{2}/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- formatDate.test.ts`
Expected: FAIL — cannot find module `@/components/shared/formatDate`.

- [ ] **Step 3: Implement the helper**

Create `components/shared/formatDate.ts`:

```ts
export function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatEventDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-PH", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
```

`timeZone: "UTC"` keeps output deterministic across CI/dev machines regardless of local timezone, since the seed data's ISO strings are all `Z`-suffixed UTC.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- formatDate.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/shared/formatDate.ts tests/unit/formatDate.test.ts
git commit -m "feat: add shared event date-formatting helpers"
```

---

### Task 7: Generalize MallSwitcher with a basePath prop

**Files:**
- Modify: `components/mall-page/MallSwitcher.tsx`
- Modify: `tests/unit/MallSwitcher.test.tsx`

**Interfaces:**
- Produces: `MallSwitcherProps` gains optional `basePath?: string` (default `"/malls"`). Navigates via `router.push(\`${basePath}/${slug}\`)`. Tasks 8, 9, 10 pass `basePath="/faqs"`, `"/parking"`, `"/getting-here"` respectively.

- [ ] **Step 1: Write the failing test**

Add to `tests/unit/MallSwitcher.test.tsx`, inside the existing `describe("MallSwitcher", ...)` block:

```ts
  it("navigates using a custom basePath when provided", () => {
    render(<MallSwitcher malls={MALLS} currentSlug="glorietta" basePath="/faqs" />);
    fireEvent.change(screen.getByLabelText("Switch mall"), {
      target: { value: "trinoma" },
    });
    expect(pushMock).toHaveBeenCalledWith("/faqs/trinoma");
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- MallSwitcher.test.tsx`
Expected: FAIL — TypeScript error, `basePath` does not exist on `MallSwitcherProps`.

- [ ] **Step 3: Implement the basePath prop**

Replace `components/mall-page/MallSwitcher.tsx`:

```tsx
"use client";

import { useRouter } from "next/navigation";
import type { Mall } from "@/sanity/lib/queries";

export type MallSwitcherProps = {
  malls: Pick<Mall, "slug" | "name">[];
  currentSlug: string;
  basePath?: string;
};

export function MallSwitcher({
  malls,
  currentSlug,
  basePath = "/malls",
}: MallSwitcherProps) {
  const router = useRouter();

  return (
    <label className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4 text-sm">
      <span>Viewing mall</span>
      <select
        aria-label="Switch mall"
        value={currentSlug}
        onChange={(event) => router.push(`${basePath}/${event.target.value}`)}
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

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- MallSwitcher.test.tsx`
Expected: PASS, including the existing "navigates to the selected mall on change" test (still expects `/malls/trinoma` with no `basePath` passed).

- [ ] **Step 5: Commit**

```bash
git add components/mall-page/MallSwitcher.tsx tests/unit/MallSwitcher.test.tsx
git commit -m "feat: generalize MallSwitcher with a basePath prop"
```

---

### Task 8: FAQs page

**Files:**
- Create: `components/faqs/FaqListClient.tsx`
- Create: `app/(site)/faqs/[slug]/page.tsx` (replaces nothing — this route doesn't exist yet)
- Create: `tests/unit/FaqListClient.test.tsx`
- Create: `tests/unit/FaqsPage.test.tsx`

**Interfaces:**
- Consumes: `Faq`, `Mall`, `getMallBySlug`, `getMalls`, `getFaqsByMall` from `sanity/lib/queries.ts` (Tasks 1, 3); `renderPlainText` from `components/shared/PortableText.tsx`; `toJsonLdScript` from `components/shared/jsonLd.ts`; `MallSwitcher` (Task 7, `basePath="/faqs"`).
- Produces: `FaqListClient` component (props: `mallName: string`, `faqs: Faq[]`), default-exported `FaqsPage`.

- [ ] **Step 1: Write the failing FaqListClient test**

Create `tests/unit/FaqListClient.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FaqListClient } from "@/components/faqs/FaqListClient";
import type { Faq } from "@/sanity/lib/queries";

const FAQS: Faq[] = [
  {
    _id: "1",
    question: "Is parking available at Glorietta?",
    answer: [{ _type: "block", children: [{ text: "Yes, basement and rooftop parking." }] }],
    topicCategory: "Parking",
    mallSlug: "glorietta",
  },
  {
    _id: "2",
    question: "What are Glorietta's weekday hours?",
    answer: [{ _type: "block", children: [{ text: "10:00 AM to 9:00 PM." }] }],
    topicCategory: "Hours",
    mallSlug: "glorietta",
  },
];

describe("FaqListClient", () => {
  it("renders all FAQs grouped by topic category", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Parking" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hours" })).toBeInTheDocument();
  });

  it("filters by keyword across question and answer text", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    fireEvent.change(screen.getByLabelText("Search FAQs"), {
      target: { value: "rooftop" },
    });
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
    expect(screen.queryByText("What are Glorietta's weekday hours?")).not.toBeInTheDocument();
  });

  it("shows the no-match empty state with the exact documented copy", () => {
    render(<FaqListClient mallName="Glorietta" faqs={FAQS} />);
    fireEvent.change(screen.getByLabelText("Search FAQs"), {
      target: { value: "zzznomatch" },
    });
    expect(screen.getByTestId("faqs-no-results")).toHaveTextContent(
      'No questions match that search. Try a simpler keyword like "parking" or "hours".'
    );
  });

  it("shows the no-FAQs-published empty state when the list is empty", () => {
    render(<FaqListClient mallName="Glorietta" faqs={[]} />);
    expect(screen.getByTestId("faqs-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- FaqListClient.test.tsx`
Expected: FAIL — cannot find module `@/components/faqs/FaqListClient`.

- [ ] **Step 3: Implement FaqListClient**

Create `components/faqs/FaqListClient.tsx`:

```tsx
"use client";

import { useMemo, useState } from "react";
import type { Faq } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type FaqListClientProps = {
  mallName: string;
  faqs: Faq[];
};

export function FaqListClient({ mallName, faqs }: FaqListClientProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return faqs;
    return faqs.filter((faq) => {
      const question = faq.question.toLowerCase();
      const answer = renderPlainText(faq.answer).toLowerCase();
      return question.includes(normalized) || answer.includes(normalized);
    });
  }, [faqs, query]);

  const grouped = useMemo(() => {
    const groups = new Map<string, Faq[]>();
    for (const faq of filtered) {
      const list = groups.get(faq.topicCategory) ?? [];
      list.push(faq);
      groups.set(faq.topicCategory, list);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">FAQs — {mallName}</h1>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search FAQs"
        aria-label="Search FAQs"
        className="mt-4 w-full rounded border border-slate-300 px-3 py-2"
      />

      {faqs.length === 0 ? (
        <p data-testid="faqs-empty-state" className="mt-4 text-slate-600">
          No FAQs published for this mall yet.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="faqs-no-results" className="mt-4 text-slate-600">
          No questions match that search. Try a simpler keyword like &quot;parking&quot; or &quot;hours&quot;.
        </p>
      ) : (
        grouped.map(([category, items]) => (
          <div key={category} className="mt-6">
            <h2 className="text-lg font-semibold">{category}</h2>
            <ul className="mt-2 space-y-2">
              {items.map((faq) => (
                <li key={faq._id}>
                  <details>
                    <summary className="cursor-pointer font-medium">{faq.question}</summary>
                    <p className="mt-2 text-slate-600">{renderPlainText(faq.answer)}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- FaqListClient.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing FaqsPage test**

Create `tests/unit/FaqsPage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall, Faq } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();
const getFaqsByMallMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
  getFaqsByMall: (...args: unknown[]) => getFaqsByMallMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import FaqsPage from "@/app/(site)/faqs/[slug]/page";

const GLORIETTA: Mall = {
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
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: null,
  byBus: null,
  rideHailing: null,
  mainAccessPoints: null,
};

const FAQS: Faq[] = [
  {
    _id: "1",
    question: "Is parking available at Glorietta?",
    answer: [{ _type: "block", children: [{ text: "Yes." }] }],
    topicCategory: "Parking",
    mallSlug: "glorietta",
  },
];

describe("FaqsPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
    getFaqsByMallMock.mockReset();
  });

  it("renders the mall switcher and FAQ list", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getFaqsByMallMock.mockResolvedValueOnce(FAQS);

    const page = await FaqsPage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      FaqsPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm test -- FaqsPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/faqs/[slug]/page`.

- [ ] **Step 7: Implement the FAQs page**

Create `app/(site)/faqs/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { getMallBySlug, getMalls, getFaqsByMall } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { FaqListClient } from "@/components/faqs/FaqListClient";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { renderPlainText } from "@/components/shared/PortableText";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function FaqsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const [malls, faqs] = await Promise.all([getMalls(), getFaqsByMall(slug)]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: renderPlainText(faq.answer),
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(faqJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/faqs" />
      <FaqListClient mallName={mall.name} faqs={faqs} />
    </>
  );
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm test -- FaqsPage.test.tsx`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/faqs/FaqListClient.tsx app/"(site)"/faqs/\[slug\]/page.tsx tests/unit/FaqListClient.test.tsx tests/unit/FaqsPage.test.tsx
git commit -m "feat: add FAQs page with client-side search and topic grouping"
```

---

### Task 9: Parking page

**Files:**
- Create: `components/parking/ParkingSections.tsx`
- Create: `app/(site)/parking/[slug]/page.tsx`
- Create: `tests/unit/ParkingSections.test.tsx`
- Create: `tests/unit/ParkingPage.test.tsx`

**Interfaces:**
- Consumes: `Mall`, `getMallBySlug`, `getMalls` from `sanity/lib/queries.ts`; `renderPlainText`; `toJsonLdScript`; `MallSwitcher` (`basePath="/parking"`).
- Produces: `ParkingSections` component (props: `mall: Mall`), default-exported `ParkingPage`.

- [ ] **Step 1: Write the failing ParkingSections test**

Create `tests/unit/ParkingSections.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ParkingSections } from "@/components/parking/ParkingSections";
import type { Mall } from "@/sanity/lib/queries";

function makeMall(overrides: Partial<Mall>): Mall {
  return {
    _id: "1",
    name: "Glorietta",
    slug: "glorietta",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: [{ _type: "block", children: [{ text: "PHP 40 for the first 3 hours." }] }],
    geoCoordinates: null,
    heroImageUrl: null,
    parkingEntrances: null,
    parkingExits: null,
    parkingZones: null,
    parkingNotes: null,
    byTrain: null,
    byBus: null,
    rideHailing: null,
    mainAccessPoints: null,
    ...overrides,
  };
}

describe("ParkingSections", () => {
  it("renders the short-answer summary and the always-on real-time note", () => {
    render(<ParkingSections mall={makeMall({})} />);
    expect(screen.getByText("PHP 40 for the first 3 hours.")).toBeInTheDocument();
    expect(
      screen.getByText(/Real-time parking availability and cashless payment are coming in a later phase/)
    ).toBeInTheDocument();
  });

  it("renders entrances, exits, zones, and notes when present", () => {
    render(
      <ParkingSections
        mall={makeMall({
          parkingEntrances: [{ name: "Palm Drive Entrance", direction: "From Ayala Avenue" }],
          parkingExits: [{ name: "Palm Drive Exit", direction: null }],
          parkingZones: [{ name: "Basement 1", description: "Closest to the main wing." }],
          parkingNotes: ["Expect longer queues on weekends."],
        })}
      />
    );
    expect(screen.getByText(/Palm Drive Entrance/)).toBeInTheDocument();
    expect(screen.getByText("Palm Drive Exit")).toBeInTheDocument();
    expect(screen.getByText("Basement 1")).toBeInTheDocument();
    expect(screen.getByText("Expect longer queues on weekends.")).toBeInTheDocument();
  });

  it("omits optional sections when absent instead of breaking", () => {
    render(<ParkingSections mall={makeMall({})} />);
    expect(screen.queryByRole("heading", { name: "Entrances" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Exits" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Parking Zones" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Good to Know" })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- ParkingSections.test.tsx`
Expected: FAIL — cannot find module `@/components/parking/ParkingSections`.

- [ ] **Step 3: Implement ParkingSections**

Create `components/parking/ParkingSections.tsx`:

```tsx
import type { Mall } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type ParkingSectionsProps = {
  mall: Mall;
};

export function ParkingSections({ mall }: ParkingSectionsProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Parking — {mall.name}</h1>

      <div className="mt-4 rounded-lg border border-slate-200 p-4">
        <h2 className="font-semibold">Short Answer</h2>
        <p className="mt-2 text-slate-600">{renderPlainText(mall.parkingSummary)}</p>
      </div>

      {mall.parkingEntrances && mall.parkingEntrances.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Entrances</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingEntrances.map((entrance, i) => (
              <li key={i}>
                {entrance.name}
                {entrance.direction ? ` — ${entrance.direction}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingExits && mall.parkingExits.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Exits</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingExits.map((exit, i) => (
              <li key={i}>
                {exit.name}
                {exit.direction ? ` — ${exit.direction}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingZones && mall.parkingZones.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Parking Zones</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingZones.map((zone, i) => (
              <li key={i}>
                <span className="font-medium">{zone.name}</span> — {zone.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingNotes && mall.parkingNotes.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Good to Know</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 text-sm text-slate-500">
        Real-time parking availability and cashless payment are coming in a later phase.
      </p>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- ParkingSections.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing ParkingPage test**

Create `tests/unit/ParkingPage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import ParkingPage from "@/app/(site)/parking/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [{ _type: "block", children: [{ text: "PHP 40 for the first 3 hours." }] }],
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: null,
  byBus: null,
  rideHailing: null,
  mainAccessPoints: null,
};

describe("ParkingPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
  });

  it("renders the mall switcher and parking short answer", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await ParkingPage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
    expect(screen.getByText("PHP 40 for the first 3 hours.")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      ParkingPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm test -- ParkingPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/parking/[slug]/page`.

- [ ] **Step 7: Implement the Parking page**

Create `app/(site)/parking/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { getMallBySlug, getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { ParkingSections } from "@/components/parking/ParkingSections";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { renderPlainText } from "@/components/shared/PortableText";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function ParkingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const malls = await getMalls();

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: mall.name,
    amenityFeature: {
      "@type": "ParkingFacility",
      name: `${mall.name} Parking`,
      description: renderPlainText(mall.parkingSummary),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/parking" />
      <ParkingSections mall={mall} />
    </>
  );
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm test -- ParkingPage.test.tsx`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add components/parking/ParkingSections.tsx app/"(site)"/parking/\[slug\]/page.tsx tests/unit/ParkingSections.test.tsx tests/unit/ParkingPage.test.tsx
git commit -m "feat: add Parking page"
```

---

### Task 10: Getting Here page

**Files:**
- Create: `components/getting-here/TransportSection.tsx`
- Create: `components/getting-here/MapPlaceholder.tsx`
- Create: `app/(site)/getting-here/[slug]/page.tsx`
- Create: `tests/unit/GettingHerePage.test.tsx`

**Interfaces:**
- Consumes: `Mall`, `getMallBySlug`, `getMalls`; `renderPlainText`; `toJsonLdScript`; `MallSwitcher` (`basePath="/getting-here"`).
- Produces: `TransportSection` (props: `title: string`, `blocks: PortableTextBlock[] | null`), `MapPlaceholder` (props: `mall: Pick<Mall, "name" | "location" | "geoCoordinates">`), default-exported `GettingHerePage`.

- [ ] **Step 1: Implement TransportSection (no separate unit test file — covered via the page test in Step 4, following the same level of granularity as `MallQuickFacts`, which also has no dedicated test file)**

Create `components/getting-here/TransportSection.tsx`:

```tsx
import type { PortableTextBlock } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type TransportSectionProps = {
  title: string;
  blocks: PortableTextBlock[] | null;
};

export function TransportSection({ title, blocks }: TransportSectionProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-slate-600">{renderPlainText(blocks)}</p>
    </div>
  );
}
```

- [ ] **Step 2: Implement MapPlaceholder**

Create `components/getting-here/MapPlaceholder.tsx`:

```tsx
import type { Mall } from "@/sanity/lib/queries";

export type MapPlaceholderProps = {
  mall: Pick<Mall, "name" | "location" | "geoCoordinates">;
};

export function MapPlaceholder({ mall }: MapPlaceholderProps) {
  return (
    <div
      aria-label="Map"
      className="mt-6 rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-600"
    >
      <p className="font-medium">{mall.name}</p>
      <p className="mt-1 text-sm">{mall.location}</p>
      {mall.geoCoordinates && (
        <p className="mt-1 text-xs text-slate-500">
          {mall.geoCoordinates.lat.toFixed(4)}, {mall.geoCoordinates.lng.toFixed(4)}
        </p>
      )}
      <p className="mt-3 text-sm">
        Map coming soon. Switch malls above to update this page.
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Write the failing GettingHerePage test**

Create `tests/unit/GettingHerePage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import GettingHerePage from "@/app/(site)/getting-here/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [],
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: [{ _type: "block", children: [{ text: "Ayala Station, 5-minute walk." }] }],
  byBus: null,
  rideHailing: null,
  mainAccessPoints: ["Palm Drive Entrance"],
};

describe("GettingHerePage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
  });

  it("renders the intro, transport sections present, access points, and map placeholder", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await GettingHerePage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(
      screen.getByText(/Glorietta is reachable by train, bus, and ride-hailing/)
    ).toBeInTheDocument();
    expect(screen.getByText("Ayala Station, 5-minute walk.")).toBeInTheDocument();
    expect(screen.getByText("Palm Drive Entrance")).toBeInTheDocument();
    expect(screen.getByText(/Map coming soon/)).toBeInTheDocument();
  });

  it("hides a transport section with no content for the mall", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await GettingHerePage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.queryByRole("heading", { name: "By Bus" })).not.toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      GettingHerePage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npm test -- GettingHerePage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/getting-here/[slug]/page`.

- [ ] **Step 5: Implement the Getting Here page**

Create `app/(site)/getting-here/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { getMallBySlug, getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { TransportSection } from "@/components/getting-here/TransportSection";
import { MapPlaceholder } from "@/components/getting-here/MapPlaceholder";
import { toJsonLdScript } from "@/components/shared/jsonLd";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function GettingHerePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const malls = await getMalls();

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: mall.name,
    address: mall.location,
    ...(mall.geoCoordinates
      ? { geo: { "@type": "GeoCoordinates", latitude: mall.geoCoordinates.lat, longitude: mall.geoCoordinates.lng } }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/getting-here" />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Getting Here — {mall.name}</h1>
        <p className="mt-2 text-slate-600">
          {mall.name} is reachable by train, bus, and ride-hailing, with signposted pedestrian
          access from the main road.
        </p>

        <TransportSection title="By Train" blocks={mall.byTrain} />
        <TransportSection title="By Bus" blocks={mall.byBus} />
        <TransportSection title="Ride-hailing" blocks={mall.rideHailing} />

        {mall.mainAccessPoints && mall.mainAccessPoints.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">Main Access Points</h2>
            <ul className="mt-2 space-y-1">
              {mall.mainAccessPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        )}

        <MapPlaceholder mall={mall} />
      </section>
    </>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npm test -- GettingHerePage.test.tsx`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add components/getting-here app/"(site)"/getting-here/\[slug\]/page.tsx tests/unit/GettingHerePage.test.tsx
git commit -m "feat: add Getting Here page with static map placeholder"
```

---

### Task 11: Plan Your Visit hub

**Files:**
- Create: `components/plan-your-visit/TopicTile.tsx`
- Modify: `app/(site)/plan-your-visit/page.tsx` (currently a `ComingSoon` stub)
- Create: `tests/unit/PlanYourVisitPage.test.tsx`

**Interfaces:**
- Consumes: `getMalls` from `sanity/lib/queries.ts`; `MallSwitcher` (`basePath="/plan-your-visit"`).
- Produces: `TopicTile` component (props: `label: string`, `href: string`, `description: string`, `comingSoon?: boolean`), default-exported `PlanYourVisitPage`.

- [ ] **Step 1: Implement TopicTile (simple presentational component, covered via the page test in Step 3)**

Create `components/plan-your-visit/TopicTile.tsx`:

```tsx
import Link from "next/link";

export type TopicTileProps = {
  label: string;
  href: string;
  description: string;
  comingSoon?: boolean;
};

export function TopicTile({ label, href, description, comingSoon = false }: TopicTileProps) {
  if (comingSoon) {
    return (
      <div className="rounded-lg border border-slate-200 p-4 opacity-60">
        <h2 className="font-semibold">{label}</h2>
        <p className="text-sm text-slate-600">{description}</p>
        <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Coming soon</p>
      </div>
    );
  }

  return (
    <Link href={href} className="rounded-lg border border-slate-200 p-4 hover:border-slate-400">
      <h2 className="font-semibold">{label}</h2>
      <p className="text-sm text-slate-600">{description}</p>
    </Link>
  );
}
```

- [ ] **Step 2: Write the failing PlanYourVisitPage test**

Create `tests/unit/PlanYourVisitPage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import PlanYourVisitPage from "@/app/(site)/plan-your-visit/page";

const MALLS: Pick<Mall, "slug" | "name">[] = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

describe("PlanYourVisitPage", () => {
  beforeEach(() => {
    getMallsMock.mockReset();
  });

  it("renders the intro, four topic tiles, and the mall switcher defaulted to the first mall", async () => {
    getMallsMock.mockResolvedValueOnce(MALLS);

    const page = await PlanYourVisitPage();
    render(page);

    expect(screen.getByText(/Everything You Need Before You Go/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /FAQs/ })).toHaveAttribute(
      "href",
      "/faqs/glorietta"
    );
    expect(screen.getByRole("link", { name: /Parking/ })).toHaveAttribute(
      "href",
      "/parking/glorietta"
    );
    expect(screen.getByRole("link", { name: /Getting Here/ })).toHaveAttribute(
      "href",
      "/getting-here/glorietta"
    );
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
  });

  it("renders an empty state when no malls are published", async () => {
    getMallsMock.mockResolvedValueOnce([]);

    const page = await PlanYourVisitPage();
    render(page);

    expect(screen.getByTestId("plan-your-visit-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- PlanYourVisitPage.test.tsx`
Expected: FAIL — page still renders the `ComingSoon` stub, none of the expected links/labels exist.

- [ ] **Step 4: Implement the Plan Your Visit hub**

Replace `app/(site)/plan-your-visit/page.tsx`:

```tsx
import { getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { TopicTile } from "@/components/plan-your-visit/TopicTile";

export default async function PlanYourVisitPage() {
  const malls = await getMalls();

  if (malls.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Plan Your Visit</h1>
        <p data-testid="plan-your-visit-empty-state" className="mt-2 text-slate-600">
          No malls are published yet — check back soon.
        </p>
      </section>
    );
  }

  const currentSlug = malls[0].slug;

  return (
    <>
      <MallSwitcher malls={malls} currentSlug={currentSlug} basePath="/plan-your-visit" />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Plan Your Visit</h1>
        <p className="mt-2 text-slate-600">
          Everything You Need Before You Go — Parking, directions, and the questions visitors ask
          most.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <TopicTile
            label="FAQs"
            href={`/faqs/${currentSlug}`}
            description="Answers to common visitor questions"
          />
          <TopicTile
            label="Parking"
            href={`/parking/${currentSlug}`}
            description="Entrances, exits, and parking zones"
          />
          <TopicTile
            label="Getting Here"
            href={`/getting-here/${currentSlug}`}
            description="Train, bus, and ride-hailing directions"
          />
          <TopicTile
            label="Indoor Navigation"
            href="#"
            description="Step-by-step directions inside the mall"
            comingSoon
          />
        </div>
      </section>
    </>
  );
}
```

Note: `/plan-your-visit` itself doesn't take a `[slug]` route param — it always redirects tile links to the first mall (A1: "no mall selected: hub opens with first available mall"). Switching malls via `MallSwitcher` here navigates to `/plan-your-visit/${slug}`, which doesn't exist as a route; that's acceptable for this phase since the PRD's requirement is that the switcher persists across the FAQs/Parking/Getting Here sub-pages themselves (FR-ALMI-008's validation rule), not on the hub. If this proves confusing in practice, a follow-up could make the hub itself slug-aware — out of scope here per the approved spec.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- PlanYourVisitPage.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/plan-your-visit/TopicTile.tsx app/"(site)"/plan-your-visit/page.tsx tests/unit/PlanYourVisitPage.test.tsx
git commit -m "feat: build real Plan Your Visit hub"
```

---

### Task 12: Events Listing page

**Files:**
- Create: `components/events/EventCard.tsx`
- Create: `components/events/EventsListingClient.tsx`
- Modify: `app/(site)/events/page.tsx` (currently a `ComingSoon` stub)
- Create: `tests/unit/EventsListingClient.test.tsx`

**Interfaces:**
- Consumes: `Event`, `Mall`, `getEvents`, `getMalls` from `sanity/lib/queries.ts`; `formatEventDate` from `components/shared/formatDate.ts`.
- Produces: `EventCard` (props: `event: Event`), `EventsListingClient` (props: `events: Event[]`, `malls: Pick<Mall,"slug"|"name">[]`), default-exported `EventsPage`.

- [ ] **Step 1: Implement EventCard (covered via EventsListingClient's tests in Step 3)**

Create `components/events/EventCard.tsx`:

```tsx
import Link from "next/link";
import type { Event } from "@/sanity/lib/queries";
import { formatEventDate } from "@/components/shared/formatDate";

export type EventCardProps = {
  event: Event;
};

export function EventCard({ event }: EventCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{event.name}</h3>
      <p className="text-sm text-slate-600">
        {event.mallName} · {formatEventDate(event.startDatetime)}
      </p>
      <Link href={`/events/${event.slug}`} className="mt-2 inline-block text-sm underline">
        View event →
      </Link>
    </li>
  );
}
```

- [ ] **Step 2: Write the failing EventsListingClient test**

Create `tests/unit/EventsListingClient.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Event } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { EventsListingClient } from "@/components/events/EventsListingClient";

const MALLS = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

const EVENTS: Event[] = [
  {
    _id: "1",
    name: "Glorietta Summer Bazaar",
    slug: "glorietta-summer-bazaar",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    startDatetime: "2026-08-10T10:00:00Z",
    endDatetime: null,
    description: [],
    registrationEnabled: false,
  },
  {
    _id: "2",
    name: "TriNoma Food Fest",
    slug: "trinoma-food-fest",
    mallName: "TriNoma",
    mallSlug: "trinoma",
    startDatetime: "2026-09-05T11:00:00Z",
    endDatetime: null,
    description: [],
    registrationEnabled: true,
  },
];

describe("EventsListingClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every event by default", () => {
    render(<EventsListingClient events={EVENTS} malls={MALLS} />);
    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
  });

  it("filters by mall and syncs the URL", () => {
    render(<EventsListingClient events={EVENTS} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by mall"), {
      target: { value: "trinoma" },
    });
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
    expect(screen.queryByText("Glorietta Summer Bazaar")).not.toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/events?mall=trinoma", { scroll: false });
  });

  it("shows the no-upcoming-events empty state when there are no events at all", () => {
    render(<EventsListingClient events={[]} malls={MALLS} />);
    expect(screen.getByTestId("events-listing-empty-state")).toHaveTextContent(
      "No upcoming events. Check back later."
    );
  });

  it("shows the no-results state and clears the filter", () => {
    mockSearch = "mall=trinoma";
    const glorietaOnly = [EVENTS[0]];
    render(<EventsListingClient events={glorietaOnly} malls={MALLS} />);
    expect(screen.getByTestId("events-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- EventsListingClient.test.tsx`
Expected: FAIL — cannot find module `@/components/events/EventsListingClient`.

- [ ] **Step 4: Implement EventsListingClient**

Create `components/events/EventsListingClient.tsx`:

```tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EventCard } from "./EventCard";
import type { Event, Mall } from "@/sanity/lib/queries";

export type EventsListingClientProps = {
  events: Event[];
  malls: Pick<Mall, "slug" | "name">[];
};

function canonicalQuery(queryString: string) {
  return Array.from(new URLSearchParams(queryString).entries())
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("&");
}

export function EventsListingClient({ events, malls }: EventsListingClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mall, setMall] = useState(searchParams.get("mall") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (mall) params.set("mall", mall);
    const queryString = params.toString();
    if (canonicalQuery(queryString) === canonicalQuery(searchParams.toString())) {
      return;
    }
    router.push(queryString ? `/events?${queryString}` : "/events", { scroll: false });
  }, [mall, router, searchParams]);

  const filtered = useMemo(() => {
    return events.filter((event) => mall === "" || event.mallSlug === mall);
  }, [events, mall]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Events</h1>

      <div className="mt-4">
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
      </div>

      {events.length === 0 ? (
        <p data-testid="events-listing-empty-state" className="mt-4 text-slate-600">
          No upcoming events. Check back later.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="events-no-results" className="mt-4 text-slate-600">
          No upcoming events for this mall yet.{" "}
          <button type="button" onClick={() => setMall("")} className="underline">
            Clear filter
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- EventsListingClient.test.tsx`
Expected: PASS.

- [ ] **Step 6: Implement the Events page route**

Replace `app/(site)/events/page.tsx`:

```tsx
import { Suspense } from "react";
import { getEvents, getMalls } from "@/sanity/lib/queries";
import { EventsListingClient } from "@/components/events/EventsListingClient";

export default async function EventsPage() {
  const [events, malls] = await Promise.all([getEvents(), getMalls()]);

  return (
    <Suspense>
      <EventsListingClient events={events} malls={malls} />
    </Suspense>
  );
}
```

- [ ] **Step 7: Run the full suite**

Run: `npm test`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add components/events/EventCard.tsx components/events/EventsListingClient.tsx app/"(site)"/events/page.tsx tests/unit/EventsListingClient.test.tsx
git commit -m "feat: build real Events Listing page"
```

---

### Task 13: Event Detail page

**Files:**
- Create: `components/events/MoreEvents.tsx`
- Create: `app/(site)/events/[slug]/page.tsx`
- Create: `tests/unit/EventDetailPage.test.tsx`

**Interfaces:**
- Consumes: `Event`, `getEventBySlug`, `getEvents`, `getUpcomingEventsExcluding` from `sanity/lib/queries.ts`; `formatEventDateTime`/`formatEventDate`; `ArticleBody` from `components/articles/ArticleBody.tsx` (generic Portable Text renderer, reused as-is); `toJsonLdScript`.
- Produces: `MoreEvents` (props: `events: Pick<Event,"_id"|"slug"|"name"|"mallName"|"startDatetime">[]`), default-exported `EventDetailPage`.

- [ ] **Step 1: Implement MoreEvents (covered via the page test in Step 3)**

Create `components/events/MoreEvents.tsx`:

```tsx
import Link from "next/link";
import type { Event } from "@/sanity/lib/queries";
import { formatEventDate } from "@/components/shared/formatDate";

export type MoreEventsProps = {
  events: Pick<Event, "_id" | "slug" | "name" | "mallName" | "startDatetime">[];
};

export function MoreEvents({ events }: MoreEventsProps) {
  if (events.length === 0) return null;

  return (
    <section aria-label="More Events" className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-lg font-semibold">More Events</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {events.map((event) => (
          <li key={event._id}>
            <Link href={`/events/${event.slug}`} className="underline">
              {event.name}
            </Link>
            <p className="text-sm text-slate-600">
              {event.mallName} · {formatEventDate(event.startDatetime)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 2: Write the failing EventDetailPage test**

Create `tests/unit/EventDetailPage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Event } from "@/sanity/lib/queries";

const getEventBySlugMock = vi.fn();
const getEventsMock = vi.fn();

vi.mock("@/sanity/lib/queries", async () => {
  const actual = await vi.importActual<typeof import("@/sanity/lib/queries")>(
    "@/sanity/lib/queries"
  );
  return {
    ...actual,
    getEventBySlug: (...args: unknown[]) => getEventBySlugMock(...args),
    getEvents: (...args: unknown[]) => getEventsMock(...args),
  };
});

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

import EventDetailPage from "@/app/(site)/events/[slug]/page";

const BAZAAR: Event = {
  _id: "1",
  name: "Glorietta Summer Bazaar",
  slug: "glorietta-summer-bazaar",
  mallName: "Glorietta",
  mallSlug: "glorietta",
  startDatetime: "2026-08-10T10:00:00Z",
  endDatetime: "2026-08-10T20:00:00Z",
  description: [{ _type: "block", children: [{ text: "A weekend bazaar with local vendors." }] }],
  registrationEnabled: true,
};

const OTHER_EVENT: Event = {
  _id: "2",
  name: "TriNoma Food Fest",
  slug: "trinoma-food-fest",
  mallName: "TriNoma",
  mallSlug: "trinoma",
  startDatetime: "2026-09-05T11:00:00Z",
  endDatetime: null,
  description: [],
  registrationEnabled: false,
};

describe("EventDetailPage", () => {
  beforeEach(() => {
    getEventBySlugMock.mockReset();
    getEventsMock.mockReset();
  });

  it("renders event details, the registration note, and More Events", async () => {
    getEventBySlugMock.mockResolvedValueOnce(BAZAAR);
    getEventsMock.mockResolvedValueOnce([BAZAAR, OTHER_EVENT]);

    const page = await EventDetailPage({
      params: Promise.resolve({ slug: "glorietta-summer-bazaar" }),
    });
    render(page);

    expect(screen.getByRole("heading", { name: "Glorietta Summer Bazaar" })).toBeInTheDocument();
    expect(screen.getByText("A weekend bazaar with local vendors.")).toBeInTheDocument();
    expect(screen.getByText(/Registration opens soon/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "More Events" })).toBeInTheDocument();
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
  });

  it("omits the registration section when registrationEnabled is false", async () => {
    getEventBySlugMock.mockResolvedValueOnce(OTHER_EVENT);
    getEventsMock.mockResolvedValueOnce([OTHER_EVENT]);

    const page = await EventDetailPage({
      params: Promise.resolve({ slug: "trinoma-food-fest" }),
    });
    render(page);

    expect(screen.queryByText(/Registration opens soon/)).not.toBeInTheDocument();
  });

  it("calls notFound for a past, unpublished, or unknown slug", async () => {
    getEventBySlugMock.mockResolvedValueOnce(null);

    await expect(
      EventDetailPage({ params: Promise.resolve({ slug: "does-not-exist" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- EventDetailPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/events/[slug]/page`.

- [ ] **Step 4: Implement the Event Detail page**

Create `app/(site)/events/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getEventBySlug, getEvents, getUpcomingEventsExcluding } from "@/sanity/lib/queries";
import { formatEventDateTime } from "@/components/shared/formatDate";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { MoreEvents } from "@/components/events/MoreEvents";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((event) => ({ slug: event.slug }));
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const allEvents = await getEvents();
  const moreEvents = getUpcomingEventsExcluding(event, allEvents);

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    startDate: event.startDatetime,
    ...(event.endDatetime ? { endDate: event.endDatetime } : {}),
    location: { "@type": "Place", name: event.mallName },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(eventJsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/events" className="text-sm underline">
          ← All events
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{event.name}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {event.mallName} · {formatEventDateTime(event.startDatetime)}
        </p>
        <ArticleBody blocks={event.description} />

        {event.registrationEnabled && (
          <section
            aria-label="Want to register?"
            className="mt-8 rounded-lg border border-slate-200 p-4"
          >
            <h2 className="font-semibold">Want to register?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Registration opens soon — coming in a later phase.
            </p>
          </section>
        )}

        <MoreEvents events={moreEvents} />
      </article>
    </>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- EventDetailPage.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/events/MoreEvents.tsx app/"(site)"/events/\[slug\]/page.tsx tests/unit/EventDetailPage.test.tsx
git commit -m "feat: add Event Detail page"
```

---

### Task 14: Wire Home's EventsStrip and Mall Page's MallEventsPreview to real data

**Files:**
- Modify: `app/(site)/page.tsx`
- Modify: `components/mall-page/MallEventsPreview.tsx`
- Modify: `app/(site)/malls/[slug]/page.tsx`
- Modify: `tests/unit/Home.test.tsx`
- Modify: `tests/unit/MallPage.test.tsx`

**Interfaces:**
- Consumes: `getEvents` from `sanity/lib/queries.ts`; existing `EventPreview` type from `components/home/EventsStrip.tsx`; `formatEventDate`.
- Produces: `MallEventsPreviewProps` gains `events: EventPreview[]` (replacing the mall-name-only, always-empty version).

- [ ] **Step 1: Write the failing Home.test.tsx additions**

In `tests/unit/Home.test.tsx`, update the mock to include `getEvents`:

```ts
const getArticlesMock = vi.fn();
const getEventsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getArticles: (...args: unknown[]) => getArticlesMock(...args),
  getEvents: (...args: unknown[]) => getEventsMock(...args),
}));
```

Add `getEventsMock.mockReset();` to the existing `beforeEach`. Add `getEventsMock.mockResolvedValueOnce([])` to every existing test's arrangement (each currently only sets up `getArticlesMock`). Then add:

```ts
  it("renders real upcoming events in the events strip when published", async () => {
    getArticlesMock.mockResolvedValueOnce([]);
    getEventsMock.mockResolvedValueOnce([
      {
        _id: "1",
        name: "Glorietta Summer Bazaar",
        slug: "glorietta-summer-bazaar",
        mallName: "Glorietta",
        mallSlug: "glorietta",
        startDatetime: "2026-08-10T10:00:00Z",
        endDatetime: null,
        description: [],
        registrationEnabled: false,
      },
    ]);
    render(await HomePage());
    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
    expect(screen.queryByTestId("events-empty-state")).not.toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Home.test.tsx`
Expected: FAIL — `HomePage` still renders the hardcoded empty `UPCOMING_EVENTS` array.

- [ ] **Step 3: Wire Home's EventsStrip**

Replace `app/(site)/page.tsx`:

```tsx
import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";
import { getArticles, getEvents } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";
import { formatEventDate } from "@/components/shared/formatDate";

export default async function HomePage() {
  const [articles, events] = await Promise.all([getArticles(), getEvents()]);

  const featuredArticles: ArticlePreview[] = articles.slice(0, 3).map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: renderPlainText(article.shortAnswer),
  }));

  const upcomingEvents: EventPreview[] = events.slice(0, 3).map((event) => ({
    slug: event.slug,
    name: event.name,
    mallName: event.mallName,
    startDate: formatEventDate(event.startDatetime),
  }));

  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={featuredArticles} />
      <EventsStrip events={upcomingEvents} />
    </>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- Home.test.tsx`
Expected: PASS.

- [ ] **Step 5: Write the failing MallPage.test.tsx addition**

In `tests/unit/MallPage.test.tsx`, add `getEvents` to the mocked module:

```ts
const getEventsMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
  getStores: (...args: unknown[]) => getStoresMock(...args),
  getEvents: (...args: unknown[]) => getEventsMock(...args),
}));
```

Add `getEventsMock.mockReset();` to `beforeEach`, and `getEventsMock.mockResolvedValueOnce([])` to the two existing tests that currently mock `getStores`. Then add a new test:

```ts
  it("shows real upcoming events for this mall in the events preview", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getStoresMock.mockResolvedValueOnce(STORES);
    getEventsMock.mockResolvedValueOnce([
      {
        _id: "1",
        name: "Glorietta Summer Bazaar",
        slug: "glorietta-summer-bazaar",
        mallName: "Glorietta",
        mallSlug: "glorietta",
        startDatetime: "2026-08-10T10:00:00Z",
        endDatetime: null,
        description: [],
        registrationEnabled: false,
      },
    ]);

    const page = await MallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
    expect(screen.queryByTestId("mall-events-empty-state")).not.toBeInTheDocument();
  });
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm test -- MallPage.test.tsx`
Expected: FAIL — `MallEventsPreview` doesn't accept an `events` prop yet, and `MallPage` doesn't fetch/filter events.

- [ ] **Step 7: Update MallEventsPreview to accept real events**

Replace `components/mall-page/MallEventsPreview.tsx`:

```tsx
import Link from "next/link";
import type { EventPreview } from "@/components/home/EventsStrip";

export type MallEventsPreviewProps = {
  mallName: string;
  events: EventPreview[];
};

export function MallEventsPreview({ mallName, events }: MallEventsPreviewProps) {
  return (
    <section
      aria-label={`Happening at ${mallName}`}
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <h2 className="text-xl font-semibold">Happening at {mallName}</h2>
      {events.length === 0 ? (
        <p data-testid="mall-events-empty-state" className="mt-2 text-slate-600">
          No upcoming events at this mall.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {events.map((event) => (
            <li key={event.slug} className="rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold">{event.name}</h3>
              <p className="text-sm text-slate-600">{event.startDate}</p>
              <Link href={`/events/${event.slug}`} className="mt-2 inline-block text-sm underline">
                View event →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 8: Update the Mall Page route to fetch and filter events, and migrate its JSON-LD to toJsonLdScript**

Replace `app/(site)/malls/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { getMallBySlug, getMalls, getStores, getEvents } from "@/sanity/lib/queries";
import { MallEssentials } from "@/components/mall-page/MallEssentials";
import { MallQuickFacts } from "@/components/mall-page/MallQuickFacts";
import { MallStoresPreview } from "@/components/mall-page/MallStoresPreview";
import { MallEventsPreview } from "@/components/mall-page/MallEventsPreview";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { formatEventDate } from "@/components/shared/formatDate";
import type { EventPreview } from "@/components/home/EventsStrip";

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

  const [malls, stores, events] = await Promise.all([
    getMalls(),
    getStores(),
    getEvents(),
  ]);
  const mallStores = stores.filter((store) => store.mallSlug === slug);
  const mallEvents: EventPreview[] = events
    .filter((event) => event.mallSlug === slug)
    .map((event) => ({
      slug: event.slug,
      name: event.name,
      mallName: event.mallName,
      startDate: formatEventDate(event.startDatetime),
    }));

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
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} />
      <MallEssentials mall={mall} />
      <MallQuickFacts mall={mall} />
      <MallStoresPreview mallSlug={slug} stores={mallStores} />
      <MallEventsPreview mallName={mall.name} events={mallEvents} />
    </>
  );
}
```

- [ ] **Step 9: Run the tests to verify they pass**

Run: `npm test -- MallPage.test.tsx Home.test.tsx`
Expected: PASS.

- [ ] **Step 10: Run the full suite**

Run: `npm test`
Expected: PASS, all files.

- [ ] **Step 11: Commit**

```bash
git add app/"(site)"/page.tsx components/mall-page/MallEventsPreview.tsx app/"(site)"/malls/\[slug\]/page.tsx tests/unit/Home.test.tsx tests/unit/MallPage.test.tsx
git commit -m "feat: wire Home and Mall Page events strips to real event data"
```

---

### Task 15: Playwright e2e coverage

**Files:**
- Create: `tests/e2e/visit-planning.spec.ts`

**Interfaces:**
- Consumes: seeded data from Task 5 (`FAQS_SEED`, `EVENTS_SEED`, `MALLS_SEED`) — requires the seed script to have been run against the connected Sanity project before this suite runs.

- [ ] **Step 1: Write the e2e spec**

Create `tests/e2e/visit-planning.spec.ts`:

```ts
// tests/e2e/visit-planning.spec.ts
import { test, expect } from "@playwright/test";

test("plan your visit hub links to FAQs, Parking, and Getting Here for the default mall", async ({
  page,
}) => {
  await page.goto("/plan-your-visit");

  await expect(page.getByRole("heading", { name: "Plan Your Visit" })).toBeVisible();
  await expect(page.getByText("Coming soon")).toBeVisible();

  await page.getByRole("link", { name: /FAQs/ }).click();
  // Malls are ordered alphabetically by name (getMalls() → order(name asc));
  // "Ayala Malls Manila Bay" sorts before "Glorietta", so it's the default.
  await expect(page).toHaveURL(/\/faqs\/ayala-malls-manila-bay$/);
  await expect(page.getByLabel("Switch mall")).toBeVisible();
});

test("mall switcher persists across FAQs, Parking, and Getting Here", async ({ page }) => {
  await page.goto("/faqs/glorietta");
  await page.getByLabel("Switch mall").selectOption("trinoma");
  await expect(page).toHaveURL(/\/faqs\/trinoma$/);

  await page.goto("/parking/trinoma");
  await expect(page.getByLabel("Switch mall")).toHaveValue("trinoma");

  await page.goto("/getting-here/trinoma");
  await expect(page.getByLabel("Switch mall")).toHaveValue("trinoma");
});

test("FAQ search with no match shows the documented empty state", async ({ page }) => {
  await page.goto("/faqs/glorietta");
  await page.getByLabel("Search FAQs").fill("zzznonexistentquery");
  await expect(page.getByTestId("faqs-no-results")).toContainText(
    'No questions match that search. Try a simpler keyword like "parking" or "hours".'
  );
});

test("events listing filters by mall and links to event detail with More Events", async ({
  page,
}) => {
  await page.goto("/events");

  await expect(page.getByRole("heading", { name: "Events" })).toBeVisible();
  await page.getByLabel("Filter by mall").selectOption("trinoma");
  await expect(page).toHaveURL(/mall=trinoma/);

  await page.getByRole("link", { name: /View event/ }).first().click();
  await expect(page).toHaveURL(/\/events\/trinoma-/);
  await expect(page.getByRole("link", { name: "← All events" })).toBeVisible();
});

test("a past or unpublished event slug 404s", async ({ page }) => {
  const response = await page.goto("/events/does-not-exist");
  expect(response?.status()).toBe(404);
});
```

- [ ] **Step 2: Run the e2e suite**

Run: `npm run test:e2e -- visit-planning.spec.ts`
Expected: PASS, all 5 tests (requires the dev server running against a Sanity project seeded via Task 5's `npm run seed`).

- [ ] **Step 3: Run the full unit and e2e suites together as a final check**

Run: `npm test && npm run test:e2e`
Expected: PASS, entire suite (unit + e2e, all sub-projects).

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/visit-planning.spec.ts
git commit -m "test: add e2e coverage for Plan Your Visit, FAQs, Parking, Getting Here, Events"
```
