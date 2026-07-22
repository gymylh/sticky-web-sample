import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallsMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

const redirectMock = vi.fn((path: string) => {
  throw new Error("NEXT_REDIRECT");
});
vi.mock("next/navigation", () => ({
  redirect: (path: string) => redirectMock(path),
}));

import PlanYourVisitPage from "@/app/(site)/plan-your-visit/page";

const MALLS: Pick<Mall, "slug" | "name">[] = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

describe("PlanYourVisitPage", () => {
  beforeEach(() => {
    getMallsMock.mockReset();
    redirectMock.mockClear();
  });

  it("redirects to the first mall's Plan Your Visit page", async () => {
    getMallsMock.mockResolvedValueOnce(MALLS);

    await expect(PlanYourVisitPage()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/plan-your-visit/glorietta");
  });

  it("renders an empty state when no malls are published", async () => {
    getMallsMock.mockResolvedValueOnce([]);

    const page = await PlanYourVisitPage();
    render(page);

    expect(screen.getByTestId("plan-your-visit-empty-state")).toBeInTheDocument();
  });
});
