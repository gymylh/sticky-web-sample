import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: vi.fn(),
}));

import SpaceAtOneAyalaPage from "@/app/(site)/space-at-one-ayala/page";

describe("SpaceAtOneAyalaPage", () => {
  it("renders the feature tiles and the inquiry form fields", () => {
    render(<SpaceAtOneAyalaPage />);

    expect(
      screen.getByRole("heading", { name: "Space at One Ayala", level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText("A connected hub")).toBeInTheDocument();
    expect(screen.getByText("Everyday footfall")).toBeInTheDocument();
    expect(screen.getByText("Room to grow")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Company *")).toBeInTheDocument();
    expect(screen.getByLabelText("Space type and timeline")).toBeInTheDocument();
  });
});
