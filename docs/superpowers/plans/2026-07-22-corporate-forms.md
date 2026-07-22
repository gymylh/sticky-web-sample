# Corporate Forms Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Careers, Leasing, and Space at One Ayala pages with working inquiry forms, backed by a mock form-routing/submission-logging system, per [docs/superpowers/specs/2026-07-22-corporate-forms-design.md](../specs/2026-07-22-corporate-forms-design.md).

**Architecture:** A `formRouting` Sanity content type resolves a nominated email per form. A shared `submitInquiry` Server Action helper validates input, checks a honeypot, resolves routing, and appends a JSON record to `data/submissions.json` (a SmartSheet stub is invoked fire-and-forget for Space at One Ayala only). A shared `InquiryForm` client component renders any field-config array against that helper via React 19's `useActionState`. Three thin page/fields/actions triples (Careers, Leasing, Space at One Ayala) configure the shared pieces per FR-013/014/015.

**Tech Stack:** Next.js 15 (App Router, Server Actions), React 19 (`useActionState`), TypeScript, Sanity, Tailwind CSS, Vitest + React Testing Library, Playwright. No new npm dependencies.

## Global Constraints

- Run `nvm use 20` before any `npm`/`vitest`/`playwright` command in this environment — the default shell Node (16) breaks the toolchain.
- No new npm dependencies. Use `node:fs/promises`, `node:fs`, `node:path`, and global `crypto.randomUUID()` (Node 20 built-in) — not a validation library, not `@testing-library/user-event` (this codebase uses `fireEvent`, not `userEvent`).
- Submissions persist to `data/submissions.json` (create the file/dir on first write) plus `console.log` — never a Sanity document (submissions are events, not CMS records).
- Form routing is a new Sanity document type `formRouting`: `formType` (select — exact values `"Careers"`, `"Leasing"`, `"Space at One Ayala"`, per PRD Appendix B.6), optional `mall` reference (unused by all 3 seed docs this phase), `nominatedEmail`, `smartsheetIntegration` (boolean). All Sanity reads go through `sanity/lib/fetch.ts`'s `safeFetch`, matching every existing query in `sanity/lib/queries.ts`.
- SmartSheet: stub `submitToSmartSheet()` always resolves successfully, called fire-and-forget (never awaited before the action returns), and only for Space at One Ayala (`smartsheetIntegration: true` on its seed doc).
- Anti-spam: one honeypot field named `_gotcha`, hidden via `tabIndex={-1}` + `aria-hidden` + off-screen CSS. A filled honeypot returns success without logging. Next.js Server Actions' built-in CSRF protection covers the rest — no extra token plumbing.
- Validation: native HTML5 `required`/`type="email"` attributes for instant client feedback; the Server Action re-validates the same rules server-side and returns `{ success: false, errors }` (values stay in the uncontrolled inputs — nothing clears them).
- Routes are flat: `/careers`, `/leasing`, `/space-at-one-ayala`. None are in `siteSettings.navLinks`; they're linked from `Footer` instead.
- Exact required confirmation copy: Careers → `"Thanks, we have your details."`; Leasing → `"Thanks for your interest."`; Space at One Ayala → `"Thanks for your interest."`.
- No JSON-LD for these three pages — PRD Appendix C's schema register doesn't list Careers/Leasing/Space at One Ayala.

---

### Task 1: Form Routing content model

**Files:**
- Create: `sanity/schemaTypes/formRouting.ts`
- Modify: `sanity/schemaTypes/index.ts`
- Modify: `sanity/lib/queries.ts`
- Modify: `scripts/seed-data.ts`
- Modify: `scripts/seed.ts`
- Test: `tests/unit/queries.test.ts`
- Test: `tests/unit/seedData.test.ts`

**Interfaces:**
- Produces: `sanity/lib/queries.ts` exports `export type FormType = "Careers" | "Leasing" | "Space at One Ayala";`, `export type FormRouting = { formType: FormType; nominatedEmail: string; smartsheetIntegration: boolean };`, `export async function getFormRouting(formType: FormType): Promise<FormRouting | null>`. Later tasks (5, 7, 8, 9) import `FormType` and `getFormRouting` from `@/sanity/lib/queries`.

- [ ] **Step 1: Write the failing query test**

Add to the end of `tests/unit/queries.test.ts` (same file already imports `getFaqsByMall` etc. from `@/sanity/lib/queries` and mocks `@/sanity/lib/client`):

```ts
describe("getFormRouting", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("passes the form type as a query param and returns the match", async () => {
    const routing = {
      formType: "Careers",
      nominatedEmail: "talent@ayalamalls.example",
      smartsheetIntegration: false,
    };
    fetchMock.mockResolvedValueOnce(routing);
    await expect(getFormRouting("Careers")).resolves.toEqual(routing);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      formType: "Careers",
    });
  });

  it("falls back to null when no routing config matches", async () => {
    fetchMock.mockResolvedValueOnce(null);
    await expect(getFormRouting("Leasing")).resolves.toBeNull();
  });

  it("falls back to null when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getFormRouting("Space at One Ayala")).resolves.toBeNull();
  });
});
```

Add `getFormRouting` to the existing import list at the top of the file:

```ts
import {
  getMalls,
  getMallBySlug,
  getStores,
  getArticles,
  getArticleBySlug,
  getRelatedArticles,
  getSearchResults,
  getEvents,
  getEventBySlug,
  getUpcomingEventsExcluding,
  getFaqsByMall,
  getFormRouting,
  type Article,
  type Event,
} from "@/sanity/lib/queries";
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/queries.test.ts`
Expected: FAIL — `getFormRouting` is not exported by `@/sanity/lib/queries`.

- [ ] **Step 3: Add the schema, query, and seed wiring**

Create `sanity/schemaTypes/formRouting.ts`:

```ts
import { defineField, defineType } from "sanity";

export const FORM_TYPE_OPTIONS = ["Careers", "Leasing", "Space at One Ayala"] as const;

export const formRouting = defineType({
  name: "formRouting",
  title: "Form Routing",
  type: "document",
  fields: [
    defineField({
      name: "formType",
      title: "Form Type",
      type: "string",
      options: { list: [...FORM_TYPE_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mall",
      title: "Mall",
      type: "reference",
      to: [{ type: "mall" }],
      description: "Optional. Leave unset for a form-type-wide routing rule.",
    }),
    defineField({
      name: "nominatedEmail",
      title: "Nominated Email",
      type: "string",
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: "smartsheetIntegration",
      title: "SmartSheet Integration",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "formType", subtitle: "nominatedEmail" },
  },
});
```

Modify `sanity/schemaTypes/index.ts`:

```ts
import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";
import { article } from "./article";
import { event } from "./event";
import { faq } from "./faq";
import { formRouting } from "./formRouting";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store, article, event, faq, formRouting],
};
```

Append to `sanity/lib/queries.ts` (end of file):

```ts
export type FormType = "Careers" | "Leasing" | "Space at One Ayala";

export type FormRouting = {
  formType: FormType;
  nominatedEmail: string;
  smartsheetIntegration: boolean;
};

const GET_FORM_ROUTING_QUERY = `*[_type == "formRouting" && formType == $formType][0]{
  formType,
  nominatedEmail,
  smartsheetIntegration
}`;

export async function getFormRouting(formType: FormType): Promise<FormRouting | null> {
  return safeFetch<FormRouting | null>(GET_FORM_ROUTING_QUERY, { formType }, null);
}
```

Append to `scripts/seed-data.ts` (end of file):

```ts
export type FormRoutingSeed = {
  formType: "Careers" | "Leasing" | "Space at One Ayala";
  nominatedEmail: string;
  smartsheetIntegration: boolean;
};

export const FORM_ROUTING_SEED: FormRoutingSeed[] = [
  { formType: "Careers", nominatedEmail: "talent@ayalamalls.example", smartsheetIntegration: false },
  { formType: "Leasing", nominatedEmail: "leasing@ayalamalls.example", smartsheetIntegration: false },
  { formType: "Space at One Ayala", nominatedEmail: "commercial@ayalamalls.example", smartsheetIntegration: true },
];
```

Modify `scripts/seed.ts`: add `FORM_ROUTING_SEED` to the import on line 5:

```ts
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED, FAQS_SEED, EVENTS_SEED, FORM_ROUTING_SEED } from "./seed-data";
```

Insert this loop just before the final `console.log(...)` summary in the `seed()` function (i.e. right after the `for (const event of EVENTS_SEED)` loop closes):

```ts
  for (const routing of FORM_ROUTING_SEED) {
    const id = `formRouting.${routing.formType.toLowerCase().replace(/\s+/g, "-")}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "formRouting",
      formType: routing.formType,
      nominatedEmail: routing.nominatedEmail,
      smartsheetIntegration: routing.smartsheetIntegration,
    });
    console.log(`Seeded form routing: ${routing.formType}`);
  }
```

Update the final summary `console.log` to include the new count:

```ts
  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls, ${STORES_SEED.length} stores, ${ARTICLES_SEED.length} articles, ${FAQS_SEED.length} FAQs, ${EVENTS_SEED.length} events, and ${FORM_ROUTING_SEED.length} form routing configs.`
  );
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/queries.test.ts`
Expected: PASS

- [ ] **Step 5: Write and pass the seed data test**

Append to `tests/unit/seedData.test.ts`. Add `FORM_ROUTING_SEED` to the existing import on line 2:

```ts
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED, FAQS_SEED, EVENTS_SEED, FORM_ROUTING_SEED } from "@/scripts/seed-data";
```

Then append this describe block at the end of the file:

```ts
const VALID_FORM_TYPES = ["Careers", "Leasing", "Space at One Ayala"] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

describe("Form routing seed data", () => {
  it("defines exactly one routing config per form type", () => {
    expect(FORM_ROUTING_SEED).toHaveLength(3);
    const types = FORM_ROUTING_SEED.map((r) => r.formType);
    expect(new Set(types)).toEqual(new Set(VALID_FORM_TYPES));
  });

  it("gives every config a valid nominated email", () => {
    for (const routing of FORM_ROUTING_SEED) {
      expect(routing.nominatedEmail).toMatch(EMAIL_PATTERN);
    }
  });

  it("enables SmartSheet only for Space at One Ayala", () => {
    for (const routing of FORM_ROUTING_SEED) {
      const expected = routing.formType === "Space at One Ayala";
      expect(routing.smartsheetIntegration).toBe(expected);
    }
  });
});
```

Run: `nvm use 20 && npx vitest run tests/unit/seedData.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add sanity/schemaTypes/formRouting.ts sanity/schemaTypes/index.ts sanity/lib/queries.ts scripts/seed-data.ts scripts/seed.ts tests/unit/queries.test.ts tests/unit/seedData.test.ts
git commit -m "feat: add formRouting content type, query, and seed data"
```

---

### Task 2: Field config + validation helper

**Files:**
- Create: `lib/forms/fieldConfig.ts`
- Create: `lib/forms/validateFields.ts`
- Test: `tests/unit/validateFields.test.ts`

**Interfaces:**
- Consumes: nothing (leaf module).
- Produces: `lib/forms/fieldConfig.ts` exports `export type FieldType = "text" | "email" | "textarea";` and `export type FieldConfig = { name: string; label: string; type: FieldType; required: boolean };`. `lib/forms/validateFields.ts` exports `export type FieldErrors = Record<string, string>;` and `export function validateFields(fields: FieldConfig[], formData: FormData): FieldErrors`. Tasks 5, 6, 7, 8, 9 import both.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/validateFields.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { validateFields } from "@/lib/forms/validateFields";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "message", label: "Message", type: "textarea", required: false },
];

function makeFormData(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }
  return formData;
}

describe("validateFields", () => {
  it("returns no errors when all fields are valid", () => {
    const formData = makeFormData({
      fullName: "Jane Doe",
      email: "jane@example.com",
      message: "",
    });
    expect(validateFields(FIELDS, formData)).toEqual({});
  });

  it("flags a missing required field", () => {
    const formData = makeFormData({ fullName: "", email: "jane@example.com" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.fullName).toBe("Full name is required.");
  });

  it("does not flag a missing optional field", () => {
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.message).toBeUndefined();
  });

  it("flags an invalid email format", () => {
    const formData = makeFormData({ fullName: "Jane Doe", email: "not-an-email" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.email).toBe("Enter a valid email address.");
  });

  it("does not flag an empty optional email field", () => {
    const optionalEmailField: FieldConfig[] = [
      { name: "altEmail", label: "Alternate email", type: "email", required: false },
    ];
    const formData = makeFormData({ altEmail: "" });
    expect(validateFields(optionalEmailField, formData)).toEqual({});
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/validateFields.test.ts`
Expected: FAIL — cannot find module `@/lib/forms/validateFields` (and `@/lib/forms/fieldConfig`).

- [ ] **Step 3: Write the implementation**

Create `lib/forms/fieldConfig.ts`:

```ts
export type FieldType = "text" | "email" | "textarea";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
};
```

Create `lib/forms/validateFields.ts`:

```ts
import type { FieldConfig } from "./fieldConfig";

export type FieldErrors = Record<string, string>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFields(fields: FieldConfig[], formData: FormData): FieldErrors {
  const errors: FieldErrors = {};

  for (const field of fields) {
    const value = String(formData.get(field.name) ?? "").trim();

    if (field.required && !value) {
      errors[field.name] = `${field.label} is required.`;
      continue;
    }

    if (field.type === "email" && value && !EMAIL_PATTERN.test(value)) {
      errors[field.name] = "Enter a valid email address.";
    }
  }

  return errors;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/validateFields.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/forms/fieldConfig.ts lib/forms/validateFields.ts tests/unit/validateFields.test.ts
git commit -m "feat: add form field config types and validation helper"
```

---

### Task 3: Submission logger

**Files:**
- Create: `lib/forms/submissions.ts`
- Modify: `.gitignore`
- Test: `tests/unit/submissions.test.ts`

**Interfaces:**
- Consumes: `FormType` from `@/sanity/lib/queries` (Task 1).
- Produces: `export type SubmissionRecord = { id: string; timestamp: string; formType: FormType; fields: Record<string, string>; routedTo: string | null };` and `export async function logSubmission(record: SubmissionRecord): Promise<void>`. Tasks 4, 5 import `SubmissionRecord`; Task 5 imports `logSubmission`.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/submissions.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const existsSyncMock = vi.fn();
const readFileMock = vi.fn();
const writeFileMock = vi.fn();
const mkdirMock = vi.fn();

vi.mock("node:fs", () => ({
  existsSync: (...args: unknown[]) => existsSyncMock(...args),
}));
vi.mock("node:fs/promises", () => ({
  readFile: (...args: unknown[]) => readFileMock(...args),
  writeFile: (...args: unknown[]) => writeFileMock(...args),
  mkdir: (...args: unknown[]) => mkdirMock(...args),
}));

import { logSubmission } from "@/lib/forms/submissions";
import type { SubmissionRecord } from "@/lib/forms/submissions";

const RECORD: SubmissionRecord = {
  id: "1",
  timestamp: "2026-07-22T00:00:00.000Z",
  formType: "Careers",
  fields: { fullName: "Jane Doe", email: "jane@example.com" },
  routedTo: "talent@ayalamalls.example",
};

describe("logSubmission", () => {
  beforeEach(() => {
    existsSyncMock.mockReset();
    readFileMock.mockReset();
    writeFileMock.mockReset();
    mkdirMock.mockReset();
  });

  it("creates the submissions directory and file when neither exists", async () => {
    existsSyncMock.mockReturnValue(false);
    mkdirMock.mockResolvedValue(undefined);
    writeFileMock.mockResolvedValue(undefined);

    await logSubmission(RECORD);

    expect(mkdirMock).toHaveBeenCalled();
    expect(readFileMock).not.toHaveBeenCalled();
    expect(writeFileMock).toHaveBeenCalledWith(
      expect.stringContaining("submissions.json"),
      JSON.stringify([RECORD], null, 2)
    );
  });

  it("appends to existing records without overwriting them", async () => {
    existsSyncMock.mockReturnValue(true);
    readFileMock.mockResolvedValue(JSON.stringify([RECORD]));
    writeFileMock.mockResolvedValue(undefined);

    const second: SubmissionRecord = { ...RECORD, id: "2" };
    await logSubmission(second);

    expect(mkdirMock).not.toHaveBeenCalled();
    expect(writeFileMock).toHaveBeenCalledWith(
      expect.stringContaining("submissions.json"),
      JSON.stringify([RECORD, second], null, 2)
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/submissions.test.ts`
Expected: FAIL — cannot find module `@/lib/forms/submissions`.

- [ ] **Step 3: Write the implementation**

Create `lib/forms/submissions.ts`:

```ts
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { FormType } from "@/sanity/lib/queries";

export type SubmissionRecord = {
  id: string;
  timestamp: string;
  formType: FormType;
  fields: Record<string, string>;
  routedTo: string | null;
};

const SUBMISSIONS_PATH = resolve(process.cwd(), "data", "submissions.json");

export async function logSubmission(record: SubmissionRecord): Promise<void> {
  console.log("Form submission:", record);

  let existing: SubmissionRecord[] = [];

  if (existsSync(SUBMISSIONS_PATH)) {
    const raw = await readFile(SUBMISSIONS_PATH, "utf-8");
    existing = raw.trim() ? JSON.parse(raw) : [];
  } else {
    await mkdir(dirname(SUBMISSIONS_PATH), { recursive: true });
  }

  existing.push(record);
  await writeFile(SUBMISSIONS_PATH, JSON.stringify(existing, null, 2));
}
```

Modify `.gitignore` — add a line so the generated submissions file is never committed:

```
data/
```

(Append it after the existing `test-results/` line.)

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/submissions.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/forms/submissions.ts .gitignore tests/unit/submissions.test.ts
git commit -m "feat: add JSON-file submission logger"
```

---

### Task 4: SmartSheet stub

**Files:**
- Create: `lib/forms/smartsheet.ts`
- Test: `tests/unit/smartsheet.test.ts`

**Interfaces:**
- Consumes: `SubmissionRecord` from `@/lib/forms/submissions` (Task 3).
- Produces: `export async function submitToSmartSheet(record: SubmissionRecord): Promise<void>`. Task 5 imports this.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/smartsheet.test.ts`:

```ts
import { describe, it, expect, vi } from "vitest";
import { submitToSmartSheet } from "@/lib/forms/smartsheet";
import type { SubmissionRecord } from "@/lib/forms/submissions";

const RECORD: SubmissionRecord = {
  id: "1",
  timestamp: "2026-07-22T00:00:00.000Z",
  formType: "Space at One Ayala",
  fields: { fullName: "Jane Doe", email: "jane@example.com", company: "Acme Corp" },
  routedTo: "commercial@ayalamalls.example",
};

describe("submitToSmartSheet", () => {
  it("resolves successfully and logs the record", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await expect(submitToSmartSheet(RECORD)).resolves.toBeUndefined();
    expect(logSpy).toHaveBeenCalledWith("SmartSheet stub — would submit:", RECORD);

    logSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/smartsheet.test.ts`
Expected: FAIL — cannot find module `@/lib/forms/smartsheet`.

- [ ] **Step 3: Write the implementation**

Create `lib/forms/smartsheet.ts`:

```ts
import type { SubmissionRecord } from "./submissions";

export async function submitToSmartSheet(record: SubmissionRecord): Promise<void> {
  console.log("SmartSheet stub — would submit:", record);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/smartsheet.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/forms/smartsheet.ts tests/unit/smartsheet.test.ts
git commit -m "feat: add SmartSheet submission stub"
```

---

### Task 5: submitInquiry core Server Action logic

**Files:**
- Create: `lib/forms/submitInquiry.ts`
- Test: `tests/unit/submitInquiry.test.ts`

**Interfaces:**
- Consumes: `FieldConfig` (Task 2), `validateFields`/`FieldErrors` (Task 2), `logSubmission`/`SubmissionRecord` (Task 3), `submitToSmartSheet` (Task 4), `FormType`/`getFormRouting` (Task 1).
- Produces: `export type InquiryActionResult = { success: true } | { success: false; errors: FieldErrors };` and `export async function submitInquiry(params: { formType: FormType; fields: FieldConfig[]; formData: FormData; useSmartSheet?: boolean }): Promise<InquiryActionResult>`. Tasks 6, 7, 8, 9 import `InquiryActionResult`; Tasks 7, 8, 9 import `submitInquiry`.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/submitInquiry.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const getFormRoutingMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: (...args: unknown[]) => getFormRoutingMock(...args),
}));

const logSubmissionMock = vi.fn();
vi.mock("@/lib/forms/submissions", () => ({
  logSubmission: (...args: unknown[]) => logSubmissionMock(...args),
}));

const submitToSmartSheetMock = vi.fn();
vi.mock("@/lib/forms/smartsheet", () => ({
  submitToSmartSheet: (...args: unknown[]) => submitToSmartSheetMock(...args),
}));

import { submitInquiry } from "@/lib/forms/submitInquiry";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
];

function makeFormData(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }
  return formData;
}

describe("submitInquiry", () => {
  beforeEach(() => {
    getFormRoutingMock.mockReset();
    logSubmissionMock.mockReset();
    submitToSmartSheetMock.mockReset();
  });

  it("returns success without logging when the honeypot is filled", async () => {
    const formData = makeFormData({ fullName: "", email: "", _gotcha: "spam" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({ success: true });
    expect(logSubmissionMock).not.toHaveBeenCalled();
    expect(getFormRoutingMock).not.toHaveBeenCalled();
  });

  it("returns field errors and never looks up routing when validation fails", async () => {
    const formData = makeFormData({ fullName: "", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({
      success: false,
      errors: { fullName: "Full name is required." },
    });
    expect(getFormRoutingMock).not.toHaveBeenCalled();
    expect(logSubmissionMock).not.toHaveBeenCalled();
  });

  it("logs the submission with the resolved routing email on valid input", async () => {
    getFormRoutingMock.mockResolvedValue({
      formType: "Careers",
      nominatedEmail: "talent@ayalamalls.example",
      smartsheetIntegration: false,
    });
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({ success: true });
    expect(getFormRoutingMock).toHaveBeenCalledWith("Careers");
    expect(logSubmissionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        formType: "Careers",
        fields: { fullName: "Jane Doe", email: "jane@example.com" },
        routedTo: "talent@ayalamalls.example",
      })
    );
  });

  it("logs with a null routedTo when no routing config matches", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    await submitInquiry({ formType: "Leasing", fields: FIELDS, formData });

    expect(logSubmissionMock).toHaveBeenCalledWith(
      expect.objectContaining({ routedTo: null })
    );
  });

  it("calls submitToSmartSheet only when useSmartSheet is true", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    await submitInquiry({ formType: "Space at One Ayala", fields: FIELDS, formData, useSmartSheet: true });
    expect(submitToSmartSheetMock).toHaveBeenCalledTimes(1);

    submitToSmartSheetMock.mockReset();

    await submitInquiry({ formType: "Careers", fields: FIELDS, formData });
    expect(submitToSmartSheetMock).not.toHaveBeenCalled();
  });

  it("returns a generic form error when logging throws", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockRejectedValue(new Error("disk full"));
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/submitInquiry.test.ts`
Expected: FAIL — cannot find module `@/lib/forms/submitInquiry`.

- [ ] **Step 3: Write the implementation**

Create `lib/forms/submitInquiry.ts`:

```ts
import { getFormRouting, type FormType } from "@/sanity/lib/queries";
import type { FieldConfig } from "./fieldConfig";
import { validateFields, type FieldErrors } from "./validateFields";
import { logSubmission, type SubmissionRecord } from "./submissions";
import { submitToSmartSheet } from "./smartsheet";

export type InquiryActionResult =
  | { success: true }
  | { success: false; errors: FieldErrors };

const HONEYPOT_FIELD = "_gotcha";

export async function submitInquiry({
  formType,
  fields,
  formData,
  useSmartSheet = false,
}: {
  formType: FormType;
  fields: FieldConfig[];
  formData: FormData;
  useSmartSheet?: boolean;
}): Promise<InquiryActionResult> {
  if (formData.get(HONEYPOT_FIELD)) {
    return { success: true };
  }

  const errors = validateFields(fields, formData);
  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const values: Record<string, string> = {};
  for (const field of fields) {
    values[field.name] = String(formData.get(field.name) ?? "").trim();
  }

  try {
    const routing = await getFormRouting(formType);
    const record: SubmissionRecord = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      formType,
      fields: values,
      routedTo: routing?.nominatedEmail ?? null,
    };

    await logSubmission(record);

    if (useSmartSheet) {
      void submitToSmartSheet(record);
    }

    return { success: true };
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    return {
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/submitInquiry.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/forms/submitInquiry.ts tests/unit/submitInquiry.test.ts
git commit -m "feat: add submitInquiry Server Action helper"
```

---

### Task 6: InquiryForm shared component

**Files:**
- Create: `components/forms/InquiryForm.tsx`
- Test: `tests/unit/InquiryForm.test.tsx`

**Interfaces:**
- Consumes: `FieldConfig` (Task 2), `InquiryActionResult` (Task 5).
- Produces: `export type InquiryFormProps = { fields: FieldConfig[]; action: (prevState: InquiryActionResult | null, formData: FormData) => Promise<InquiryActionResult>; confirmationMessage: string };` and `export function InquiryForm(props: InquiryFormProps)`. Tasks 7, 8, 9 render this with their own fields/action/confirmationMessage.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/InquiryForm.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "message", label: "Message", type: "textarea", required: false },
];

describe("InquiryForm", () => {
  it("renders every configured field with the correct label, input type, and required state", () => {
    render(<InquiryForm fields={FIELDS} action={vi.fn()} confirmationMessage="Thanks." />);

    const fullName = screen.getByLabelText("Full name *");
    expect(fullName).toHaveAttribute("type", "text");
    expect(fullName).toBeRequired();

    const email = screen.getByLabelText("Email *");
    expect(email).toHaveAttribute("type", "email");
    expect(email).toBeRequired();

    const message = screen.getByLabelText("Message");
    expect(message.tagName).toBe("TEXTAREA");
    expect(message).not.toBeRequired();
  });

  it("renders a hidden honeypot field excluded from the tab order", () => {
    render(<InquiryForm fields={FIELDS} action={vi.fn()} confirmationMessage="Thanks." />);
    const honeypot = document.querySelector('input[name="_gotcha"]');
    expect(honeypot).not.toBeNull();
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot).toHaveAttribute("aria-hidden", "true");
  });

  it("shows the confirmation message after a successful submit", async () => {
    const action = vi.fn().mockResolvedValue({ success: true });
    render(
      <InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks, we have your details." />
    );

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByTestId("inquiry-success")).toHaveTextContent(
      "Thanks, we have your details."
    );
  });

  it("shows an inline field error after a failed submit, without unmounting the form", async () => {
    const action = vi.fn().mockResolvedValue({
      success: false,
      errors: { email: "Enter a valid email address." },
    });
    render(<InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks." />);

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
  });

  it("shows a generic form-level error when the action returns one", async () => {
    const action = vi.fn().mockResolvedValue({
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    });
    render(<InquiryForm fields={FIELDS} action={action} confirmationMessage="Thanks." />);

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(
      await screen.findByText("Something went wrong. Please try again.")
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/InquiryForm.test.tsx`
Expected: FAIL — cannot find module `@/components/forms/InquiryForm`.

- [ ] **Step 3: Write the implementation**

Create `components/forms/InquiryForm.tsx`:

```tsx
"use client";

import { useActionState } from "react";
import type { FieldConfig } from "@/lib/forms/fieldConfig";
import type { InquiryActionResult } from "@/lib/forms/submitInquiry";

export type InquiryFormProps = {
  fields: FieldConfig[];
  action: (
    prevState: InquiryActionResult | null,
    formData: FormData
  ) => Promise<InquiryActionResult>;
  confirmationMessage: string;
};

export function InquiryForm({ fields, action, confirmationMessage }: InquiryFormProps) {
  const [state, formAction, isPending] = useActionState<InquiryActionResult | null, FormData>(
    action,
    null
  );

  if (state?.success) {
    return <p data-testid="inquiry-success">{confirmationMessage}</p>;
  }

  const errors = state && !state.success ? state.errors : {};

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {errors._form && (
        <p role="alert" className="text-sm text-red-600">
          {errors._form}
        </p>
      )}

      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="block text-sm font-medium">
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {field.type === "textarea" ? (
            <textarea
              id={field.name}
              name={field.name}
              required={field.required}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              required={field.required}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          )}
          {errors[field.name] && (
            <p role="alert" className="mt-1 text-sm text-red-600">
              {errors[field.name]}
            </p>
          )}
        </div>
      ))}

      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px]"
      />

      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/InquiryForm.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add components/forms/InquiryForm.tsx tests/unit/InquiryForm.test.tsx
git commit -m "feat: add shared InquiryForm component"
```

---

### Task 7: Careers page

**Files:**
- Create: `app/(site)/careers/fields.ts`
- Create: `app/(site)/careers/actions.ts`
- Create: `app/(site)/careers/page.tsx`
- Test: `tests/unit/CareersActions.test.ts`
- Test: `tests/unit/CareersPage.test.tsx`

**Interfaces:**
- Consumes: `FieldConfig` (Task 2), `submitInquiry`/`InquiryActionResult` (Task 5), `InquiryForm` (Task 6).
- Produces: `app/(site)/careers/fields.ts` exports `CAREERS_FIELDS: FieldConfig[]`. `app/(site)/careers/actions.ts` exports `submitCareersForm`. Nothing outside this task consumes these — Task 10/11 only link to `/careers`.

- [ ] **Step 1: Write the failing tests**

Create `app/(site)/careers/fields.ts` first (plain data, needed by both the test and the real action — not itself under test):

```ts
import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const CAREERS_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "areaOfInterest", label: "Area of interest", type: "text", required: false },
  { name: "message", label: "Message", type: "textarea", required: false },
];
```

Create `tests/unit/CareersActions.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitCareersForm } from "@/app/(site)/careers/actions";
import { CAREERS_FIELDS } from "@/app/(site)/careers/fields";

describe("submitCareersForm", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Careers form type and field config", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitCareersForm(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Careers",
      fields: CAREERS_FIELDS,
      formData,
    });
    expect(result).toEqual({ success: true });
  });
});
```

Create `tests/unit/CareersPage.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CareersPage from "@/app/(site)/careers/page";

describe("CareersPage", () => {
  it("renders the value-prop tiles and the inquiry form fields", () => {
    render(<CareersPage />);

    expect(screen.getByRole("heading", { name: "Careers", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("What we look for")).toBeInTheDocument();
    expect(screen.getByText("Where you will work")).toBeInTheDocument();
    expect(screen.getByText("How we hire")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Area of interest")).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `nvm use 20 && npx vitest run tests/unit/CareersActions.test.ts tests/unit/CareersPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/careers/actions` (and `/page`).

- [ ] **Step 3: Write the implementation**

Create `app/(site)/careers/actions.ts`:

```ts
"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { CAREERS_FIELDS } from "./fields";

export async function submitCareersForm(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({ formType: "Careers", fields: CAREERS_FIELDS, formData });
}
```

Create `app/(site)/careers/page.tsx`:

```tsx
import { InquiryForm } from "@/components/forms/InquiryForm";
import { CAREERS_FIELDS } from "./fields";
import { submitCareersForm } from "./actions";

export default function CareersPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Careers</h1>
      <p className="mt-4 text-slate-600">
        Build your career with Ayala Malls — where communities and commerce meet.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">What we look for</h2>
          <p className="mt-1 text-sm text-slate-600">
            People who care about creating great experiences for mall visitors and tenants alike.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Where you will work</h2>
          <p className="mt-1 text-sm text-slate-600">
            Across the Ayala Malls network, from corporate teams to on-ground mall operations.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">How we hire</h2>
          <p className="mt-1 text-sm text-slate-600">
            Register your interest below and our talent team will follow up on relevant openings.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Register your interest</h2>
      <InquiryForm
        fields={CAREERS_FIELDS}
        action={submitCareersForm}
        confirmationMessage="Thanks, we have your details."
      />
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `nvm use 20 && npx vitest run tests/unit/CareersActions.test.ts tests/unit/CareersPage.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add "app/(site)/careers" tests/unit/CareersActions.test.ts tests/unit/CareersPage.test.tsx
git commit -m "feat: add Careers page and inquiry form"
```

---

### Task 8: Leasing page

**Files:**
- Create: `app/(site)/leasing/fields.ts`
- Create: `app/(site)/leasing/actions.ts`
- Create: `app/(site)/leasing/page.tsx`
- Test: `tests/unit/LeasingActions.test.ts`
- Test: `tests/unit/LeasingPage.test.tsx`

**Interfaces:**
- Consumes: `FieldConfig` (Task 2), `submitInquiry`/`InquiryActionResult` (Task 5), `InquiryForm` (Task 6).
- Produces: `app/(site)/leasing/fields.ts` exports `LEASING_FIELDS: FieldConfig[]`. `app/(site)/leasing/actions.ts` exports `submitLeasingForm`. Nothing outside this task consumes these — Task 10/11 only link to `/leasing`.

- [ ] **Step 1: Write the failing tests**

Create `app/(site)/leasing/fields.ts`:

```ts
import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const LEASING_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "brandOrCompany", label: "Brand or company", type: "text", required: true },
  { name: "lookingFor", label: "What you are looking for", type: "textarea", required: false },
];
```

Create `tests/unit/LeasingActions.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitLeasingForm } from "@/app/(site)/leasing/actions";
import { LEASING_FIELDS } from "@/app/(site)/leasing/fields";

describe("submitLeasingForm", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Leasing form type and field config", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitLeasingForm(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Leasing",
      fields: LEASING_FIELDS,
      formData,
    });
    expect(result).toEqual({ success: true });
  });
});
```

Create `tests/unit/LeasingPage.test.tsx`. Note: `page.tsx` imports `actions.ts`, which transitively imports the real Sanity client (`@/sanity/lib/queries` → `sanity/lib/client.ts` → `sanity/env.ts`), which throws at module-load time without env vars — mock `@/sanity/lib/queries` so the import doesn't crash, matching the established convention every other page test already follows (e.g. `FaqsPage.test.tsx`):

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: vi.fn(),
}));

import LeasingPage from "@/app/(site)/leasing/page";

describe("LeasingPage", () => {
  it("renders the value-prop tiles and the inquiry form fields", () => {
    render(<LeasingPage />);

    expect(screen.getByRole("heading", { name: "Leasing", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Prime locations")).toBeInTheDocument();
    expect(screen.getByText("Flexible formats")).toBeInTheDocument();
    expect(screen.getByText("A partner team")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Brand or company *")).toBeInTheDocument();
    expect(screen.getByLabelText("What you are looking for")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `nvm use 20 && npx vitest run tests/unit/LeasingActions.test.ts tests/unit/LeasingPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/leasing/actions` (and `/page`).

- [ ] **Step 3: Write the implementation**

Create `app/(site)/leasing/actions.ts`:

```ts
"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { LEASING_FIELDS } from "./fields";

export async function submitLeasingForm(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({ formType: "Leasing", fields: LEASING_FIELDS, formData });
}
```

Create `app/(site)/leasing/page.tsx`:

```tsx
import { InquiryForm } from "@/components/forms/InquiryForm";
import { LEASING_FIELDS } from "./fields";
import { submitLeasingForm } from "./actions";

export default function LeasingPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Leasing</h1>
      <p className="mt-4 text-slate-600">
        Grow your brand across the Ayala Malls network.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">Prime locations</h2>
          <p className="mt-1 text-sm text-slate-600">
            High-footfall malls across Metro Manila and beyond.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Flexible formats</h2>
          <p className="mt-1 text-sm text-slate-600">
            From flagship stores to pop-up activations, sized to fit your brand.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">A partner team</h2>
          <p className="mt-1 text-sm text-slate-600">
            Our leasing team works with you from inquiry through move-in.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Enquire about leasing</h2>
      <InquiryForm
        fields={LEASING_FIELDS}
        action={submitLeasingForm}
        confirmationMessage="Thanks for your interest."
      />
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `nvm use 20 && npx vitest run tests/unit/LeasingActions.test.ts tests/unit/LeasingPage.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add "app/(site)/leasing" tests/unit/LeasingActions.test.ts tests/unit/LeasingPage.test.tsx
git commit -m "feat: add Leasing page and inquiry form"
```

---

### Task 9: Space at One Ayala page

**Files:**
- Create: `app/(site)/space-at-one-ayala/fields.ts`
- Create: `app/(site)/space-at-one-ayala/actions.ts`
- Create: `app/(site)/space-at-one-ayala/page.tsx`
- Test: `tests/unit/SpaceAtOneAyalaActions.test.ts`
- Test: `tests/unit/SpaceAtOneAyalaPage.test.tsx`

**Interfaces:**
- Consumes: `FieldConfig` (Task 2), `submitInquiry`/`InquiryActionResult` (Task 5), `InquiryForm` (Task 6).
- Produces: `app/(site)/space-at-one-ayala/fields.ts` exports `SPACE_FIELDS: FieldConfig[]`. `app/(site)/space-at-one-ayala/actions.ts` exports `submitSpaceInquiry`. Nothing outside this task consumes these — Task 10/11 only link to `/space-at-one-ayala`.

- [ ] **Step 1: Write the failing tests**

Create `app/(site)/space-at-one-ayala/fields.ts`:

```ts
import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const SPACE_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "company", label: "Company", type: "text", required: true },
  { name: "spaceTypeAndTimeline", label: "Space type and timeline", type: "textarea", required: false },
];
```

Create `tests/unit/SpaceAtOneAyalaActions.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitSpaceInquiry } from "@/app/(site)/space-at-one-ayala/actions";
import { SPACE_FIELDS } from "@/app/(site)/space-at-one-ayala/fields";

describe("submitSpaceInquiry", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Space at One Ayala form type, field config, and SmartSheet enabled", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitSpaceInquiry(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Space at One Ayala",
      fields: SPACE_FIELDS,
      formData,
      useSmartSheet: true,
    });
    expect(result).toEqual({ success: true });
  });
});
```

Create `tests/unit/SpaceAtOneAyalaPage.test.tsx`. Note: same env-var import-chain issue as Leasing/Careers — mock `@/sanity/lib/queries`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: vi.fn(),
}));

import SpaceAtOneAyalaPage from "@/app/(site)/space-at-one-ayala/page";

describe("SpaceAtOneAyalaPage", () => {
  it("renders the feature tiles and the inquiry form fields", () => {
    render(<SpaceAtOneAyalaPage />);

    expect(
      screen.getByRole("heading", { name: "Space at One Ayala", level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText("A connected hub")).toBeInTheDocument();
    expect(screen.getByText("Everyday footfall")).toBeInTheDocument();
    expect(screen.getByText("Room to grow")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Company *")).toBeInTheDocument();
    expect(screen.getByLabelText("Space type and timeline")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `nvm use 20 && npx vitest run tests/unit/SpaceAtOneAyalaActions.test.ts tests/unit/SpaceAtOneAyalaPage.test.tsx`
Expected: FAIL — cannot find module `@/app/(site)/space-at-one-ayala/actions` (and `/page`).

- [ ] **Step 3: Write the implementation**

Create `app/(site)/space-at-one-ayala/actions.ts`:

```ts
"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { SPACE_FIELDS } from "./fields";

export async function submitSpaceInquiry(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({
    formType: "Space at One Ayala",
    fields: SPACE_FIELDS,
    formData,
    useSmartSheet: true,
  });
}
```

Create `app/(site)/space-at-one-ayala/page.tsx`:

```tsx
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SPACE_FIELDS } from "./fields";
import { submitSpaceInquiry } from "./actions";

export default function SpaceAtOneAyalaPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Space at One Ayala</h1>
      <p className="mt-4 text-slate-600">
        A gateway location with strong transit connectivity and everyday footfall.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">A connected hub</h2>
          <p className="mt-1 text-sm text-slate-600">
            Easy access from major transit lines and thoroughfares.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Everyday footfall</h2>
          <p className="mt-1 text-sm text-slate-600">
            A steady flow of visitors throughout the week, not just weekends.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Room to grow</h2>
          <p className="mt-1 text-sm text-slate-600">
            Flexible space formats for brands and event organizers alike.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Enquire about space</h2>
      <InquiryForm
        fields={SPACE_FIELDS}
        action={submitSpaceInquiry}
        confirmationMessage="Thanks for your interest."
      />
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `nvm use 20 && npx vitest run tests/unit/SpaceAtOneAyalaActions.test.ts tests/unit/SpaceAtOneAyalaPage.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add "app/(site)/space-at-one-ayala" tests/unit/SpaceAtOneAyalaActions.test.ts tests/unit/SpaceAtOneAyalaPage.test.tsx
git commit -m "feat: add Space at One Ayala page and inquiry form"
```

---

### Task 10: Footer links

**Files:**
- Modify: `components/site/Footer.tsx`
- Test: `tests/unit/Footer.test.tsx`

**Interfaces:**
- Consumes: nothing new (routes from Tasks 7-9 exist as plain URL strings).
- Produces: no new exports — `FooterProps` is unchanged. Nothing downstream depends on this task.

- [ ] **Step 1: Write the failing test**

Create `tests/unit/Footer.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/site/Footer";

describe("Footer", () => {
  it("renders links to Careers, Leasing, and Space at One Ayala", () => {
    render(<Footer orgName="Ayala Malls" />);

    expect(screen.getByRole("link", { name: "Careers" })).toHaveAttribute("href", "/careers");
    expect(screen.getByRole("link", { name: "Leasing" })).toHaveAttribute("href", "/leasing");
    expect(screen.getByRole("link", { name: "Space at One Ayala" })).toHaveAttribute(
      "href",
      "/space-at-one-ayala"
    );
  });

  it("still renders the copyright line", () => {
    render(<Footer orgName="Ayala Malls" />);
    expect(screen.getByText(/Ayala Malls\. All rights reserved\./)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `nvm use 20 && npx vitest run tests/unit/Footer.test.tsx`
Expected: FAIL — no `link` role elements exist in the current `Footer`.

- [ ] **Step 3: Write the implementation**

Replace the full contents of `components/site/Footer.tsx`:

```tsx
import Link from "next/link";

export type FooterProps = {
  orgName: string;
};

const FOOTER_LINKS = [
  { label: "Careers", href: "/careers" },
  { label: "Leasing", href: "/leasing" },
  { label: "Space at One Ayala", href: "/space-at-one-ayala" },
];

export function Footer({ orgName }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
      <nav aria-label="Corporate" className="mb-4 flex justify-center gap-4">
        {FOOTER_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      © {new Date().getFullYear()} {orgName}. All rights reserved.
    </footer>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `nvm use 20 && npx vitest run tests/unit/Footer.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add components/site/Footer.tsx tests/unit/Footer.test.tsx
git commit -m "feat: link Careers, Leasing, and Space at One Ayala from the footer"
```

---

### Task 11: End-to-end coverage

**Files:**
- Create: `tests/e2e/corporate-forms.spec.ts`

**Interfaces:**
- Consumes: the live dev server (routes and Footer from Tasks 7-10), and the seeded `formRouting` Sanity data (Task 1) so `getFormRouting` resolves real routing during submission.
- Produces: nothing consumed elsewhere — this is the final verification task.

This task has no separate "unit under test" to red/green — Playwright tests are themselves the verification. Write them, then run once (they should pass against the completed implementation from Tasks 1-10).

- [ ] **Step 1: Write the e2e tests**

Create `tests/e2e/corporate-forms.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("careers form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Careers" }).click();
  await expect(page).toHaveURL(/\/careers$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText(
    "Thanks, we have your details."
  );
});

test("leasing form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Leasing" }).click();
  await expect(page).toHaveURL(/\/leasing$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByLabel("Brand or company *").fill("Acme Corp");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText("Thanks for your interest.");
});

test("space at one ayala form: navigate from footer, submit, see confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Space at One Ayala" }).click();
  await expect(page).toHaveURL(/\/space-at-one-ayala$/);

  await page.getByLabel("Full name *").fill("Jane Doe");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByLabel("Company *").fill("Acme Corp");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByTestId("inquiry-success")).toContainText("Thanks for your interest.");
});

test("careers form blocks submission when a required field is empty", async ({ page }) => {
  await page.goto("/careers");
  await page.getByLabel("Email *").fill("jane@example.com");
  await page.getByRole("button", { name: "Submit" }).click();

  // Native HTML5 "required" validation blocks submission before the Server
  // Action runs, so the confirmation never appears.
  await expect(page.getByTestId("inquiry-success")).not.toBeVisible();
  await expect(page).toHaveURL(/\/careers$/);
});
```

- [ ] **Step 2: Run the e2e suite**

Run: `nvm use 20 && npx playwright test tests/e2e/corporate-forms.spec.ts`
Expected: PASS (4 tests). If the Careers/Leasing/Space submissions fail with a Sanity error, confirm the seed script has been run against the configured dataset: `npm run seed`.

- [ ] **Step 3: Run the full test suite as a final check**

Run: `nvm use 20 && npm test && npx playwright test`
Expected: PASS — every unit test (Tasks 1-10) and every e2e test (including the pre-existing suites) passes.

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/corporate-forms.spec.ts
git commit -m "test: add e2e coverage for Careers, Leasing, and Space at One Ayala forms"
```
