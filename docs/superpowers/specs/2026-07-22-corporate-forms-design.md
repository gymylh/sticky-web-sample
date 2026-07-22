# Corporate Forms — Design Spec

**Sub-project 5 of 6** in the Ayala Malls Website Revamp build (see [prd.md](../../../prd.md)). Builds directly on sub-project 1 ([Foundation](2026-07-21-foundation-design.md), merged to `main`) — reuses its "mock/stub integrations behind a clean interface" precedent for form routing/SmartSheet.

Status: Approved
Date: 2026-07-22

## Context

Covers FR-ALMI-013 (Careers), FR-ALMI-014 (Leasing), FR-ALMI-015 (Space at One Ayala), and Appendix B.6 (Form Routing Configuration). None of these three pages exist yet — no stub routes, and no form/Server Action infrastructure exists anywhere in the codebase. This is the first sub-project to touch form submission, so it establishes the pattern (shared form component, Server Action validation, mock routing) that any future form would reuse, not just these three.

Foundation's Decisions table already settled the top-level approach: "Log to local store + console" stands in for real email routing, behind a swappable interface. This spec makes that concrete.

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Submission storage | Append each submission as a JSON record to `data/submissions.json` on disk, plus `console.log` | Foundation's "local store" decision made concrete. Survives dev-server restarts (unlike an in-memory array) so a demo has something to show after a redeploy, with no new infra (unlike a Sanity document, which would conflate transactional data with editorial content — Section 6 explicitly says a submission "is an event, not a record"). |
| Form routing config | New `formRouting` Sanity document type per Appendix B.6 (`formType`, optional `mall` reference, `nominatedEmail`, `smartsheetIntegration` boolean). Three seed documents (careers, leasing, space), all with `mall` unset | FR-013/014/015 and Section 9's Notifications table each specify exactly one nominated recipient per form type — none of these three forms are per-mall in practice. The `mall` field exists on the schema (matches Appendix B.6 verbatim) for future per-mall forms, but is unused by all three seed documents this phase. Matches NFR-ALMI-006's "form routing configurable in the CMS without a code deploy." |
| SmartSheet (Space at One Ayala only) | Stub `submitToSmartSheet()` function that logs and always resolves success, called fire-and-forget alongside the primary log-write | No real SmartSheet account exists for this practice build — same stub treatment Foundation established for MappedIn/Elastic Email/GA4. Because the call is fire-and-forget and never gates the primary write, the "SmartSheet failure doesn't block email routing" resilience property (FR-015 A2) holds structurally even without simulating an actual failure. |
| Anti-spam | Honeypot hidden field only | Next.js Server Actions carry built-in CSRF protection, covering half of NFR-ALMI-003's "CSRF protection or honeypot" requirement. A honeypot field (real users never fill it; a filled value causes a silent success-without-logging) covers the bot-spam half without a new dependency. |
| Form component | One shared `InquiryForm`, configured per page via a `fields` prop + a `formType` + a submit action | Careers/Leasing/Space forms differ only in field list and copy; all share honeypot, submit-pending state, inline validation errors, and the post-submit confirmation swap. One component keeps that behavior in one place. |
| Client-side validation | Native HTML5 (`required`, `type="email"`) for instant feedback; Server Action re-validates the same rules server-side | No new form-validation dependency for three simple forms. Server-side re-check is required regardless, to implement A3 ("form data is not lost" on a server error) and to defend against a bypassed/disabled client. |
| Page placement in nav | Added as links in `Footer` (currently copyright-text only, no links) | None of these three pages are in `siteSettings.navLinks` (FR-002's header nav lists only Malls/Stores/Events/Plan Your Visit/Articles) and the PRD gives them no other placement; the footer is the only existing surface for corporate/secondary links. |
| Routes | Flat top-level: `/careers`, `/leasing`, `/space-at-one-ayala` | Matches the flat-route precedent of `/malls`, `/articles`, `/events`, etc. — no nesting under a shared `/corporate/` prefix, since the PRD treats each as an independent top-level screen (Appendix A). |

## Scope of This Phase

Covers FR-ALMI-013, FR-ALMI-014, FR-ALMI-015, and Appendix B.6. Adds three new top-level pages and their forms, a `formRouting` Sanity schema, a shared `InquiryForm` component, Server Actions for submission handling, and a JSON-file-backed submission log. Adds footer links to the three new pages. Content migration, real deployment, real analytics, and real MappedIn/SmartSheet/Elastic Email/GA4 integrations remain out of scope (sub-project 6), as does any change to Search, Malls/Stores/Articles/Events/FAQs/Plan Your Visit — all of which are already complete and untouched by this phase.

## Content Seeding

Extends the existing seed script (`scripts/seed-data.ts` / `scripts/seed.ts`):

1. Add 3 `formRouting` documents — one each for `formType: "careers"`, `"leasing"`, `"space"` — each with a nominated email (a fictitious `@ayalamalls.example` address, consistent with this being a practice build with no real ALMI credentials) and `mall` left unset. `smartsheetIntegration: true` only on the `"space"` document.
2. No submission data is seeded — `data/submissions.json` starts empty/absent and is created on first real submission by the log-write helper.

## Architecture

- **Schema:** `sanity/schemaTypes/formRouting.ts` — `formType` (select: Careers/Leasing/Space, required), `mall` (reference to Mall, optional), `nominatedEmail` (email/string, required), `smartsheetIntegration` (boolean, default `false`). Registered in `sanity/schemaTypes/index.ts`.
- **Queries** (`sanity/lib/queries.ts`): `FormRouting` type + `getFormRouting(formType): Promise<FormRouting | null>`, routed through the existing `safeFetch` pattern (fallback `null` — if routing config is unreachable, the Server Action logs a warning and still writes the submission with a `null` routed-to address, rather than failing the user's submission).
- **Submission log helper** (`lib/submissions.ts`, new): `logSubmission(record)` — appends one JSON record (`id`, `timestamp`, `formType`, `mall` if any, `fields`, `routedTo`) to `data/submissions.json` (read-modify-write; creates the file if absent) and `console.log`s the same record. Wrapped in try/catch so a disk-write failure surfaces as the Server Action's generic error path, not an unhandled throw.
- **SmartSheet stub** (`lib/smartsheet.ts`, new): `submitToSmartSheet(record): Promise<void>` — logs and resolves; no network call. Isolated in its own module so a real API integration later replaces only this file.
- **Server Actions** (`app/(site)/careers/actions.ts`, `app/(site)/leasing/actions.ts`, `app/(site)/space-at-one-ayala/actions.ts` — one per form, `"use server"`):
  1. Re-validate required fields + email format; return `{ success: false, errors }` on failure (form values preserved client-side, since only the errors object comes back).
  2. Check honeypot field; if filled, return `{ success: true }` without calling `logSubmission` (silent drop).
  3. `getFormRouting(formType)` to resolve `nominatedEmail`.
  4. `logSubmission(...)`.
  5. Space at One Ayala's action additionally calls `submitToSmartSheet(...)`, not awaited before returning (fire-and-forget).
  6. Return `{ success: true }`; on any thrown error, return `{ success: false, errors: { _form: "generic error message" } }`.
- **Routes:**
  - `app/(site)/careers/page.tsx` — Server Component: static value-prop content per PRD copy ("What we look for" / "Where you will work" / "How we hire") + `<InquiryForm formType="careers" fields={CAREERS_FIELDS} action={submitCareersForm} />`.
  - `app/(site)/leasing/page.tsx` — same shape: 3 value-prop tiles (Prime locations, Flexible formats, A partner team) + form.
  - `app/(site)/space-at-one-ayala/page.tsx` — same shape: positioning copy + 3 feature tiles (A connected hub, Everyday footfall, Room to grow) + form.
- **Components:**
  - `components/forms/InquiryForm.tsx` — client component. Props: `formType`, `fields: FieldConfig[]` (`{name, label, type, required}`), `action`. Renders fields + a hidden honeypot input, manages pending/error/success state via `useActionState` (or equivalent), swaps to the FR-specified confirmation copy on success.
  - `components/site/Footer.tsx` — updated in place to add Careers/Leasing/Space at One Ayala links alongside the existing copyright line.

## Data Flow

Form submit → Server Action (server-only; no client-side fetch) → validate → honeypot check → `getFormRouting` via `sanity/lib/fetch.ts`'s `safeFetch` → `logSubmission` → (Space only) `submitToSmartSheet` fire-and-forget → return result object → `InquiryForm` renders confirmation or inline errors. Consistent with every prior sub-project's rule that only server-side code (here, Server Actions instead of `page.tsx`) touches `sanity/lib/queries.ts`; `InquiryForm` itself never fetches data.

## Error Handling

- Missing required field or invalid email format (client bypassed or JS disabled) → Server Action returns field-level errors; `InquiryForm` shows them inline, submitted values remain in the form (A1/A2 across all three FRs — "form data is not lost").
- Honeypot filled → treated as success from the visitor's perspective (avoids tipping off a bot), nothing written to the log.
- `getFormRouting` returns `null` (routing doc missing or Sanity unreachable) → submission still logs with `routedTo: null`; a warning is `console.error`'d. The user-facing outcome is unaffected — matches the "graceful degradation, never a broken page" precedent from every prior sub-project.
- `logSubmission` throws (e.g. disk write fails) → Server Action catches, returns a generic error (A3: "server error → generic error message, form data not lost").
- `submitToSmartSheet` never throws in its stub form and is never awaited before the action returns, so it cannot affect the primary success/error path (FR-015 A2's resilience property, structurally guaranteed rather than tested via simulated failure).

## Testing

- Vitest: `formRouting` schema/seed validation, mirroring `seedData.test.ts`; `logSubmission` (appends correctly to a fresh vs. existing file, survives a corrupt/missing file); each Server Action's validation logic (required fields, email format, honeypot drop, routing lookup, error path) with the Sanity client and filesystem write mocked.
- Vitest + RTL: `InquiryForm` (renders configured fields per `fields` prop, blocks submit client-side on empty required field, shows server-returned field errors without clearing input, renders the confirmation message on success).
- Playwright e2e (extends `tests/e2e` pattern): for each of the three pages — navigate from a Footer link, fill and submit the form, see the FR-specified confirmation copy; one test submitting with a required field empty confirms the inline error and that the page doesn't navigate away.

## Ambiguities Resolved

- Appendix B.6's `mall` field on Form Routing Configuration is "optional," and none of FR-013/014/015's main flows describe per-mall routing for these three specific forms (each names one nominated team email). Resolved by leaving `mall` unset on all three seed documents — the field exists on the schema for a hypothetical future per-mall form, not exercised by this phase's content.
- FR-015's SmartSheet secondary channel and its "API failure must not block email routing" resilience requirement (A2) can't be tested against a real failure without a real SmartSheet account. Resolved by making the stub's fire-and-forget call structure itself the guarantee (it cannot block or fail the primary path by construction), rather than adding a simulated-failure toggle that exists only to exercise a code path no real integration will ever take this way.
- Neither PRD Section 5 nor Appendix A places Careers/Leasing/Space at One Ayala in the header nav; resolved by adding them to `Footer`, the only existing secondary-navigation surface, rather than inventing a new nav mechanism.

## Out of Scope for This Phase

Real Elastic Email integration, real SmartSheet API integration, per-mall form routing (schema supports it, unused), content migration, real deployment, real analytics/GA4, accessibility polish pass (sub-project 6). Any change to Malls, Stores, Articles, Search, Events, FAQs, Parking, Getting Here, or Plan Your Visit — all already shipped and untouched here.
