import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { SearchResults } from "@/sanity/lib/queries";

const getSearchResultsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getSearchResults: (...args: unknown[]) => getSearchResultsMock(...args),
}));

import SearchPage from "@/app/(site)/search/page";

describe("SearchPage", () => {
  beforeEach(() => {
    getSearchResultsMock.mockReset();
  });

  it("renders the prompt and suggestion chips when there is no query", async () => {
    const page = await SearchPage({ searchParams: Promise.resolve({}) });
    render(page);

    expect(screen.getByRole("heading", { name: "Search" })).toBeInTheDocument();
    expect(getSearchResultsMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole("link", { name: "Where can I park at Glorietta?" })
    ).toBeInTheDocument();
  });

  it("renders results grouped by content type", async () => {
    const results: SearchResults = {
      malls: [
        {
          _id: "1",
          name: "Glorietta",
          slug: "glorietta",
          location: "Makati City",
          region: "Makati",
          weekdayHours: "",
          weekendHours: "",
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
      ],
      stores: [
        {
          _id: "s1",
          name: "Rustan's",
          category: "Retail",
          mallName: "Glorietta",
          mallSlug: "glorietta",
          floorLocation: null,
        },
      ],
      articles: [
        {
          _id: "a1",
          title: "Where Can I Park at Glorietta?",
          slug: "parking-at-glorietta",
          shortAnswer: [],
          body: [],
          categoryTags: ["Parking & Access"],
          relatedMalls: [],
          publishedAt: "2026-07-15T09:00:00Z",
        },
      ],
    };
    getSearchResultsMock.mockResolvedValueOnce(results);

    const page = await SearchPage({ searchParams: Promise.resolve({ q: "Glorietta" }) });
    render(page);

    expect(screen.getByRole("heading", { name: "Malls" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Stores" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Articles" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Glorietta" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Rustan's" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Where Can I Park at Glorietta?" })
    ).toBeInTheDocument();
  });

  it("renders the exact no-match empty state when every group is empty", async () => {
    getSearchResultsMock.mockResolvedValueOnce({ malls: [], stores: [], articles: [] });

    const page = await SearchPage({ searchParams: Promise.resolve({ q: "zzz-nonexistent" }) });
    render(page);

    expect(screen.getByTestId("search-empty-state")).toBeInTheDocument();
    expect(
      screen.getByText(/We could not find a match for that yet/)
    ).toBeInTheDocument();
  });
});
