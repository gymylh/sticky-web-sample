import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

import { MallSwitcher } from "@/components/mall-page/MallSwitcher";

const MALLS: Pick<Mall, "slug" | "name">[] = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
  { slug: "sm-north", name: "SM North EDSA" },
];

describe("MallSwitcher", () => {
  beforeEach(() => {
    pushMock.mockReset();
  });

  it("renders all provided malls as options", () => {
    render(<MallSwitcher malls={MALLS} currentSlug="glorietta" />);
    const select = screen.getByLabelText("Switch mall");
    expect(
      screen.getByRole("option", { name: "Glorietta" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "TriNoma" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "SM North EDSA" })
    ).toBeInTheDocument();
    expect(select).toHaveValue("glorietta");
  });

  it("navigates to the selected mall on change", () => {
    render(<MallSwitcher malls={MALLS} currentSlug="glorietta" />);
    fireEvent.change(screen.getByLabelText("Switch mall"), {
      target: { value: "trinoma" },
    });
    expect(pushMock).toHaveBeenCalledWith("/malls/trinoma");
  });

  it("navigates using a custom basePath when provided", () => {
    render(<MallSwitcher malls={MALLS} currentSlug="glorietta" basePath="/faqs" />);
    fireEvent.change(screen.getByLabelText("Switch mall"), {
      target: { value: "trinoma" },
    });
    expect(pushMock).toHaveBeenCalledWith("/faqs/trinoma");
  });
});
