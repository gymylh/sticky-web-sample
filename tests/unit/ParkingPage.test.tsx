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

import ParkingPage from "@/app/(site)/parking/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
  parkingSummary: [{ _type: "block", children: [{ text: "PHP 40 for the first 3 hours." }] }],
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

describe("ParkingPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
  });

  it("renders the mall switcher and parking short answer", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);

    const page = await ParkingPage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
    expect(screen.getByText("PHP 40 for the first 3 hours.")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      ParkingPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
