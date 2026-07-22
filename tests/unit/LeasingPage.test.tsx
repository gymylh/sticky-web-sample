import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: vi.fn(),
}));

import LeasingPage from "@/app/(site)/leasing/page";

describe("LeasingPage", () => {
  it("renders the value-prop tiles and the inquiry form fields", () => {
    render(<LeasingPage />);

    expect(screen.getByRole("heading", { name: "Leasing", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Prime locations")).toBeInTheDocument();
    expect(screen.getByText("Flexible formats")).toBeInTheDocument();
    expect(screen.getByText("A partner team")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Email *")).toBeInTheDocument();
    expect(screen.getByLabelText("Brand or company *")).toBeInTheDocument();
    expect(screen.getByLabelText("What you are looking for")).toBeInTheDocument();
  });
});
