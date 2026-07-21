// tests/unit/StoresDirectoryClient.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { Store } from "@/sanity/lib/queries";

const pushMock = vi.fn();
let mockSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

import { StoresDirectoryClient } from "@/components/stores/StoresDirectoryClient";

const MALLS = [
  { slug: "glorietta", name: "Glorietta" },
  { slug: "trinoma", name: "TriNoma" },
];

const STORES: Store[] = [
  {
    _id: "1",
    name: "Rustan's",
    category: "Retail",
    mallName: "Glorietta",
    mallSlug: "glorietta",
    floorLocation: "Level 1",
  },
  {
    _id: "2",
    name: "Starbucks",
    category: "Dining",
    mallName: "TriNoma",
    mallSlug: "trinoma",
    floorLocation: null,
  },
];

describe("StoresDirectoryClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    mockSearch = "";
  });

  it("renders every store by default with the listing count", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    expect(screen.getByText("2 listings")).toBeInTheDocument();
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
  });

  it("filters by search text and syncs the URL", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search stores"), {
      target: { value: "rustan" },
    });
    expect(screen.getByText("1 listings")).toBeInTheDocument();
    expect(screen.queryByText("Starbucks")).not.toBeInTheDocument();
    expect(pushMock).toHaveBeenCalledWith("/stores?q=rustan", {
      scroll: false,
    });
  });

  it("filters by mall", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by mall"), {
      target: { value: "trinoma" },
    });
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
  });

  it("filters by category", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Filter by category"), {
      target: { value: "Dining" },
    });
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
  });

  it("shows the no-results empty state and clears filters", () => {
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    fireEvent.change(screen.getByLabelText("Search stores"), {
      target: { value: "nonexistent" },
    });
    expect(screen.getByTestId("stores-no-results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Rustan's")).toBeInTheDocument();
  });

  it("shows the no-stores-published empty state when the list is empty", () => {
    render(<StoresDirectoryClient stores={[]} malls={MALLS} />);
    expect(screen.getByTestId("stores-empty-state")).toBeInTheDocument();
  });

  it("reads initial filters from the URL", () => {
    mockSearch = "mall=trinoma";
    render(<StoresDirectoryClient stores={STORES} malls={MALLS} />);
    expect(screen.getByText("Starbucks")).toBeInTheDocument();
    expect(screen.queryByText("Rustan's")).not.toBeInTheDocument();
    // Regression guard: when the computed filter state already matches the
    // current URL, the sync effect must not issue a redundant router.push.
    expect(pushMock).not.toHaveBeenCalled();
  });
});
