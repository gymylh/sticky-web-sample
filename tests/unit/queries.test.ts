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
  getSearchResults,
  getEvents,
  getEventBySlug,
  getUpcomingEventsExcluding,
  getFaqsByMall,
  getFormRouting,
  type Article,
  type Event,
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

describe("getSearchResults", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("returns empty groups for a blank query without fetching", async () => {
    const results = await getSearchResults("   ");
    expect(results).toEqual({ malls: [], stores: [], articles: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ranks a prefix match above a substring match within a group", async () => {
    const substringMatch = { _id: "1", name: "Ayala Malls Glorietta Wing", location: "Makati City" };
    const prefixMatch = { _id: "2", name: "Glorietta", location: "Makati City" };
    fetchMock.mockResolvedValueOnce([substringMatch, prefixMatch]); // malls
    fetchMock.mockResolvedValueOnce([]); // stores
    fetchMock.mockResolvedValueOnce([]); // articles

    const results = await getSearchResults("Glorietta");
    expect(results.malls.map((m) => m._id)).toEqual(["2", "1"]);
  });

  it("caps each group at 5 results", async () => {
    const manyMalls = Array.from({ length: 8 }, (_, i) => ({
      _id: `${i}`,
      name: `Mall ${i}`,
      location: "Somewhere",
    }));
    fetchMock.mockResolvedValueOnce(manyMalls);
    fetchMock.mockResolvedValueOnce([]);
    fetchMock.mockResolvedValueOnce([]);

    const results = await getSearchResults("Mall");
    expect(results.malls).toHaveLength(5);
  });

  it("queries articles by shortAnswer content via pt::text, in addition to title/categoryTags", async () => {
    fetchMock.mockResolvedValueOnce([]); // malls
    fetchMock.mockResolvedValueOnce([]); // stores
    fetchMock.mockResolvedValueOnce([]); // articles

    await getSearchResults("rooftop");

    const articlesQuery = fetchMock.mock.calls[2][0] as string;
    expect(articlesQuery).toContain("pt::text(shortAnswer) match $q");
  });

  it("ranks an article matching only via shortAnswer above one matching nowhere", async () => {
    // Neither article's title or categoryTags contain "rooftop" — only
    // noMatch's shortAnswer is silent on it, while shortAnswerMatch's
    // shortAnswer mentions it. Listed with the non-matching article first,
    // so without shortAnswer factored into ranking both would tie and the
    // stable sort would leave this order unchanged.
    const noMatch = {
      _id: "b1",
      title: "How to Plan a Mall Visit with Kids",
      categoryTags: ["General Guide"],
      shortAnswer: [{ _type: "block", children: [{ text: "Bring snacks and plan for stroller access." }] }],
    };
    const shortAnswerMatch = {
      _id: "a1",
      title: "Where Can I Park at Glorietta?",
      categoryTags: ["Parking & Access"],
      shortAnswer: [
        { _type: "block", children: [{ text: "Basement and rooftop parking, PHP 40 for the first 3 hours." }] },
      ],
    };
    fetchMock.mockResolvedValueOnce([]); // malls
    fetchMock.mockResolvedValueOnce([]); // stores
    fetchMock.mockResolvedValueOnce([noMatch, shortAnswerMatch]); // articles

    const results = await getSearchResults("rooftop");
    expect(results.articles.map((a) => a._id)).toEqual(["a1", "b1"]);
  });

  it("groups malls, stores, and articles from the three parallel queries", async () => {
    fetchMock.mockResolvedValueOnce([{ _id: "m1", name: "Glorietta", location: "Makati City" }]);
    fetchMock.mockResolvedValueOnce([{ _id: "s1", name: "Rustan's", category: "Retail" }]);
    fetchMock.mockResolvedValueOnce([{ _id: "a1", title: "Where Can I Park at Glorietta?", categoryTags: [] }]);

    const results = await getSearchResults("Glorietta");
    expect(results.malls).toHaveLength(1);
    expect(results.stores).toHaveLength(1);
    expect(results.articles).toHaveLength(1);
  });
});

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
