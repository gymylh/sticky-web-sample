import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "@/components/site/Header";
import type { NavLink } from "@/sanity/lib/queries";

const navLinks: NavLink[] = [
  { label: "Malls", href: "/malls" },
  { label: "Stores", href: "/stores" },
];

let mockPathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

describe("Header", () => {
  beforeEach(() => {
    mockPathname = "/";
  });

  it("renders the logo text and nav links", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByText("Ayala Malls")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Malls" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Stores" })).toBeInTheDocument();
  });

  it("is transparent on the home page before scrolling", () => {
    mockPathname = "/";
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByTestId("site-header")).toHaveAttribute(
      "data-variant",
      "transparent"
    );
  });

  it("is solid on non-home pages", () => {
    mockPathname = "/malls";
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.getByTestId("site-header")).toHaveAttribute(
      "data-variant",
      "solid"
    );
  });

  it("toggles the mobile nav drawer on menu button click", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(
      screen.queryByRole("navigation", { name: "Mobile" })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(
      screen.getByRole("navigation", { name: "Mobile" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(
      screen.queryByRole("navigation", { name: "Mobile" })
    ).not.toBeInTheDocument();
  });
});
