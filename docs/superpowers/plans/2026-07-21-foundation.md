# Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Next.js + Sanity + Tailwind project scaffold and ship FR-ALMI-001 (Home Page) and FR-ALMI-002 (Persistent Header and Navigation) with SEO/JSON-LD foundations, per `docs/superpowers/specs/2026-07-21-foundation-design.md`.

**Architecture:** Next.js 15 App Router site with a `(site)` route group providing the shared Header/Footer layout, an embedded Sanity Studio at `/studio`, and a thin `sanity/lib` data layer whose fetch helper always degrades to a safe fallback instead of throwing. Presentational components (Header, Hero, strips) take data as props and are tested in isolation; only route `page.tsx`/`layout.tsx` files call into the Sanity fetch helpers.

**Tech Stack:** Next.js 15 (App Router, TypeScript), Tailwind CSS 3.x, Sanity 3.x + next-sanity (embedded Studio), Vitest + React Testing Library (unit), Playwright (e2e).

## Global Constraints

- Next.js App Router only — no Pages Router.
- Tailwind CSS pinned to the 3.x line (not v4) — `tailwind.config.ts` + `postcss.config.js`, no other CSS-in-JS library.
- Sanity Studio embedded in the Next.js app at `/studio` — no separate Studio project this phase.
- Local dev only — no deployment/hosting config this phase.
- Out of scope this phase (stub pages only, no real implementation): Malls Directory, Mall Page, Stores Directory, Articles, Events, Plan Your Visit, FAQs, Parking, Getting Here, Search, Careers, Leasing, Space at One Ayala, form routing, MappedIn, GA4, SmartSheet, Elastic Email.
- No Article/Event/Mall Sanity schemas this phase — Home's Articles/Events strips render their documented empty states (FR-ALMI-001 A1/A2) by design, not as a placeholder to fix later.
- Any Sanity fetch failure (missing env var value, unreachable network, empty dataset) must degrade to a safe fallback and never throw during page render.
- Commit messages must NOT include a "Co-Authored-By: Claude" trailer or any AI co-author attribution.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next-env.d.ts`
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `.gitignore`

**Interfaces:**
- Consumes: nothing (first task).
- Produces: a working Next.js dev/build pipeline; `app/layout.tsx` exports default `RootLayout`; `app/page.tsx` is a temporary placeholder replaced in Task 6.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "ayala-malls-website",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "sanity": "^3.60.0",
    "next-sanity": "^9.8.0",
    "@sanity/vision": "^3.60.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "vitest": "^2.1.0",
    "@vitejs/plugin-react": "^4.3.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.5.0",
    "jsdom": "^25.0.0",
    "@playwright/test": "^1.48.0"
  }
}
```

- [ ] **Step 2: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Write `next-env.d.ts`**

```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
```

- [ ] **Step 4: Write `next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 5: Write `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 6: Write `postcss.config.js`**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 7: Write `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 8: Write `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ayala Malls",
  description: "Ayala Malls website",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 9: Write `app/page.tsx` (temporary placeholder, replaced in Task 6)**

```tsx
export default function Home() {
  return <main>Foundation scaffold OK</main>;
}
```

- [ ] **Step 10: Write `.gitignore`**

```
node_modules/
.next/
.env*.local
dist/
coverage/
playwright-report/
test-results/
```

- [ ] **Step 11: Install dependencies**

Run: `npm install`
Expected: installs without error, creates `package-lock.json` and `node_modules/`.

- [ ] **Step 12: Verify the scaffold builds**

Run: `npm run build`
Expected: ends with `✓ Compiled successfully` and a `.next/` directory is produced.

- [ ] **Step 13: Commit**

```bash
git add package.json package-lock.json tsconfig.json next-env.d.ts next.config.ts tailwind.config.ts postcss.config.js app/globals.css app/layout.tsx app/page.tsx .gitignore
git commit -m "chore: scaffold Next.js + Tailwind project"
```

---

### Task 2: Unit Testing Infrastructure

**Files:**
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `tests/unit/scaffold.test.tsx`

**Interfaces:**
- Consumes: Task 1's scaffold (React/TypeScript available).
- Produces: `npm test` runs Vitest; `tests/unit/**` is the unit test location used by all later tasks; `tests/e2e/**` is excluded from Vitest's run.

- [ ] **Step 1: Write `vitest.config.ts`**

```ts
import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    exclude: [...configDefaults.exclude, "tests/e2e/**"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
```

- [ ] **Step 2: Write `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Write a smoke test to prove the test pipeline works**

`tests/unit/scaffold.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function Placeholder() {
  return <p>Foundation scaffold OK</p>;
}

describe("test infra", () => {
  it("renders a component and finds text", () => {
    render(<Placeholder />);
    expect(screen.getByText("Foundation scaffold OK")).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run the test suite**

Run: `npm test`
Expected: `1 passed` (the scaffold test).

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts vitest.setup.ts tests/unit/scaffold.test.tsx
git commit -m "chore: add Vitest + React Testing Library infrastructure"
```

---

### Task 3: E2E Testing Infrastructure

**Files:**
- Create: `playwright.config.ts`

**Interfaces:**
- Consumes: Task 1's scaffold (needs `npm run dev` to boot a server for Playwright's `webServer`).
- Produces: `npm run test:e2e` runs Playwright against `tests/e2e/**`; used by Task 8.

- [ ] **Step 1: Write `playwright.config.ts`**

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
```

- [ ] **Step 2: Install the Playwright browser binary**

Run: `npx playwright install chromium`
Expected: downloads and installs the Chromium browser for Playwright (no test to run yet — `tests/e2e/` is empty until Task 8).

- [ ] **Step 3: Commit**

```bash
git add playwright.config.ts
git commit -m "chore: add Playwright e2e infrastructure"
```

---

### Task 4: Sanity CMS Setup

**Files:**
- Create: `sanity/env.ts`
- Create: `sanity/schemaTypes/siteSettings.ts`
- Create: `sanity/schemaTypes/index.ts`
- Create: `sanity.config.ts`
- Create: `sanity/lib/client.ts`
- Create: `sanity/lib/fetch.ts`
- Create: `sanity/lib/queries.ts`
- Create: `app/studio/[[...tool]]/page.tsx`
- Create: `.env.local` (not committed — see `.gitignore`)
- Create: `.env.local.example`

**Interfaces:**
- Consumes: Task 1's scaffold, Task 1's `sanity`/`next-sanity`/`@sanity/vision` dependencies.
- Produces: `getSiteSettings(): Promise<SiteSettings>` and types `SiteSettings`, `NavLink` from `sanity/lib/queries.ts`; `safeFetch<T>(query, params, fallback): Promise<T>` from `sanity/lib/fetch.ts`. Consumed by Task 5's `(site)` layout.

**Note on Sanity credentials:** this phase uses placeholder env values so the build and tests pass without a live Sanity account — `safeFetch` catches any resulting network/auth error and returns the fallback data, so nothing breaks. Connecting a real (free) Sanity project via `npx sanity@latest init` so `/studio` is actually usable is an optional manual follow-up you can do anytime later; it is not required for any automated step in this task.

- [ ] **Step 1: Write `sanity/env.ts`**

```ts
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET"
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID"
);

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage);
  }
  return v;
}
```

- [ ] **Step 2: Write `sanity/schemaTypes/siteSettings.ts`**

```ts
import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    defineField({
      name: "orgName",
      title: "Organization Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logoText",
      title: "Logo Text",
      type: "string",
      description:
        "Text rendered as the logo in the header until a real logo asset is added.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "navLinks",
      title: "Navigation Links",
      type: "array",
      of: [
        defineField({
          name: "navLink",
          title: "Nav Link",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "href",
              title: "Href",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "href" },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: "socialLinks",
      title: "Social Links",
      type: "array",
      of: [{ type: "url" }],
      description: "Used for the Organization JSON-LD sameAs field.",
    }),
  ],
  preview: {
    select: { title: "orgName" },
  },
});
```

- [ ] **Step 3: Write `sanity/schemaTypes/index.ts`**

```ts
import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings],
};
```

- [ ] **Step 4: Write `sanity.config.ts` (repo root)**

```ts
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schema } from "./sanity/schemaTypes";

export default defineConfig({
  name: "default",
  title: "Ayala Malls Website (Practice Build)",
  projectId,
  dataset,
  schema,
  plugins: [structureTool(), visionTool({ defaultApiVersion: apiVersion })],
});
```

- [ ] **Step 5: Write `sanity/lib/client.ts`**

```ts
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});
```

- [ ] **Step 6: Write `sanity/lib/fetch.ts`**

```ts
import { client } from "./client";

/**
 * Wraps a Sanity GROQ fetch so CMS/network failures degrade to a safe
 * fallback instead of throwing and breaking page render (NFR-ALMI-001/006).
 */
export async function safeFetch<T>(
  query: string,
  params: Record<string, unknown>,
  fallback: T
): Promise<T> {
  try {
    const result = await client.fetch<T>(query, params);
    return result ?? fallback;
  } catch (error) {
    console.error("Sanity fetch failed:", error);
    return fallback;
  }
}
```

- [ ] **Step 7: Write `sanity/lib/queries.ts`**

```ts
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
```

- [ ] **Step 8: Write the embedded Studio route `app/studio/[[...tool]]/page.tsx`**

```tsx
import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
```

- [ ] **Step 9: Write `.env.local` (placeholder values, not committed)**

```
NEXT_PUBLIC_SANITY_PROJECT_ID=placeholder-project
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 10: Write `.env.local.example` (committed)**

```
NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 11: Verify the project still builds with the Sanity wiring in place**

Run: `npm run build`
Expected: ends with `✓ Compiled successfully` (Task 1's placeholder `app/page.tsx` doesn't call any Sanity code yet, so this step mainly proves the new files type-check and the Studio route compiles).

- [ ] **Step 12: Commit**

```bash
git add sanity/ sanity.config.ts app/studio .env.local.example
git commit -m "feat: add Sanity CMS with embedded Studio and siteSettings schema"
```

---

### Task 5: Site Layout — Header, Footer, JSON-LD

**Files:**
- Create: `components/site/Header.tsx`
- Create: `components/site/Footer.tsx`
- Create: `app/(site)/layout.tsx`
- Test: `tests/unit/Header.test.tsx`

**Interfaces:**
- Consumes: `getSiteSettings`, `SiteSettings`, `NavLink` from `sanity/lib/queries.ts` (Task 4).
- Produces: `Header` (props `{ logoText: string; navLinks: NavLink[] }`) and `Footer` (props `{ orgName: string }`) from `components/site/`, rendered by every page under `app/(site)/`. Later tasks' pages live under `app/(site)/` and automatically get this layout — no direct import needed.

- [ ] **Step 1: Write the failing test for `Header`**

`tests/unit/Header.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "@/components/site/Header";
import type { NavLink } from "@/sanity/lib/queries";

const navLinks: NavLink[] = [
  { label: "Malls", href: "/malls" },
  { label: "Stores", href: "/stores" },
];

let mockPathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

describe("Header", () => {
  beforeEach(() => {
    mockPathname = "/";
  });

  it("renders the logo text and nav links", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByText("Ayala Malls")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Malls" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Stores" })).toBeInTheDocument();
  });

  it("is transparent on the home page before scrolling", () => {
    mockPathname = "/";
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByTestId("site-header")).toHaveAttribute(
      "data-variant",
      "transparent"
    );
  });

  it("is solid on non-home pages", () => {
    mockPathname = "/malls";
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByTestId("site-header")).toHaveAttribute(
      "data-variant",
      "solid"
    );
  });

  it("toggles the mobile nav drawer on menu button click", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(
      screen.queryByRole("navigation", { name: "Mobile" })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(
      screen.getByRole("navigation", { name: "Mobile" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(
      screen.queryByRole("navigation", { name: "Mobile" })
    ).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/unit/Header.test.tsx`
Expected: FAIL — `Cannot find module '@/components/site/Header'`.

- [ ] **Step 3: Implement `components/site/Header.tsx`**

```tsx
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

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run tests/unit/Header.test.tsx`
Expected: `4 passed`.

- [ ] **Step 5: Implement `components/site/Footer.tsx`**

```tsx
export type FooterProps = {
  orgName: string;
};

export function Footer({ orgName }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
      © {new Date().getFullYear()} {orgName}. All rights reserved.
    </footer>
  );
}
```

- [ ] **Step 6: Implement `app/(site)/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSiteSettings } from "@/sanity/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: settings.orgName,
      template: `%s · ${settings.orgName}`,
    },
    description: `${settings.orgName} — find your mall, plan your visit.`,
    openGraph: {
      title: settings.orgName,
      type: "website",
    },
  };
}

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.orgName,
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    sameAs: settings.socialLinks ?? [],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <Header logoText={settings.logoText} navLinks={settings.navLinks} />
      <main>{children}</main>
      <Footer orgName={settings.orgName} />
    </>
  );
}
```

- [ ] **Step 7: Move the placeholder Home page under the `(site)` route group**

The route group didn't exist until this step. Move Task 1's placeholder so the app still has exactly one page at `/`:

Run: `mkdir -p "app/(site)" && git mv app/page.tsx "app/(site)/page.tsx"`
Expected: `app/page.tsx` no longer exists; `app/(site)/page.tsx` contains the Task 1 placeholder content.

- [ ] **Step 8: Verify the full build still succeeds**

Run: `npm run build`
Expected: ends with `✓ Compiled successfully`.

- [ ] **Step 9: Run the full unit test suite**

Run: `npm test`
Expected: all tests pass (scaffold test + 4 Header tests).

- [ ] **Step 10: Commit**

```bash
git add components/site tests/unit/Header.test.tsx "app/(site)"
git commit -m "feat: add persistent Header/Footer layout with Organization JSON-LD"
```

---

### Task 6: Home Page

**Files:**
- Create: `components/home/Hero.tsx`
- Create: `components/home/QuickAccessTiles.tsx`
- Create: `components/home/ArticlesStrip.tsx`
- Create: `components/home/EventsStrip.tsx`
- Modify: `app/(site)/page.tsx` (replaces the Task 1/5 placeholder)
- Test: `tests/unit/Home.test.tsx`

**Interfaces:**
- Consumes: nothing from other tasks (Home hardcodes empty `articles`/`events` arrays this phase — see Global Constraints).
- Produces: `ArticlePreview` type and `ArticlesStrip` component; `EventPreview` type and `EventsStrip` component — both reused as-is by sub-project 3 (Articles) and sub-project 4 (Events) once those content types exist; the caller just passes real data instead of `[]`.

- [ ] **Step 1: Write the failing test for the Home page**

`tests/unit/Home.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/(site)/page";

describe("HomePage", () => {
  it("renders the hero headline", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: "Find Your Mall, Plan Your Visit" })
    ).toBeInTheDocument();
  });

  it("renders all four quick-access tiles", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: /Malls/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Stores/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Events/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Plan Your Visit/ })
    ).toBeInTheDocument();
  });

  it("renders the articles empty state when no articles are published", () => {
    render(<HomePage />);
    expect(screen.getByTestId("articles-empty-state")).toBeInTheDocument();
  });

  it("renders the events empty state when no events are published", () => {
    render(<HomePage />);
    expect(screen.getByTestId("events-empty-state")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run tests/unit/Home.test.tsx`
Expected: FAIL — the current placeholder `HomePage` renders "Foundation scaffold OK", not the hero heading.

- [ ] **Step 3: Implement `components/home/Hero.tsx`**

```tsx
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

      <div className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2">
        {SUGGESTION_CHIPS.map((chip) => (
          <a
            key={chip}
            href={`/search?q=${encodeURIComponent(chip)}`}
            className="rounded-full border border-white/40 px-3 py-1 text-sm"
          >
            {chip}
          </a>
        ))}
      </div>
    </section>
  );
}

const SUGGESTION_CHIPS = [
  "What time do the malls open?",
  "Where can I park at Glorietta?",
  "What events are happening this weekend?",
];
```

- [ ] **Step 4: Implement `components/home/QuickAccessTiles.tsx`**

```tsx
import Link from "next/link";

type Tile = { label: string; href: string; description: string };

const TILES: Tile[] = [
  { label: "Malls", href: "/malls", description: "Find a mall near you" },
  {
    label: "Stores",
    href: "/stores",
    description: "Search stores and dining",
  },
  { label: "Events", href: "/events", description: "See what's happening" },
  {
    label: "Plan Your Visit",
    href: "/plan-your-visit",
    description: "Parking, FAQs, and directions",
  },
];

export function QuickAccessTiles() {
  return (
    <section
      aria-label="Quick access"
      className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-12 md:grid-cols-4"
    >
      {TILES.map((tile) => (
        <Link
          key={tile.href}
          href={tile.href}
          className="rounded-lg border border-slate-200 p-4 hover:border-slate-400"
        >
          <h2 className="font-semibold">{tile.label}</h2>
          <p className="text-sm text-slate-600">{tile.description}</p>
        </Link>
      ))}
    </section>
  );
}
```

- [ ] **Step 5: Implement `components/home/ArticlesStrip.tsx`**

```tsx
import Link from "next/link";

export type ArticlePreview = {
  slug: string;
  title: string;
  excerpt: string;
};

export type ArticlesStripProps = {
  articles: ArticlePreview[];
};

export function ArticlesStrip({ articles }: ArticlesStripProps) {
  return (
    <section
      aria-label="Featured articles"
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Guides</h2>
        <Link href="/articles" className="text-sm underline">
          All articles →
        </Link>
      </div>

      {articles.length === 0 ? (
        <p data-testid="articles-empty-state" className="text-slate-600">
          Guides are on the way — check back soon.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <li
              key={article.slug}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{article.title}</h3>
              <p className="text-sm text-slate-600">{article.excerpt}</p>
              <Link
                href={`/articles/${article.slug}`}
                className="mt-2 inline-block text-sm underline"
              >
                Read the guide →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 6: Implement `components/home/EventsStrip.tsx`**

```tsx
import Link from "next/link";

export type EventPreview = {
  slug: string;
  name: string;
  mallName: string;
  startDate: string;
};

export type EventsStripProps = {
  events: EventPreview[];
};

export function EventsStrip({ events }: EventsStripProps) {
  return (
    <section
      aria-label="Upcoming events"
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Happening soon</h2>
        <Link href="/events" className="text-sm underline">
          All events →
        </Link>
      </div>

      {events.length === 0 ? (
        <p data-testid="events-empty-state" className="text-slate-600">
          No upcoming events yet — check back soon.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {events.map((event) => (
            <li
              key={event.slug}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{event.name}</h3>
              <p className="text-sm text-slate-600">
                {event.mallName} · {event.startDate}
              </p>
              <Link
                href={`/events/${event.slug}`}
                className="mt-2 inline-block text-sm underline"
              >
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

- [ ] **Step 7: Replace `app/(site)/page.tsx` with the assembled Home page**

```tsx
import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";

// Article and Event content types don't exist yet (sub-projects 3 and 4).
// Home renders the documented empty states (FR-ALMI-001 A1/A2) until then.
const FEATURED_ARTICLES: ArticlePreview[] = [];
const UPCOMING_EVENTS: EventPreview[] = [];

export default function HomePage() {
  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={FEATURED_ARTICLES} />
      <EventsStrip events={UPCOMING_EVENTS} />
    </>
  );
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npx vitest run tests/unit/Home.test.tsx`
Expected: `4 passed`.

- [ ] **Step 9: Run the full unit test suite and the build**

Run: `npm test && npm run build`
Expected: all unit tests pass; build ends with `✓ Compiled successfully`.

- [ ] **Step 10: Commit**

```bash
git add components/home tests/unit/Home.test.tsx "app/(site)/page.tsx"
git commit -m "feat: build Home page with hero, quick-access tiles, and content strips"
```

---

### Task 7: Stub Routes and 404 Page

**Files:**
- Create: `components/shared/ComingSoon.tsx`
- Create: `app/(site)/malls/page.tsx`
- Create: `app/(site)/stores/page.tsx`
- Create: `app/(site)/events/page.tsx`
- Create: `app/(site)/plan-your-visit/page.tsx`
- Create: `app/(site)/articles/page.tsx`
- Create: `app/(site)/search/page.tsx`
- Create: `app/not-found.tsx`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: working routes for every Header/QuickAccessTiles nav destination so no link 404s; `ComingSoon` component reused by later sub-projects' initial stub state if needed.

- [ ] **Step 1: Implement `components/shared/ComingSoon.tsx`**

```tsx
export type ComingSoonProps = {
  title: string;
};

export function ComingSoon({ title }: ComingSoonProps) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">
        This section is coming in a later build phase.
      </p>
    </section>
  );
}
```

- [ ] **Step 2: Implement `app/(site)/malls/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function MallsPage() {
  return <ComingSoon title="Malls Directory" />;
}
```

- [ ] **Step 3: Implement `app/(site)/stores/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function StoresPage() {
  return <ComingSoon title="Stores Directory" />;
}
```

- [ ] **Step 4: Implement `app/(site)/events/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function EventsPage() {
  return <ComingSoon title="Events" />;
}
```

- [ ] **Step 5: Implement `app/(site)/plan-your-visit/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function PlanYourVisitPage() {
  return <ComingSoon title="Plan Your Visit" />;
}
```

- [ ] **Step 6: Implement `app/(site)/articles/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function ArticlesPage() {
  return <ComingSoon title="Articles" />;
}
```

- [ ] **Step 7: Implement `app/(site)/search/page.tsx`**

```tsx
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function SearchPage() {
  return <ComingSoon title="Search" />;
}
```

- [ ] **Step 8: Implement `app/not-found.tsx`**

```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-slate-600">
        We couldn&apos;t find the page you were looking for.
      </p>
      <Link href="/" className="mt-4 inline-block underline">
        Back to Home →
      </Link>
    </section>
  );
}
```

- [ ] **Step 9: Verify the build succeeds with all routes present**

Run: `npm run build`
Expected: ends with `✓ Compiled successfully`, and the route list in the build output includes `/`, `/malls`, `/stores`, `/events`, `/plan-your-visit`, `/articles`, `/search`, `/studio/[[...tool]]`.

- [ ] **Step 10: Commit**

```bash
git add components/shared "app/(site)/malls" "app/(site)/stores" "app/(site)/events" "app/(site)/plan-your-visit" "app/(site)/articles" "app/(site)/search" app/not-found.tsx
git commit -m "feat: add stub pages for remaining nav destinations and a 404 page"
```

---

### Task 8: End-to-End Smoke Test and Final Verification

**Files:**
- Create: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `Header`'s `data-testid="site-header"` (Task 5), Home's hero heading text (Task 6), stub pages' headings (Task 7), the default nav config in `DEFAULT_SITE_SETTINGS` (Task 4).
- Produces: a passing e2e smoke test proving the whole Foundation phase works together in a real browser; this is the final task of this plan.

- [ ] **Step 1: Write the e2e smoke test**

`tests/e2e/home.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("home page loads with header and nav", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("site-header")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Find Your Mall, Plan Your Visit" })
  ).toBeVisible();

  await page.getByRole("link", { name: "Stores" }).first().click();
  await expect(page).toHaveURL(/\/stores$/);
  await expect(
    page.getByRole("heading", { name: "Stores Directory" })
  ).toBeVisible();
});
```

- [ ] **Step 2: Run the e2e test**

Run: `npm run test:e2e`
Expected: `1 passed` — Playwright boots the dev server (per `playwright.config.ts`'s `webServer`), loads `/`, finds the header and hero heading, clicks the "Stores" nav link, and confirms it lands on `/stores` with the "Stores Directory" heading.

- [ ] **Step 3: Run the complete verification suite**

Run: `npm test && npm run build && npm run test:e2e`
Expected: all three succeed — unit tests pass, production build compiles, e2e smoke test passes. This confirms the Foundation phase (FR-ALMI-001, FR-ALMI-002, SEO/JSON-LD foundation) is complete and working end-to-end.

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/home.spec.ts
git commit -m "test: add e2e smoke test for Home page and header navigation"
```

---

## Definition of Done

- `npm test` passes (Vitest unit suite).
- `npm run build` compiles successfully.
- `npm run test:e2e` passes (Playwright smoke test).
- Visiting `/` shows the Home page with a working header (transparent-over-hero, solid elsewhere/on-scroll), four quick-access tiles, and Articles/Events strips in their empty states.
- All six other nav destinations (`/malls`, `/stores`, `/events`, `/plan-your-visit`, `/articles`, `/search`) render a "coming soon" stub instead of 404ing.
- `/studio` loads the embedded Sanity Studio with the `siteSettings` schema registered.
- An unknown URL renders the custom 404 page with a link back to Home.
