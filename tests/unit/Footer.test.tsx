import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/site/Footer";

describe("Footer", () => {
  it("renders links to Careers, Leasing, and Space at One Ayala", () => {
    render(<Footer orgName="Ayala Malls" />);

    expect(screen.getByRole("link", { name: "Careers" })).toHaveAttribute("href", "/careers");
    expect(screen.getByRole("link", { name: "Leasing" })).toHaveAttribute("href", "/leasing");
    expect(screen.getByRole("link", { name: "Space at One Ayala" })).toHaveAttribute(
      "href",
      "/space-at-one-ayala"
    );
  });

  it("still renders the copyright line", () => {
    render(<Footer orgName="Ayala Malls" />);
    expect(screen.getByText(/Ayala Malls\. All rights reserved\./)).toBeInTheDocument();
  });
});
