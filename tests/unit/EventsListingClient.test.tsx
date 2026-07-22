import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Event } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { EventsListingClient } from "@/components/events/EventsListingClient";

const MALLS = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

const EVENTS: Event[] = [
  {
    _id: "1",
    name: "Glorietta Summer Bazaar",
    slug: "glorietta-summer-bazaar",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    startDatetime: "2026-08-10T10:00:00Z",
    endDatetime: null,
    description: [],
    registrationEnabled: false,
  },
  {
    _id: "2",
    name: "TriNoma Food Fest",
    slug: "trinoma-food-fest",
    mallName: "TriNoma",
    mallSlug: "trinoma",
    startDatetime: "2026-09-05T11:00:00Z",
    endDatetime: null,
    description: [],
    registrationEnabled: true,
  },
];

describe("EventsListingClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every event by default", () => {
    render(<EventsListingClient events={EVENTS} malls={MALLS} />);
    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
  });

  it("filters by mall and syncs the URL", () => {
    render(<EventsListingClient events={EVENTS} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by mall"), {
      target: { value: "trinoma" },
    });
    expect(screen.getByText("TriNoma Food Fest")).toBeInTheDocument();
    expect(screen.queryByText("Glorietta Summer Bazaar")).not.toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/events?mall=trinoma", { scroll: false });
  });

  it("shows the no-upcoming-events empty state when there are no events at all", () => {
    render(<EventsListingClient events={[]} malls={MALLS} />);
    expect(screen.getByTestId("events-listing-empty-state")).toHaveTextContent(
      "No upcoming events. Check back later."
    );
  });

  it("shows the no-results state and clears the filter", () => {
    mockSearch = "mall=trinoma";
    const glorietaOnly = [EVENTS[0]];
    render(<EventsListingClient events={glorietaOnly} malls={MALLS} />);
    expect(screen.getByTestId("events-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(screen.getByText("Glorietta Summer Bazaar")).toBeInTheDocument();
  });
});
