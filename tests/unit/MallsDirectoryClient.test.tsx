import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { MallsDirectoryClient } from "@/components/malls/MallsDirectoryClient";

const MALLS: Mall[] = [
  {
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
  },
  {
    _id: "2",
    name: "TriNoma",
    slug: "trinoma",
    location: "Quezon City",
    region: "Quezon City",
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
  },
];

describe("MallsDirectoryClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every mall by default", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    expect(screen.getByRole("link", { name: /Glorietta/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /TriNoma/ })).toBeInTheDocument();
  });

  it("filters by search text and syncs the URL", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search malls"), {
      target: { value: "trinoma" },
    });
    expect(screen.queryByText("Glorietta")).not.toBeInTheDocument();
    expect(screen.getByText("TriNoma")).toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/malls?q=trinoma", { scroll: false });
  });

  it("filters by region", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by region"), {
      target: { value: "Quezon City" },
    });
    expect(screen.queryByText("Glorietta")).not.toBeInTheDocument();
    expect(screen.getByText("TriNoma")).toBeInTheDocument();
  });

  it("shows a no-results empty state and clears filters", () => {
    render(<MallsDirectoryClient malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search malls"), {
      target: { value: "nonexistent" },
    });
    expect(screen.getByTestId("malls-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Glorietta")).toBeInTheDocument();
  });

  it("shows the no-malls-published empty state when the list is empty", () => {
    render(<MallsDirectoryClient malls={[]} />);
    expect(screen.getByTestId("malls-empty-state")).toBeInTheDocument();
  });

  it("reads initial filters from the URL", () => {
    mockSearch = "region=Quezon+City";
    render(<MallsDirectoryClient malls={MALLS} />);
    expect(screen.getByText("TriNoma")).toBeInTheDocument();
    expect(screen.queryByText("Glorietta")).not.toBeInTheDocument();
    // Regression guard: when the computed filter state already matches the
    // current URL, the sync effect must not issue a redundant router.push.
    expect(pushMock).not.toHaveBeenCalled();
  });
});
