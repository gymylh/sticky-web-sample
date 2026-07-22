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

  it("toggles the inline search form on the search button click", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    expect(screen.queryByRole("search")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Ask a question about Ayala Malls")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close search" }));
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });

  it("submits the header search form to /search via GET", () => {
    render(<Header logoText="Ayala Malls" navLinks={navLinks} />);
    fireEvent.click(screen.getByRole("button", { name: "Open search" }));

    const form = screen.getByRole("search");
    expect(form).toHaveAttribute("action", "/search");
    expect(form).toHaveAttribute("method", "GET");
  });
});
