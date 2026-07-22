import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Article } from "@/sanity/lib/queries";

// `vi.importActual` below pulls in the real `sanity/lib/queries` module so
// `getRelatedArticles` runs its true implementation. That module's import
// chain reaches `sanity/env.ts`, which asserts these env vars exist. Stub
// them via `vi.hoisted` so the assertion doesn't throw before our mocks for
// `getArticleBySlug`/`getArticles` take effect.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ??= "test-project";
  process.env.NEXT_PUBLIC_SANITY_DATASET ??= "test-dataset";
});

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
