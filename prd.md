# AYALA MALLS WEBSITE REVAMP
## Product Requirements Document

**v1.0 · July 2026 · Draft — Pending ALMI Sign-Off**

| Field | Value |
|---|---|
| Document Title | Ayala Malls Website Revamp — Product Requirements Document |
| Version | 1.0 |
| Status | Draft — Pending ALMI Sign-Off |
| Owner | White Cloak Technologies, Inc. |
| Client | Ayala Land Malls, Inc. (ALMI) |
| Prepared For | ALMI Product, Marketing, and IT Teams |
| Prototype Basis | Ayala_Malls_Website_dc.html — Interactive prototype (17 screens) |
| Reference Documents | Delivery Plan Proposal (June 2026) · Signed SOW (July 2026) · New Website Project Scope Plan |

This PRD is the detailed functional specification for the Ayala Malls website rebuild. It is grounded in the interactive prototype and the Delivery Plan Proposal, and is structured to be AI-readable, implementation-ready, and directly usable as the primary development artifact. Sections mirror the prototype's 17 defined screens and the customer journey framework (Before, During, and After Mall Visit) established in the Delivery Plan.

---

## 1. Background

### 1.1 Problem Statement

The Ayala Malls website has experienced a significant and sustained decline in traffic and relevance. Three reinforcing problems drive the rebuild:

- **Traffic decline**: Monthly active users have fallen from a pre-pandemic peak of ~300,000 to ~110,000. SM Supermalls commands 68% of competitor digital share (Similarweb, March 2026) versus Ayala Malls at 19%.
- **Poor AI discoverability**: The ayalamalls.com domain influence score on ChatGPT is 0.15, compared to SM Supermalls at 4.17. Only 3% of AI-cited URLs covering Ayala Malls topics come from Ayala-owned sources. As consumers increasingly use full-sentence AI search (ChatGPT, Gemini), the current architecture cannot surface.
- **Structural platform failure**: The current site was built as an app-lite extension of the Zing mobile product — producing feature bloat, unclear information architecture, decentralized per-mall content that goes stale, and overlapping content sections that dilute both clarity and SEO. These are foundational problems that cannot be patched.

### 1.2 Solution Overview

The rebuilt Ayala Malls website is a customer-facing digital mall companion for web — optimized for AI-driven and question-based discovery, designed around the full mall customer journey. It serves both mall visitors (Before, During, and After visit) and business stakeholders (Leasing, Space Inquiry, Careers).

The platform is content-driven, not transactional at MVP. It establishes the structural and editorial foundation from which ALMI can grow traffic, AI citation share, and customer engagement.

### 1.3 Architectural Positioning

The website owns: the customer-facing discovery and planning surface; the CMS-governed content taxonomy (malls, stores, events, articles, FAQs); the form-based inquiry and lead-capture flows; the indoor navigation integration (MappedIn); and the editorial Articles publishing path for AI discovery.

It does not own at MVP: real-time parking availability and payment (vendor dependency); AI Chatbot / Digital Concierge (Phase 2 — Coniq); Apple/Google Wallet event passes (Phase 2); HR/Careers deep integration with SuccessFactors (Phase 2); the Zing mobile app and its backend services.

---

## 2. Goals

### 2.1 Operational Goals

- Serve the full customer journey: Before Mall Visit (planning, FAQs, events, parking, getting here), During Mall Visit (store directory, indoor navigation), and After Mall Visit (feedback, surveys).
- Establish a single, centralized content taxonomy replacing the decentralized per-mall model. One CMS, one editorial workflow, one source of truth.
- Provide an Articles content type that lets ALMI publish canonical, question-led answers under Ayala-owned URLs — directly addressing the 3% AI-cited URL share.
- Support corporate and business-facing needs through Leasing, Space Inquiry, and Careers pages.
- Deliver a mobile-first, responsive website that performs on Core Web Vitals benchmarks.

### 2.2 MVP Goals (Phase 1)

- Foundational website: custom design, Next.js frontend, CMS (Strapi or Sanity), full SEO and AI discovery foundation, Google Analytics, cookie consent.
- Content migration: full audit, cleaning, normalization, and migration of the existing site's content into the new CMS under the new taxonomy. Removal of Zing-inherited content and stale pages.
- Customer journey features: localized FAQs, Parking page, Getting Here page, Events listing and detail, Stores directory, Mall pages, Plan Your Visit hub.
- Articles: editorial content type, Articles hub, Article detail page. ALMI editorial team able to publish and update without developer involvement.
- Corporate pages: Leasing (Phase 1), Space Inquiry / Space at One Ayala (Phase 1). Careers page (Phase 1, interest-capture form).
- Form submission routing: all form submissions route to nominated ALMI emails, granular per mall and per form type.

### 2.3 AI Discovery Goals

- Server-rendered, crawlable HTML for all pages — no client-only rendering that AI crawlers cannot parse.
- JSON-LD schema markup at page level: Organization, Place, Event, Article, FAQPage where applicable.
- Semantic HTML throughout: article, section, header, nav, time, address — making the meaning of each block explicit, not just visual.
- Structured content in the CMS: defined fields and types (mall, store, article, event, FAQ) make content predictable to crawl.
- Articles editorial path: ALMI can publish question-led, canonical content under Ayala-owned URLs on a sustained cadence.

---

## 3. Scope

### 3.1 In Scope — Phase 1 MVP

- 17 prototype screens implemented: Home, Search Results, Malls Directory, Mall Page, Stores Directory, Articles Hub, Article Detail, Events Listing, Event Detail, Plan Your Visit, FAQs, Parking, Getting Here, Careers, Leasing, Space at One Ayala, and the persistent Header/Navigation.
- Foundational website: custom design, mobile-first Next.js frontend, headless CMS, single taxonomy, role-based access.
- SEO and AI discovery foundation: metadata, sitemap, Open Graph, Core Web Vitals, Google Search Console, JSON-LD schema, semantic HTML.
- Content migration: full audit, preparation, and execution. URL redirect mapping. Removal of Zing-related inherited content.
- Localized FAQs: per-mall, CMS-managed, searchable and filterable.
- Parking page: per-mall static information — rates, hours, entrances/exits, parking zones, accessibility bays. CMS-managed. Note on future real-time availability.
- Getting Here page: per-mall commute information — train, bus, ride-hailing, main access points. CMS-managed. Map embed.
- Events listing and Event detail: CMS-driven. Event registration noted as coming in a later phase.
- Stores Directory: searchable and filterable by mall and category. Merchant directory data migrated from the current site.
- Mall pages: per-mall overview — essentials, quick facts, stores preview, events preview.
- Articles hub and Article detail: editorial content type for SEO and AI discovery publishing.
- Leasing page: lead capture form routed to ALMI leasing team email.
- Space at One Ayala page: space inquiry form routed to ALMI commercial team email.
- Careers page: interest-capture form routed to ALMI talent team email.
- Form submission routing: granular per mall, per form type, configurable in CMS.
- Cookie consent banner and Data Privacy Act alignment (Philippine DPA).
- Accessibility: readable typography, color contrast, form labels, keyboard navigation.
- Google Analytics: configured and verified before launch.
- CMS training and editorial handover to ALMI content team before MVP launch.

### 3.2 Out of Scope at MVP

- Event registration and digital pass issuance (prototype notes 'Registration opens soon' — Phase 2).
- Real-time parking availability and cashless payment (prototype notes 'coming in a later phase').
- Step-by-step indoor navigation to individual stores (prototype notes 'coming in a later phase').
- AI Chatbot / Digital Concierge (Coniq) — Phase 2.
- Indoor Navigation via Duon (Glorietta and Manila Bay) — Phase 2.
- Apple Wallet and Google Wallet event passes — Phase 2.
- HR and Careers deep integration with SuccessFactors — Phase 2.
- Extended survey delivery channels beyond email (SMS, in-mall prompts, chatbot-triggered) — Phase 2.
- Customer feedback and survey workflow (post-event, post-navigation) — Phase 2.
- Parking vendor real-time integration — Phase 2.

### 3.3 Future Considerations (Phase 2)

- Event registration with receipt upload, OCR validation, and email/digital pass delivery.
- Apple Wallet and Google Wallet event passes with QR/barcode and on-ground validation.
- AI Chatbot / Digital Concierge (Coniq) with mall-specific knowledge base, escalation, and intent analytics.
- Duon indoor navigation for Glorietta and Manila Bay.
- Real-time parking availability and cashless payment.
- Customer feedback and survey workflow: email-triggered post-event and post-navigation surveys.
- Extended Transportation coverage: public transport, landmarks, ride-hailing pick-up and drop-off.
- SuccessFactors integration for HR and Careers.

---

## 4. Users & Actors

| Actor | Description |
|---|---|
| Mall Visitor (Anonymous) | The primary end-user. A person planning or on a mall visit who uses the website to find hours, stores, parking, directions, events, and articles. No account required. Accesses the website on mobile or desktop. |
| Mall Visitor (Registered — future) | Out of scope at MVP. Future phases may introduce account-based features (event registration, loyalty, wallet passes). |
| ALMI Content Editor | A member of the ALMI marketing or communications team who manages content in the CMS: mall information, FAQs, events, articles, stores data, and corporate pages. No developer involvement required for routine publishing. |
| ALMI CMS Administrator | An ALMI team member with admin-level CMS access. Manages the taxonomy, user roles, form routing, and configuration. |
| ALMI Leasing / Commercial Team | Receives form submissions from the Leasing page and Space at One Ayala inquiry form via nominated email routing. |
| ALMI Talent Team | Receives form submissions from the Careers interest-capture form via nominated email routing. |
| White Cloak (Developer) | Builds and maintains the platform. Responsible for the technical architecture, CMS configuration, integrations, and deployment pipeline. |
| Search Engine / AI Crawler | Google, ChatGPT, Gemini, and similar systems that crawl the website to index and cite its content. A primary non-human actor the architecture is explicitly designed to serve. |
| MappedIn (Phase 1 Integration) | The indoor navigation provider integrated for the Stores Directory and Mall Pages. Directional information and merchant location guidance across the Ayala Malls portfolio. |

---

## 5. Functional Requirements

### FR-ALMI-001: Home Page

*Phase 1 MVP. Two hero variants prototyped (dark overlay full-bleed and light split-layout). AI-powered search is prototyped as a UI surface; the live search behavior is defined in FR-ALMI-009.*

**Description**
The system shall serve the Home page as the primary landing surface. It presents a full-bleed hero with an AI-ready search bar, four quick-access journey tiles, a featured articles strip, and an events preview. The page is server-rendered and crawlable.

**Actors**
Mall Visitor (Anonymous), Search Engine / AI Crawler, ALMI Content Editor (via CMS).

**Preconditions**
- The website is live and publicly accessible.
- CMS content is published: at least one featured article, at least one upcoming event.

**Main Flow**
1. The visitor lands on the Home page. The server renders and delivers fully hydrated HTML.
2. The hero section displays the headline ('Find Your Mall, Plan Your Visit'), a search bar with a question-based placeholder prompt, and three suggestion chips for common queries.
3. Below the hero, four quick-access tiles are displayed for the primary journey paths (Malls, Stores, Events, Plan Your Visit).
4. A featured Articles strip displays question-led guide titles with 'All articles →' CTA.
5. An Events section displays upcoming events across the network.
6. The visitor can interact with the search bar, click a tile, or navigate via the persistent header.

**Alternate Flows**
- A1 — No featured articles published: the Articles strip is hidden or shows a placeholder; the page does not error.
- A2 — No upcoming events: the Events strip is hidden or shows a 'No upcoming events' message.
- A3 — Search query submitted: the system navigates to the Search Results page (FR-ALMI-009).

**Validation Rules**
- The page must render fully on the server (SSR/SSG) — no client-only rendering for content visible above the fold.
- Open Graph metadata and JSON-LD Organization schema are required.
- Core Web Vitals targets must be met: LCP < 2.5s, CLS < 0.1, INP < 200ms.
- The search bar and hero headline are the primary above-the-fold elements on mobile.

**Postconditions**
- Success: the Home page is rendered, all CMS content is displayed, and the page is crawlable and indexed.
- Alternate: missing CMS content degrades gracefully without error.

---

### FR-ALMI-002: Persistent Header and Navigation

*Phase 1 MVP. Header supports two states: solid (interior pages) and transparent overlay (Home hero). Navigation links are CMS-configurable.*

**Description**
The system shall provide a persistent header on every page containing the Ayala Malls logo, primary navigation links, and a search icon. The header switches between a transparent overlay state (on the Home hero) and a solid state (all other pages and on scroll).

**Actors**
Mall Visitor (Anonymous).

**Preconditions**
- The website is loaded and any page is active.

**Main Flow**
1. On the Home page before scroll: the header renders in transparent overlay mode with the white logo and white nav links over the hero image.
2. On scroll past the hero, or on any non-Home page: the header renders in solid mode with the full-color logo and standard nav links.
3. Primary navigation links are displayed: Malls, Stores, Events, Plan Your Visit, Articles.
4. A search icon on the right opens the search bar inline or navigates to the Search Results page.
5. The Ayala Malls logo links to the Home page.

**Alternate Flows**
- A1 — Mobile viewport: navigation collapses into a hamburger or bottom sheet pattern. Drawer opens on tap.
- A2 — Search icon tapped: the search bar expands inline in the header, or the visitor is navigated to the Search Results page.

**Validation Rules**
- The header must be present and functional on every page.
- The logo must use the correct variant (all-white on transparent, full-color on solid).
- Navigation links must be keyboard-navigable and screen-reader labelled.
- Underline animation on hover/active state is the visual affordance for the active page.

**Postconditions**
- Success: the header renders correctly in both states; navigation links are functional and accessible.

---

### FR-ALMI-003: Malls Directory

*Phase 1 MVP. Prototype screen label: 'Malls directory'. Replaces the decentralized per-mall page model with a single searchable directory driven by the centralized CMS taxonomy.*

**Description**
The system shall provide a Malls Directory page that lists every Ayala Mall in the Philippines, searchable by name and filterable by region. Selecting a mall navigates to its Mall Page (FR-ALMI-004).

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- At least one mall is published in the CMS with name, location, region, weekday hours, weekend hours, and parking information.

**Main Flow**
1. The visitor opens the Malls Directory. The page renders all published malls.
2. A search field allows filtering by name or location. A region filter allows filtering by geographic area.
3. Each mall tile displays the mall name, location summary, and a 'View mall →' CTA.
4. Selecting a mall navigates to that mall's Mall Page.

**Alternate Flows**
- A1 — No search results: the empty state displays 'No malls match your search' with a prompt to clear filters.
- A2 — CMS has no published malls: the page displays an empty state without error.

**Validation Rules**
- Mall tiles must render with the name and location as a minimum. Missing optional fields (hero image, hours) must not break the tile.
- Search is client-side filtered against the pre-rendered list for speed.
- JSON-LD schema: ItemList containing Place entries for each mall.

**Postconditions**
- Success: all published malls are listed and searchable; selecting a mall navigates to its Mall Page.

---

### FR-ALMI-004: Mall Page

*Phase 1 MVP. Prototype screen label: 'Mall page'. The 'mall switcher' (Viewing mall [X]) is a persistent UI pattern across all per-mall pages (FAQs, Parking, Getting Here) allowing the visitor to switch context without leaving the section.*

**Description**
The system shall provide a dedicated Mall Page for each Ayala Mall, displaying the mall's essential information, quick facts, a stores preview, and upcoming events. A mall-context switcher is persistently available to switch to another mall.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- The mall is published in the CMS with name, location, hours, parking information, and at least a brief descriptive summary.

**Main Flow**
1. The visitor navigates to a Mall Page (from the Malls Directory, a search result, or a direct link).
2. The 'The Essentials' block displays: mall name, location, weekday hours, weekend hours, and parking summary.
3. Quick facts are displayed in a structured summary: Location, Weekday hours, Weekend hours, Parking.
4. A 'Stores and Dining Here' preview section shows the first few stores with a 'Full directory →' link to the Stores Directory filtered to that mall.
5. A 'Happening at [Mall]' section shows upcoming events at that mall.
6. The mall-context switcher ('Viewing mall [X]') allows the visitor to switch to another mall's page.

**Alternate Flows**
- A1 — No upcoming events for this mall: the events section is hidden or shows a 'No upcoming events at this mall' message.
- A2 — Mall page accessed for a mall not in the CMS: returns a 404 page with a link back to the Malls Directory.

**Validation Rules**
- Required CMS fields for a published mall: name, location, weekday hours, weekend hours, parking summary.
- JSON-LD schema: Place with address, openingHours.
- The mall-context switcher must update the page URL to the selected mall's path.

**Postconditions**
- Success: the Mall Page renders with all available content; the stores preview and events are displayed; the mall switcher is functional.

---

### FR-ALMI-005: Stores Directory

*Phase 1 MVP. Prototype screen label: 'Stores directory'. Step-by-step indoor navigation to each store is explicitly noted in the prototype as 'coming in a later phase'. MappedIn integration provides directional guidance at the mall level.*

**Description**
The system shall provide a Stores Directory page that lists all merchants across the Ayala Malls network, searchable by store name and filterable by mall and category (Dining, Retail, Services, Entertainment). Store data is migrated from the current site and maintained in the CMS.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), MappedIn (integration).

**Preconditions**
- Merchant directory data has been migrated, cleaned, and published in the CMS.
- MappedIn integration is configured for indoor navigation context.

**Main Flow**
1. The visitor opens the Stores Directory. Published stores are listed.
2. A search field filters by store name. A mall filter narrows by property. A category filter (Dining, Retail, Services, Entertainment) narrows by type.
3. Each listing displays: store name, category, mall, and floor/location if available.
4. A note informs visitors that step-by-step indoor navigation is coming in a later phase.
5. MappedIn directional guidance is available where configured for the mall.

**Alternate Flows**
- A1 — No stores match filters: the empty state displays 'No stores match your filters yet. Try a different category or clear your search.'
- A2 — MappedIn integration unavailable for a mall: directional information falls back to static landmark-based text.

**Validation Rules**
- Required fields per store listing: name, category, mall. Floor/location optional.
- The listing count is displayed ('X listings').
- Filtering must update the URL query parameters so filtered views are linkable and shareable.

**Postconditions**
- Success: all published stores are listed; filters and search function correctly; MappedIn context is available where configured.

---

### FR-ALMI-006: Articles Hub and Article Detail

*Phase 1 MVP. Prototype screen labels: 'Articles hub', 'Article detail'. The Articles content type is the primary mechanism for addressing the AI discovery gap — question-led, canonical answers under Ayala-owned URLs.*

**Description**
The system shall provide an Articles Hub listing all published articles, and an Article Detail page for each. Articles are question-led, editorially authored content. The hub displays a featured article in a large focal card with supporting articles. Article detail pages display the full content with a 'Short Answer' summary, the full body, and related guides.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- At least one article is published in the CMS with: title, short answer, body content, and publication date.

**Main Flow**
1. The visitor opens the Articles Hub. Published articles are displayed, with the most recent or featured article in a prominent focal card.
2. Each article card shows the title, a brief excerpt, and a 'Read the guide →' CTA.
3. The visitor selects an article and is navigated to the Article Detail page.
4. The Article Detail page displays: the article title, author ('Ayala Malls Editorial'), update date, the 'Short Answer' summary, the full body, and a 'Related Guides' section.
5. A '← All articles' link is persistently available to return to the hub.

**Alternate Flows**
- A1 — No published articles: the hub displays an empty state without error.
- A2 — Article detail accessed for an unpublished or deleted article slug: returns a 404 page.

**Validation Rules**
- Required CMS fields per article: title, short answer (displayed as 'The Short Answer' pull-quote), body, publication date, at least one category tag.
- JSON-LD schema: Article with headline, datePublished, dateModified, author.
- Canonical URL must be set on every article. No duplicate content across malls.
- The 'Short Answer' summary must appear near the top of the article — it is the answer AI assistants are most likely to index and cite.

**Postconditions**
- Success: published articles are listed in the hub; article detail pages render with full content; related guides are shown; the page is indexed and citable by AI assistants.

---

### FR-ALMI-007: Events Listing and Event Detail

*Phase 1 MVP. Prototype screen labels: 'Events listing', 'Event detail'. Online event registration is prototyped as 'Registration opens soon — coming in a later phase'. Phase 2 will add event registration with receipt upload, digital pass delivery, and Apple/Google Wallet integration.*

**Description**
The system shall provide an Events Listing page showing all upcoming events across the Ayala Malls network, filterable by mall. An Event Detail page shows the full event information. Registration is noted as coming in a later phase; Phase 1 displays event information only.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- At least one event is published in the CMS with: event name, mall, date/time, and a short description.

**Main Flow**
1. The visitor opens the Events Listing. Published upcoming events are listed with a mall filter.
2. Each event card shows the event name, mall, date, and a 'View event →' CTA.
3. The visitor selects an event and is navigated to the Event Detail page.
4. The Event Detail page displays: event name, mall, date/time, full description, and a 'Want to register?' section noting that online registration is coming in a later phase.
5. A 'More Events' section shows additional upcoming events at the bottom.
6. A '← All events' link navigates back to the listing.

**Alternate Flows**
- A1 — No upcoming events: the listing displays 'No upcoming events' with a note to check back later.
- A2 — Event detail accessed for a past or unpublished event: returns a 404 or redirects to the Events Listing.

**Validation Rules**
- Required CMS fields per event: name, mall, start date and time, description.
- JSON-LD schema: Event with name, startDate, location.
- Past events must not appear in the upcoming events listing (filtered by date).
- The 'Registration opens soon' message must only appear on events flagged as registration-enabled in the CMS.

**Postconditions**
- Success: upcoming events are listed and filterable; event detail pages render; the registration note is displayed where applicable; events are indexed.

---

### FR-ALMI-008: Plan Your Visit Hub

*Phase 1 MVP. Prototype screen label: 'Plan your visit'. The hub is the entry point for the Before Mall Visit journey. It presents four topic tiles (FAQs, Parking, Getting Here, and a Phase 2 placeholder for Indoor Navigation) with a mall-context switcher.*

**Description**
The system shall provide a Plan Your Visit hub page that serves as the entry point for visit-planning information. It presents navigable topic tiles for FAQs, Parking, Getting Here, and (as a Phase 2 placeholder) Indoor Navigation, with a persistent mall-context switcher.

**Actors**
Mall Visitor (Anonymous).

**Preconditions**
- The website is live.

**Main Flow**
1. The visitor navigates to Plan Your Visit from the header or a quick-access tile on the Home page.
2. The page displays a section intro: 'Everything You Need Before You Go — Parking, directions, and the questions visitors ask most.'
3. Four topic tiles are displayed: FAQs, Parking, Getting Here, and a future Indoor Navigation tile (Phase 2).
4. Each tile links to the corresponding per-mall section page, pre-loaded with the selected mall's context.
5. A mall-context switcher is present to switch between malls.

**Alternate Flows**
- A1 — No mall selected: the hub opens with the first available mall pre-selected.

**Validation Rules**
- The mall switcher must persist across all Plan Your Visit sub-pages (FAQs, Parking, Getting Here).
- Indoor Navigation tile must display a 'coming soon' state at Phase 1 and not link to a broken page.

**Postconditions**
- Success: the hub renders with all four tiles; the mall switcher is functional; navigation to sub-pages is correct.

---

### FR-ALMI-009: Localized FAQs

*Phase 1 MVP. Prototype screen label: 'FAQs'. FAQs are per-mall and CMS-managed. The prototype shows a keyword search with a 'No questions match' empty state. FAQPage JSON-LD is the primary AI discovery mechanism for this content type.*

**Description**
The system shall provide a per-mall FAQs page with a searchable and browsable list of questions and answers. FAQs are authored and maintained in the CMS by ALMI content editors. The page is structured for FAQPage schema and AI discovery.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- At least one FAQ entry is published in the CMS for the selected mall, with question and answer fields.

**Main Flow**
1. The visitor opens the FAQs page, pre-loaded with the current mall context from the mall switcher.
2. A search field allows keyword filtering across questions and answers.
3. FAQs are grouped by topic category (e.g. parking, hours, accessibility, events).
4. The visitor selects a question to expand the answer.
5. The mall switcher allows switching to a different mall's FAQs.

**Alternate Flows**
- A1 — No FAQ matches the search: the empty state displays 'No questions match that search. Try a simpler keyword like "parking" or "hours".'
- A2 — No FAQs published for this mall: the page displays an empty state without error.

**Validation Rules**
- Required CMS fields per FAQ: question, answer, topic category, mall.
- JSON-LD schema: FAQPage with MainEntity Question/Answer pairs.
- Search must be client-side for speed; it does not require a server round-trip.
- Keyword matching should cover both the question and the answer text.

**Postconditions**
- Success: FAQs are displayed and searchable; the FAQPage schema is present; the mall switcher is functional.

---

### FR-ALMI-010: Parking Page

*Phase 1 MVP. Prototype screen label: 'Parking'. Static information only at Phase 1. The prototype includes a note: 'Real-time parking availability and cashless payment are coming in a later phase.' Phase 2 will add vendor integration.*

**Description**
The system shall provide a per-mall Parking page displaying static parking information: a short answer summary, entrances and exits, parking zones, and a 'Good to Know' notes section. The page includes a note that real-time availability and cashless payment are coming in a later phase.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- Parking information is published in the CMS for the selected mall: at least the short answer summary and at least one entrance.

**Main Flow**
1. The visitor opens the Parking page, pre-loaded with the mall context.
2. A 'Short Answer' block displays a concise summary: parking availability, hours, and accessibility bays.
3. Entrances are listed with directional arrows and identifiers.
4. Exits are listed with directional arrows and identifiers.
5. Parking zones are displayed with names and descriptions.
6. A 'Good to Know' section displays additional notes (e.g. peak hour advisories, PWD/senior/family bays).
7. A note informs visitors that real-time parking availability and cashless payment are coming in a later phase.

**Alternate Flows**
- A1 — No parking information published for this mall: a placeholder message is shown.

**Validation Rules**
- Required CMS fields: short answer summary, at least one entrance.
- Optional fields (exits, zones, Good to Know notes) must not break the page if absent.
- JSON-LD schema: Place with parking information (amenityFeature).
- Real-time parking placeholder note must always be visible at Phase 1.

**Postconditions**
- Success: the Parking page renders with all available content; the mall switcher is functional.

---

### FR-ALMI-011: Getting Here Page

*Phase 1 MVP. Prototype screen label: 'Getting here'. Content covers train, bus, ride-hailing, and main access points. A map embed (Google Maps or similar) shows the main access points.*

**Description**
The system shall provide a per-mall Getting Here page with commute and access information: train routes, bus routes, ride-hailing guidance, and main access points. A map embed displays the mall's location with entry point markers. Content is CMS-managed per mall.

**Actors**
Mall Visitor (Anonymous), ALMI Content Editor (via CMS), Search Engine / AI Crawler.

**Preconditions**
- Getting here information is published in the CMS for the selected mall: at least one transport mode and the main access point.

**Main Flow**
1. The visitor opens the Getting Here page, pre-loaded with the mall context.
2. A page intro describes general accessibility: 'reachable by train, bus, and ride-hailing, with signposted pedestrian access from the main road.'
3. Transport mode sections: By Train, By Bus, Ride-hailing — each displaying CMS-managed instructions.
4. Main Access Points: a bullet list of primary entry points.
5. A map embed shows the mall location with access point markers. A note: 'Showing [mall name]. Switch malls above to update the map.'

**Alternate Flows**
- A1 — Map embed fails to load: a fallback static map image or address text is shown.
- A2 — A transport mode section has no content for this mall: the section is hidden.

**Validation Rules**
- Required CMS fields: mall location coordinates (for map), at least one transport mode entry, at least one access point.
- Map embed must not block page render; it loads after main content (lazy).
- JSON-LD schema: Place with address and geo coordinates.

**Postconditions**
- Success: the Getting Here page renders with all available transport mode content; the map embed loads; the mall switcher is functional.

---

### FR-ALMI-012: Search and AI-Ready Search Results

*Phase 1 MVP. Prototype screen label: 'Search results'. The search bar accepts full-sentence, question-based queries. At Phase 1 the results are powered by structured CMS content. Phase 2 may introduce AI-augmented answer generation.*

**Description**
The system shall provide a Search page that accepts question-based queries and returns structured results from CMS content (malls, stores, events, articles, FAQs). The search UI is designed for natural-language, full-sentence queries. An empty state provides guidance on query phrasing.

**Actors**
Mall Visitor (Anonymous), Search Engine / AI Crawler.

**Preconditions**
- CMS content is published across malls, stores, events, articles, and FAQs.

**Main Flow**
1. The visitor enters a question in the search bar (Home page or header) and submits.
2. The system navigates to the Search Results page with the query in the URL.
3. Results are displayed grouped by content type (Malls, Stores, Events, Articles, FAQs).
4. Each result links to its canonical page.
5. Suggestion chips (quick queries) are displayed below the search bar for common queries.

**Alternate Flows**
- A1 — No results found: the empty state displays 'We could not find a match for that yet. Try a mall name, a store, or a full question like "What time do the malls open?"' with 'Try asking' suggestion chips.
- A2 — Query matches a single canonical page (e.g. a specific mall name): the system may navigate directly.

**Validation Rules**
- The search query must be reflected in the URL parameter for shareable and indexable search results.
- Search placeholder: 'Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?'
- Results must be ranked by relevance; articles and FAQs are prioritized for question-based queries.

**Postconditions**
- Success: search results are displayed; empty state handles no-match gracefully; suggestion chips guide query refinement.

---

### FR-ALMI-013: Careers Page

*Phase 1 MVP. Prototype screen label: 'Careers'. At Phase 1, the page is an interest-capture form routing to the ALMI talent team email. Phase 2 evaluation will determine whether a deeper SuccessFactors integration is built.*

**Description**
The system shall provide a Careers page presenting the Ayala Malls employer brand and an interest-capture form. The form collects name, email, area of interest, and a brief message. On submission, the data routes to the ALMI talent team's nominated email address.

**Actors**
Job Seeker (anonymous visitor), ALMI Talent Team.

**Preconditions**
- A nominated ALMI talent team email address is configured in the CMS for form routing.

**Main Flow**
1. The visitor navigates to the Careers page.
2. The page displays: employer value propositions ('What we look for', 'Where you will work', 'How we hire') and a 'Register your interest' form.
3. Form fields: Full name (required), Email (required), Area of interest (e.g. Marketing, Operations, Leasing), Message.
4. The visitor submits the form.
5. The system routes the submission to the configured ALMI talent team email.
6. A confirmation message is displayed: 'Thanks, we have your details.'

**Alternate Flows**
- A1 — Required fields (name or email) missing: submission is blocked with inline validation errors.
- A2 — Email format invalid: submission is blocked with an inline validation message.
- A3 — Form submission fails (server error): a generic error message is shown; the form data is not lost.

**Validation Rules**
- Full name and email are required. Email must be a valid format.
- Area of interest and message are optional.
- Submissions must route to the configured ALMI talent team email address.
- A CSRF token or honeypot anti-spam mechanism must be present.
- A success confirmation must be displayed on submission; the form must not re-submit on page refresh.

**Postconditions**
- Success: the form submission routes to the ALMI talent team email; the confirmation message is displayed.
- Alternate: validation failures block submission with clear inline messages.

---

### FR-ALMI-014: Leasing Page

*Phase 1 MVP. Prototype screen label: 'Leasing'. The form captures brand/company name, area of interest, and contact details. The Apply Now flow (link to the external leasing application form) is a Phase 1 deliverable per the Delivery Plan.*

**Description**
The system shall provide a Leasing page presenting the Ayala Malls leasing value proposition and an inquiry form. The form collects name, email, brand or company name, and a description of what the prospect is looking for. On submission, the data routes to the ALMI leasing team's nominated email address.

**Actors**
Prospective Tenant (anonymous visitor), ALMI Leasing Team.

**Preconditions**
- A nominated ALMI leasing team email address is configured in the CMS for form routing.

**Main Flow**
1. The visitor navigates to the Leasing page.
2. The page displays three value proposition tiles (Prime locations, Flexible formats, A partner team) and an 'Enquire about leasing' form.
3. Form fields: Full name (required), Email (required), Brand or company (required), What you are looking for — 'Preferred malls, space type, and timeline' (optional).
4. The visitor submits the form.
5. The system routes the submission to the configured ALMI leasing team email.
6. A confirmation message is displayed: 'Thanks for your interest.'

**Alternate Flows**
- A1 — Required fields missing: submission is blocked with inline validation.
- A2 — Form submission fails: a generic error is shown; form data is preserved.

**Validation Rules**
- Full name, email, and brand/company name are required. Email must be valid format.
- 'What you are looking for' is optional.
- Submissions must route to the configured ALMI leasing team email.
- Anti-spam mechanism (CSRF or honeypot) must be present.

**Postconditions**
- Success: the inquiry routes to ALMI leasing email; confirmation message shown.
- Alternate: validation failures block submission with clear inline messages.

---

### FR-ALMI-015: Space at One Ayala Inquiry

*Phase 1 MVP. Prototype screen label: 'Space at One Ayala'. This is the website-native replacement for the current SmartSheet form, with submissions routing to SmartSheet via API and to nominated ALMI emails per mall.*

**Description**
The system shall provide a dedicated Space at One Ayala page presenting the venue proposition and a space inquiry form. The form collects full name, email, company, and space/timeline requirements. Submissions route to the ALMI commercial team's nominated email and to SmartSheet via API.

**Actors**
Brand / Event Organizer (anonymous visitor), ALMI Commercial Team.

**Preconditions**
- A nominated ALMI commercial team email is configured for form routing.
- SmartSheet API credentials are configured if the SmartSheet integration is active.

**Main Flow**
1. The visitor navigates to the Space at One Ayala page.
2. The page displays One Ayala's positioning (gateway location, transit connectivity, footfall profile) and three venue feature tiles (A connected hub, Everyday footfall, Room to grow).
3. The 'Enquire about space' form displays: Full name (required), Email (required), Company (required), Space type and timeline (optional additional notes).
4. The visitor submits the form.
5. The system routes the submission to the nominated commercial team email and, if configured, to SmartSheet via API.
6. A confirmation message is displayed: 'Thanks for your interest.'

**Alternate Flows**
- A1 — Required fields missing: submission blocked with inline validation.
- A2 — SmartSheet API unavailable: submission still completes via email routing; the API failure is logged silently.

**Validation Rules**
- Full name, email, and company are required. Email must be valid format.
- Submissions must route to the nominated ALMI email as the primary channel.
- SmartSheet API routing is a secondary channel; its failure must not block the primary email route.

**Postconditions**
- Success: submission routes to email (and SmartSheet where configured); confirmation displayed.
- Alternate: SmartSheet failure is handled silently; email routing still succeeds.

---

## 6. Lifecycle

Content record-type status progressions in the CMS.

| Record Type | Status Progression |
|---|---|
| Mall | Draft → Under Review → Published → Archived |
| Store / Merchant | Draft → Published → Archived (removed from directory) |
| FAQ | Draft → Published → Archived |
| Article | Draft → Scheduled → Published → Unpublished |
| Event | Draft → Published → Past (auto on event end date) → Archived |
| Form Submission (Careers / Leasing / Space) | Received → Routed to nominated email → Closed (no CMS status; submission is an event, not a record) |

---

## 7. Permissions & Access Control

| Capability | ALMI Editor | ALMI Admin | White Cloak Dev | Anonymous Visitor |
|---|---|---|---|---|
| Browse all public pages | — | — | — | Yes |
| Submit forms (Careers, Leasing, Space) | — | — | — | Yes |
| Publish / unpublish articles | Yes | Yes | Yes | No |
| Manage mall and FAQ content | Yes | Yes | Yes | No |
| Manage events | Yes | Yes | Yes | No |
| Configure form routing | No | Yes | Yes | No |
| Manage CMS taxonomy and schema | No | Yes | Yes | No |
| Deploy to production | No | No | Yes | No |
| Access analytics dashboard | No | Yes | Yes | No |

---

## 8. Audit & Governance

- All form submissions (Careers, Leasing, Space at One Ayala) are logged with timestamp, form type, mall context, and submission ID before routing.
- CMS content changes are logged with author, timestamp, content type, record reference, and action (create / update / publish / unpublish).
- URL redirect mappings from the current site's URLs to new URLs are documented and maintained in a redirect register before MVP launch.
- Google Analytics tracking verifies conversion events for form submissions before go-live.
- The content migration audit trail documents every page classified as migrate, consolidate, or remove, with ALMI sign-off on migrated content during UAT.

---

## 9. Notifications

| Trigger | Recipient | Channel | FR Basis |
|---|---|---|---|
| Careers interest form submitted | ALMI Talent Team (nominated email) | Email | FR-ALMI-013 |
| Leasing inquiry form submitted | ALMI Leasing Team (nominated email) | Email | FR-ALMI-014 |
| Space at One Ayala inquiry submitted | ALMI Commercial Team (nominated email) + SmartSheet API | Email + API | FR-ALMI-015 |
| Submission confirmation to visitor | Visitor (browser confirmation message) | In-page | FR-ALMI-013/014/015 |
| CMS content published (article, event, FAQ) | No external notification; audit log entry only | Audit log | Section 8 |

---

## 10. Non-Functional Requirements

### NFR-ALMI-001 Performance
- Core Web Vitals on mobile: LCP < 2.5s, CLS < 0.1, INP < 200ms on a median mobile device on 4G.
- Server-rendered pages (SSR/SSG) — no client-only rendering for above-the-fold content.
- Images must be served in next-gen formats (WebP/AVIF) with responsive srcsets.
- Third-party scripts (Analytics, map embeds) must not block the critical rendering path.

### NFR-ALMI-002 AI Discoverability and SEO
- Every published page must have a unique title tag, meta description, and canonical URL.
- JSON-LD schema required per page type: Organization (Home), Place (Mall Page, Parking, Getting Here), Article (Article Detail), Event (Event Detail), FAQPage (FAQs).
- Semantic HTML required throughout: article, section, header, nav, time, address, h1–h6 in correct hierarchy.
- XML sitemap generated and submitted to Google Search Console before launch.
- Open Graph and Twitter Card metadata required on all public pages.

### NFR-ALMI-003 Security
- All form submissions: CSRF protection or honeypot anti-spam mechanism.
- No PII logged in client-side analytics events beyond anonymous session identifiers.
- Cookie consent banner required before non-essential cookies (Analytics) are set. Compliant with the Philippine Data Privacy Act.
- CMS access requires authentication; public-facing website has no authenticated user sessions at Phase 1.
- HTTPS enforced on all routes; HSTS header configured.
- VAPT recommended before MVP go-live given form submission flows.

### NFR-ALMI-004 Accessibility
- WCAG 2.1 AA as the target. Readable typography, sufficient color contrast ratios, form labels associated with inputs, keyboard navigation for all interactive elements.
- Screen reader compatibility: all images have meaningful alt text; decorative images have empty alt attributes.
- Focus indicators visible on all interactive elements.

### NFR-ALMI-005 Mobile Responsiveness
- Mobile-first build. No separate mobile version — a single responsive codebase across phones, tablets, and desktops.
- Forms and interactive elements must be usable on small touchscreen viewports (minimum 375px width).
- Touch targets minimum 44×44px per WCAG 2.5.5.

### NFR-ALMI-006 Maintainability
- All content editable in the CMS by ALMI content editors without developer involvement.
- Form routing (nominated email addresses per mall, per form) configurable in the CMS without a code deploy.
- URL redirect register maintainable by the ALMI team or WC without a full deploy cycle.
- CMS content types and schema are documented in a Content Model Reference delivered at handover.

### NFR-ALMI-007 Analytics
- Google Analytics 4 configured and verified against the production site before launch.
- Page views tracked for all public pages.
- Form submission events tracked as conversion goals: Careers interest, Leasing inquiry, Space at One Ayala inquiry.
- Search query tracking: queries submitted via the search bar captured (anonymized).

---

## 11. Dependencies

| Dependency | Type | Notes |
|---|---|---|
| Next.js (Frontend Framework) | Required | SSR/SSG, Core Web Vitals optimization, crawlable HTML for AI and search engine discovery. |
| Strapi or Sanity (CMS) | Required — model to be selected by ALMI | Structured content, role-based access, CMS Studio editorial interface. |
| Vercel (Model 2) or AWS (Model 1) | Required — determined by model selection | Production hosting, deployment pipeline, global edge delivery. |
| MappedIn (Indoor Navigation) | Required for Stores Directory (Phase 1) | SDK/API integration. Mall data completeness is a dependency. Landmark fallback if maps unavailable. |
| Google Analytics 4 | Required | Configured and verified before go-live. |
| SmartSheet API | Required for Space at One Ayala form (Phase 1) | Submissions route to SmartSheet and to nominated email. API failure must not block email routing. |
| Google Maps or Mapbox (map embed) | Required for Getting Here page | Lazy-loaded. Must not block page render. |
| Elastic Email (email delivery) | Required for form submission routing | Primary delivery channel for form routing to ALMI nominated emails. |
| Coniq (AI Chatbot) | Phase 2 — out of scope at MVP | Digital concierge embed. Vendor coordination required. |
| Duon (Indoor Navigation — Glorietta/Manila Bay) | Phase 2 — out of scope at MVP | Sophisticated indoor maps. Requires vendor coordination. |
| SuccessFactors (HR/Careers) | Phase 2 — evaluation in Phase 2 | Deeper careers integration. Phase 1 is interest-capture form only. |
| Apple Wallet / Google Wallet | Phase 2 — out of scope at MVP | Event pass generation. Requires compliance with Apple/Google pass specifications. |

---

## 12. Risks

| Risk ID | Risk | Mitigation |
|---|---|---|
| RSK-001 | Content migration completeness: the current site's decentralized model means content may be stale, duplicated, or inconsistently structured across malls. | Three-phase migration (Plan → Prepare → Execute). Full audit in Phase 1 discovery. ALMI sign-off on migrated content during UAT. |
| RSK-002 | Mall data completeness for MappedIn: merchant directory data may have duplicates, naming inconsistencies, and category misalignments that block indoor navigation integration. | Merchant Directory migration is a dedicated workstream. Reconciliation and normalization during Migration Preparation. Landmark-based fallback in Phase 1. |
| RSK-003 | AI discovery outcomes: traffic recovery and AI citation share improvement depend on ALMI's editorial discipline and publishing cadence — not on the technology foundation alone. | The architecture removes structural barriers. Articulate this boundary clearly to ALMI. Provide an Articles editorial playbook at CMS handover. |
| RSK-004 | ALMI input delays: brand assets, credentials, taxonomy decisions, and content sign-off are required on schedule to meet Phase 1 milestones. | Document all ALMI input requirements and their impact dates explicitly. Escalate delays as blockers at the first sign. |
| RSK-005 | Form routing configuration: nominated email addresses per mall and per form type must be confirmed before launch; incorrect routing is a live data loss risk. | Form routing is CMS-configurable and verifiable pre-launch. Confirm all routing in UAT with ALMI stakeholders. |
| RSK-006 | SmartSheet API availability: if the SmartSheet API is unavailable, Space at One Ayala form submissions must still route via email. | Email routing is the primary channel. SmartSheet API is secondary. API failure is handled silently and logged. |
| RSK-007 | Phase 2 vendor readiness (Coniq, Duon, Apple/Google Wallet, SuccessFactors): vendor timelines may shift the Phase 2 scope. | Phase 2 scoping checkpoint at end of Phase 1. Vendor readiness assessed before Phase 2 scope is confirmed. |
| RSK-008 | Data Privacy Act compliance: form submissions collect PII. Cookie consent and DPA alignment must be in place before go-live. | Cookie consent banner implemented in Phase 1. VAPT recommended before MVP go-live. DPA alignment documented. |

---

## Appendix A — Screen Register

All 17 screens defined in the interactive prototype and their FR mapping.

| Screen Label | Prototype State | FR Reference | Journey | Phase |
|---|---|---|---|---|
| Header / Navigation | isHome / all states | FR-ALMI-002 | Global | Phase 1 |
| Home hero | isHome | FR-ALMI-001 | Landing | Phase 1 |
| Search results | isSearch | FR-ALMI-012 | Discovery | Phase 1 |
| Malls directory | isMalls | FR-ALMI-003 | Before Visit | Phase 1 |
| Mall page | isMallPage | FR-ALMI-004 | Before Visit | Phase 1 |
| Stores directory | isStores | FR-ALMI-005 | During Visit | Phase 1 |
| Articles hub | isArticles | FR-ALMI-006 | AI Discovery | Phase 1 |
| Article detail | isArticles (detail) | FR-ALMI-006 | AI Discovery | Phase 1 |
| Events listing | isEvents | FR-ALMI-007 | Before Visit | Phase 1 |
| Event detail | isEvents (detail) | FR-ALMI-007 | Before Visit | Phase 1 |
| Plan your visit | isPlan | FR-ALMI-008 | Before Visit | Phase 1 |
| FAQs | isFAQ | FR-ALMI-009 | Before Visit | Phase 1 |
| Parking | isParking | FR-ALMI-010 | Before Visit | Phase 1 |
| Getting here | isGetting | FR-ALMI-011 | Before Visit | Phase 1 |
| Careers | isCareers | FR-ALMI-013 | Corporate | Phase 1 |
| Leasing | isLeasing | FR-ALMI-014 | Corporate | Phase 1 |
| Space at One Ayala | isSpace | FR-ALMI-015 | Corporate | Phase 1 |

---

## Appendix B — CMS Content Model

Key fields per content type. This is the minimum viable schema for Phase 1. Additional fields are defined during the Phase 1 Discovery and Design stage.

### B.1 Mall

| Field | Type / Notes |
|---|---|
| name | Text — required. Display name of the mall. |
| slug | Text — required, unique. URL path segment. |
| location | Text — required. City / area description. |
| region | Select — required. Metro Manila / South Luzon / Visayas / etc. |
| weekday_hours | Text — required. |
| weekend_hours | Text — required. |
| parking_summary | Rich text — required. Short answer block for Parking page. |
| geo_coordinates | Geo — required for map embed on Getting Here page. |
| hero_image | Media — optional. |
| status | Select — Draft / Published / Archived. |

### B.2 Store / Merchant

| Field | Type / Notes |
|---|---|
| name | Text — required. |
| category | Select — Dining / Retail / Services / Entertainment. |
| mall | Relation — Mall (required). |
| floor_location | Text — optional. |
| mappedin_id | Text — optional. MappedIn store identifier for indoor navigation context. |
| status | Select — Draft / Published / Archived. |

### B.3 Article

| Field | Type / Notes |
|---|---|
| title | Text — required. |
| slug | Text — required, unique. |
| short_answer | Rich text — required. Displayed as 'The Short Answer' pull-quote. AI-indexed. |
| body | Rich text — required. |
| category_tags | Multi-select — required (min 1). |
| related_malls | Relation — Mall (optional). |
| published_at | DateTime — required for published articles. |
| status | Select — Draft / Scheduled / Published / Unpublished. |

### B.4 Event

| Field | Type / Notes |
|---|---|
| name | Text — required. |
| mall | Relation — Mall (required). |
| start_datetime | DateTime — required. |
| end_datetime | DateTime — optional. |
| description | Rich text — required. |
| registration_enabled | Boolean — controls 'Registration opens soon' display. |
| image | Media — optional. |
| status | Select — Draft / Published / Archived. |

### B.5 FAQ

| Field | Type / Notes |
|---|---|
| question | Text — required. |
| answer | Rich text — required. |
| topic_category | Select — Parking / Hours / Accessibility / Events / Transport / Services / Other. |
| mall | Relation — Mall (required, for per-mall FAQs). |
| status | Select — Draft / Published / Archived. |

### B.6 Form Routing Configuration

| Field | Type / Notes |
|---|---|
| form_type | Select — Careers / Leasing / Space at One Ayala. |
| mall | Relation — Mall (optional; if set, routing is per-mall). |
| nominated_email | Email — required. The ALMI team email that receives submissions. |
| smartsheet_integration | Boolean — enables SmartSheet API routing (Space at One Ayala only). |

---

## Appendix C — AI Discovery Schema Register

JSON-LD schema types required per page. Schema is injected server-side in the `<head>` of each rendered page.

| Page / Screen | JSON-LD Type | Key Fields |
|---|---|---|
| Home | Organization | name, url, logo, sameAs (social profiles) |
| Mall Page | Place | name, address, openingHours, geo, amenityFeature (parking) |
| Mall Page | LocalBusiness | name, address, telephone, openingHoursSpecification |
| Article Detail | Article | headline, author, datePublished, dateModified, image, url |
| Event Detail | Event | name, startDate, endDate, location (Place), organizer |
| FAQs | FAQPage | mainEntity: Question + acceptedAnswer per FAQ entry |
| Parking Page | Place (amenityFeature) | parking: ParkingFacility with name, openingHours |
| Getting Here Page | Place | geo, address, publicTransportationAccessibility |
| Stores Directory | ItemList | itemListElement: ListItem per store (Store or LocalBusiness) |
| Malls Directory | ItemList | itemListElement: ListItem per mall (Place) |
| Articles Hub | CollectionPage | hasPart: Article references |

---

*— End of Document —*

*Ayala Malls Website Revamp PRD · White Cloak Technologies · July 2026 · Confidential*
