import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ParkingSections } from "@/components/parking/ParkingSections";
import type { Mall } from "@/sanity/lib/queries";

function makeMall(overrides: Partial<Mall>): Mall {
  return {
    _id: "1",
    name: "Glorietta",
    slug: "glorietta",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: [{ _type: "block", children: [{ text: "PHP 40 for the first 3 hours." }] }],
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
    ...overrides,
  };
}

describe("ParkingSections", () => {
  it("renders the short-answer summary and the always-on real-time note", () => {
    render(<ParkingSections mall={makeMall({})} />);
    expect(screen.getByText("PHP 40 for the first 3 hours.")).toBeInTheDocument();
    expect(
      screen.getByText(/Real-time parking availability and cashless payment are coming in a later phase/)
    ).toBeInTheDocument();
  });

  it("renders entrances, exits, zones, and notes when present", () => {
    render(
      <ParkingSections
        mall={makeMall({
          parkingEntrances: [{ name: "Palm Drive Entrance", direction: "From Ayala Avenue" }],
          parkingExits: [{ name: "Palm Drive Exit", direction: null }],
          parkingZones: [{ name: "Basement 1", description: "Closest to the main wing." }],
          parkingNotes: ["Expect longer queues on weekends."],
        })}
      />
    );
    expect(screen.getByText("Palm Drive Entrance")).toBeInTheDocument();
    expect(screen.getByText("Palm Drive Exit")).toBeInTheDocument();
    expect(screen.getByText("Basement 1")).toBeInTheDocument();
    expect(screen.getByText("Expect longer queues on weekends.")).toBeInTheDocument();
  });

  it("omits optional sections when absent instead of breaking", () => {
    render(<ParkingSections mall={makeMall({})} />);
    expect(screen.queryByRole("heading", { name: "Entrances" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Exits" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Parking Zones" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Good to Know" })).not.toBeInTheDocument();
  });
});
