import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import PlanYourVisitPage from "@/app/(site)/plan-your-visit/page";

const MALLS: Pick<Mall, "slug" | "name">[] = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

describe("PlanYourVisitPage", () => {
  beforeEach(() => {
    getMallsMock.mockReset();
  });

  it("renders the intro, four topic tiles, and the mall switcher defaulted to the first mall", async () => {
    getMallsMock.mockResolvedValueOnce(MALLS);

    const page = await PlanYourVisitPage();
    render(page);

    expect(screen.getByText(/Everything You Need Before You Go/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /FAQs/ })).toHaveAttribute(
      "href",
      "/faqs/glorietta"
    );
    expect(screen.getByRole("link", { name: /Parking/ })).toHaveAttribute(
      "href",
      "/parking/glorietta"
    );
    expect(screen.getByRole("link", { name: /Getting Here/ })).toHaveAttribute(
      "href",
      "/getting-here/glorietta"
    );
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
    expect(screen.getByLabelText("Switch mall")).toBeInTheDocument();
  });

  it("renders an empty state when no malls are published", async () => {
    getMallsMock.mockResolvedValueOnce([]);

    const page = await PlanYourVisitPage();
    render(page);

    expect(screen.getByTestId("plan-your-visit-empty-state")).toBeInTheDocument();
  });
});
