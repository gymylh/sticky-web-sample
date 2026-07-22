import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall, Faq } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();
const getFaqsByMallMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
  getFaqsByMall: (...args: unknown[]) => getFaqsByMallMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import FaqsPage from "@/app/(site)/faqs/[slug]/page";

const GLORIETTA: Mall = {
  _id: "1",
  name: "Glorietta",
  slug: "glorietta",
  location: "Makati City",
  region: "Makati",
  weekdayHours: "10:00 AM – 9:00 PM",
  weekendHours: "10:00 AM – 10:00 PM",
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
};

const FAQS: Faq[] = [
  {
    _id: "1",
    question: "Is parking available at Glorietta?",
    answer: [{ _type: "block", children: [{ text: "Yes." }] }],
    topicCategory: "Parking",
    mallSlug: "glorietta",
  },
];

describe("FaqsPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
    getFaqsByMallMock.mockReset();
  });

  it("renders the mall switcher and FAQ list", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA]);
    getFaqsByMallMock.mockResolvedValueOnce(FAQS);

    const page = await FaqsPage({ params: Promise.resolve({ slug: "glorietta" }) });
    render(page);

    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
    expect(screen.getByText("Is parking available at Glorietta?")).toBeInTheDocument();
  });

  it("calls notFound for an unknown slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      FaqsPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
