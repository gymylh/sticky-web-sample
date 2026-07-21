import { describe, it, expect, vi, beforeEach } from "vitest";

const fetchMock = vi.fn();
vi.mock("@/sanity/lib/client", () => ({
  client: { fetch: (...args: unknown[]) => fetchMock(...args) },
}));

import { getMalls, getMallBySlug, getStores } from "@/sanity/lib/queries";

describe("Core Directories queries", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("getMalls returns the fetched mall list", async () => {
    const malls = [{ _id: "1", name: "Glorietta" }];
    fetchMock.mockResolvedValueOnce(malls);
    await expect(getMalls()).resolves.toEqual(malls);
  });

  it("getMalls falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getMalls()).resolves.toEqual([]);
  });

  it("getMallBySlug passes the slug as a query param and returns the match", async () => {
    const mall = { _id: "1", name: "Glorietta", slug: "glorietta" };
    fetchMock.mockResolvedValueOnce(mall);
    await expect(getMallBySlug("glorietta")).resolves.toEqual(mall);
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      slug: "glorietta",
    });
  });

  it("getMallBySlug falls back to null when no mall matches", async () => {
    fetchMock.mockResolvedValueOnce(null);
    await expect(getMallBySlug("nope")).resolves.toBeNull();
  });

  it("getStores returns the fetched store list", async () => {
    const stores = [{ _id: "1", name: "Some Store" }];
    fetchMock.mockResolvedValueOnce(stores);
    await expect(getStores()).resolves.toEqual(stores);
  });

  it("getStores falls back to an empty array when the fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(getStores()).resolves.toEqual([]);
  });
});
