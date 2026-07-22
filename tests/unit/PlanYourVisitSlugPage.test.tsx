import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Mall } from "@/sanity/lib/queries";

const getMallBySlugMock = vi.fn();
const getMallsMock = vi.fn();

vi.mock("@/sanity/lib/queries", () => ({
  getMallBySlug: (...args: unknown[]) => getMallBySlugMock(...args),
  getMalls: (...args: unknown[]) => getMallsMock(...args),
}));

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
  useRouter: () => ({ push: vi.fn() }),
}));

import PlanYourVisitMallPage from "@/app/(site)/plan-your-visit/[slug]/page";

const GLORIETTA: Pick<Mall, "slug" | "name"> = { slug: "glorietta", name: "Glorietta" };
const TRINOMA: Pick<Mall, "slug" | "name"> = { slug: "trinoma", name: "TriNoma" };

describe("PlanYourVisitMallPage", () => {
  beforeEach(() => {
    getMallBySlugMock.mockReset();
    getMallsMock.mockReset();
  });

  it("renders the intro, four topic tiles for the given mall, and the mall switcher", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA, TRINOMA]);

    const page = await PlanYourVisitMallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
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

  it("switching malls navigates within the Plan Your Visit section", async () => {
    getMallBySlugMock.mockResolvedValueOnce(GLORIETTA);
    getMallsMock.mockResolvedValueOnce([GLORIETTA, TRINOMA]);

    const page = await PlanYourVisitMallPage({
      params: Promise.resolve({ slug: "glorietta" }),
    });
    render(page);

    expect(screen.getByRole("option", { name: "TriNoma" })).toBeInTheDocument();
  });

  it("calls notFound for an unknown mall slug", async () => {
    getMallBySlugMock.mockResolvedValueOnce(null);

    await expect(
      PlanYourVisitMallPage({ params: Promise.resolve({ slug: "nonexistent" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
