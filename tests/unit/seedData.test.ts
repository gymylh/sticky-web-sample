import { describe, it, expect } from "vitest";
import { MALLS_SEED, STORES_SEED } from "@/scripts/seed-data";

const VALID_CATEGORIES = [
  "Dining",
  "Retail",
  "Services",
  "Entertainment",
] as const;

describe("seed data", () => {
  it("defines exactly 5 malls with unique slugs", () => {
    expect(MALLS_SEED).toHaveLength(5);
    const slugs = MALLS_SEED.map((mall) => mall.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("defines between 6 and 8 stores per mall", () => {
    for (const mall of MALLS_SEED) {
      const count = STORES_SEED.filter(
        (store) => store.mallSlug === mall.slug
      ).length;
      expect(count).toBeGreaterThanOrEqual(6);
      expect(count).toBeLessThanOrEqual(8);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const store of STORES_SEED) {
      expect(mallSlugs.has(store.mallSlug)).toBe(true);
    }
  });

  it("uses only the four documented store categories", () => {
    for (const store of STORES_SEED) {
      expect(VALID_CATEGORIES).toContain(store.category);
    }
  });

  it("spans every category across the whole seed set", () => {
    const categories = new Set(STORES_SEED.map((store) => store.category));
    for (const category of VALID_CATEGORIES) {
      expect(categories.has(category)).toBe(true);
    }
  });
});
