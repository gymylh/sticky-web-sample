import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import GettingHerePage from "@/app/(site)/getting-here/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [],
  geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  heroImageUrl: null,
  parkingEntrances: null,
  parkingExits: null,
  parkingZones: null,
  parkingNotes: null,
  byTrain: [{ _type: "block", children: [{ text: "Ayala Station, 5-minute walk." }] }],
  byBus: null,
  rideHailing: null,
  mainAccessPoints: ["Palm Drive Entrance"],
};

describe("GettingHerePage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
  });

  it("renders the intro, transport sections present, access points, and map placeholder", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await GettingHerePage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(
      screen.getByText(/Glorietta is reachable by train, bus, and ride-hailing/)
    ).toBeInTheDocument();
    expect(screen.getByText("Ayala Station, 5-minute walk.")).toBeInTheDocument();
    expect(screen.getByText("Palm Drive Entrance")).toBeInTheDocument();
    expect(screen.getByText(/Map coming soon/)).toBeInTheDocument();
  });

  it("hides a transport section with no content for the mall", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await GettingHerePage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.queryByRole("heading", { name: "By Bus" })).not.toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      GettingHerePage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
