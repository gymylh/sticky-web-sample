import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall, Store } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();
const getStoresMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
  getStores: (...args: unknown[]) => getStoresMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import MallPage from "@/app/(site)/malls/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [
    {
      _type: "block",
      children: [{ text: "Basement parking, PHP 40/hr." }],
    },
  ],
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: null,
  byBus: null,
  rideHailing: null,
  mainAccessPoints: null,
};

const STORES: Store[] = [
  {
    _id: "s1",
    name: "Rustan's",
    category: "Retail",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    floorLocation: "Level 1",
  },
];

describe("MallPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
    getStoresMock.mockReset();
  });

  it("renders the mall's essentials, quick facts, and stores preview", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getStoresMock.mockResolvedValueOnce(STORES);

    const page = await MallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(
      screen.getByRole("heading", { name: "Glorietta" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Basement parking, PHP 40/hr.")
    ).toBeInTheDocument();
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
  });

  it("shows the events and stores empty states when there are none", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getStoresMock.mockResolvedValueOnce([]);

    const page = await MallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(screen.getByTestId("mall-events-empty-state")).toBeInTheDocument();
    expect(screen.getByTestId("mall-stores-empty-state")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      MallPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
