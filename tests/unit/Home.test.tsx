import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/(site)/page";

describe("HomePage", () => {
  it("renders the hero headline", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: "Find Your Mall, Plan Your Visit" })
    ).toBeInTheDocument();
  });

  it("renders all four quick-access tiles", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: /Malls/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Stores/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Events/ })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Plan Your Visit/ })
    ).toBeInTheDocument();
  });

  it("renders the articles empty state when no articles are published", () => {
    render(<HomePage />);
    expect(screen.getByTestId("articles-empty-state")).toBeInTheDocument();
  });

  it("renders the events empty state when no events are published", () => {
    render(<HomePage />);
    expect(screen.getByTestId("events-empty-state")).toBeInTheDocument();
  });
});
