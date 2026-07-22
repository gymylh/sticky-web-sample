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
