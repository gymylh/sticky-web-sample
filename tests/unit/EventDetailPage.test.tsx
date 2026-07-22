import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Event } from "@/sanity/lib/queries";

// `vi.importActual` below pulls in the real `sanity/lib/queries` module so
// `getUpcomingEventsExcluding` runs its true implementation. That module's import
// chain reaches `sanity/env.ts`, which asserts these env vars exist. Stub
// them via `vi.hoisted` so the assertion doesn't throw before our mocks for
// `getEventBySlug`/`getEvents` take effect.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ??= "test-project";
  process.env.NEXT_PUBLIC_SANITY_DATASET ??= "test-dataset";
});

const getEventBySlugMock = vi.fn();
const getEventsMock = vi.fn();

vi.mock("@/sanity/lib/queries", async () => {
  const actual = await vi.importActual<typeof import("@/sanity/lib/queries")>(
    "@/sanity/lib/queries"
  );
  return {
    ...actual,
    getEventBySlug: (...args: unknown[]) => getEventBySlugMock(...args),
    getEvents: (...args: unknown[]) => getEventsMock(...args),
  };
});

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

import EventDetailPage from "@/app/(site)/events/[slug]/page";

const BAZAAR: Event = {
  _id: "1",
  name: "Glorietta Summer Bazaar",
  slug: "glorietta-summer-bazaar",
  mallName: "Glorietta",
  mallSlug: "glorietta",
  startDatetime: "2026-08-10T10:00:00Z",
  endDatetime: "2026-08-10T20:00:00Z",
  description: [{ _type: "block", children: [{ text: "A weekend bazaar with local vendors." }] }],
  registrationEnabled: true,
};

const OTHER_EVENT: Event = {
  _id: "2",
  name: "TriNoma Food Fest",
  slug: "trinoma-food-fest",
  mallName: "TriNoma",
  mallSlug: "trinoma",
  startDatetime: "2026-09-05T11:00:00Z",
  endDatetime: null,
  description: [],
  registrationEnabled: false,
};

describe("EventDetailPage", () => {
  beforeEach(() => {
    getEventBySlugMock.mockReset();
    getEventsMock.mockReset();
  });

  it("renders event details, the registration note, and More Events", async () => {
    getEventBySlugMock.mockResolvedValueOnce(BAZAAR);
    getEventsMock.mockResolvedValueOnce([BAZAAR, OTHER_EVENT]);

    const page = await EventDetailPage({
      params: Promise.resolve({ slug: "glorietta-summer-bazaar" }),
    });
    render(page);

    expect(screen.getByRole("heading", { name: "Glorietta Summer Bazaar" })).toBeInTheDocument();
    expect(screen.getByText("A weekend bazaar with local vendors.")).toBeInTheDocument();
    expect(screen.getByText(/Registration opens soon/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "More Events" })).toBeInTheDocument();
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
  });

  it("omits the registration section when registrationEnabled is false", async () => {
    getEventBySlugMock.mockResolvedValueOnce(OTHER_EVENT);
    getEventsMock.mockResolvedValueOnce([OTHER_EVENT]);

    const page = await EventDetailPage({
      params: Promise.resolve({ slug: "trinoma-food-fest" }),
    });
    render(page);

    expect(screen.queryByText(/Registration opens soon/)).not.toBeInTheDocument();
  });

  it("calls notFound for a past, unpublished, or unknown slug", async () => {
    getEventBySlugMock.mockResolvedValueOnce(null);

    await expect(
      EventDetailPage({ params: Promise.resolve({ slug: "does-not-exist" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
