import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: vi.fn(),
}));

import CareersPage from "@/app/(site)/careers/page";

describe("CareersPage", () => {
  it("renders the value-prop tiles and the inquiry form fields", () => {
    render(<CareersPage />);

    expect(screen.getByRole("heading", { name: "Careers", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("What we look for")).toBeInTheDocument();
    expect(screen.getByText("Where you will work")).toBeInTheDocument();
    expect(screen.getByText("How we hire")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Area of interest")).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });
});
