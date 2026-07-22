import { describe, it, expect, vi, beforeEach } from "vitest";

const fetchMock = vi.fn();
vi.mock("@/sanity/lib/client", () => ({
  client: { fetch: (...args: unknown[]) => fetchMock(...args) },
}));

import {
  getMalls,
  getMallBySlug,
  getStores,
  getArticles,
  getArticleBySlug,
  getRelatedArticles,
  type Article,
} from "@/sanity/lib/queries";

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
