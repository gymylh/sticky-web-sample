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
