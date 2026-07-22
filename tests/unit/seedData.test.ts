import { describe, it, expect } from "vitest";
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED, FAQS_SEED, EVENTS_SEED, FORM_ROUTING_SEED } from "@/scripts/seed-data";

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

const VALID_ARTICLE_TAGS = [
  "Parking & Access",
  "Getting Here",
  "Hours & Visiting",
  "Events & Promos",
  "Shopping & Dining",
  "General Guide",
] as const;

describe("article seed data", () => {
  it("defines exactly 7 articles with unique slugs", () => {
    expect(ARTICLES_SEED).toHaveLength(7);
    const slugs = ARTICLES_SEED.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has exactly 5 mall-linked articles and 2 general guides", () => {
    const linked = ARTICLES_SEED.filter(
      (article) => article.relatedMallSlug !== null
    );
    const general = ARTICLES_SEED.filter(
      (article) => article.relatedMallSlug === null
    );
    expect(linked).toHaveLength(5);
    expect(general).toHaveLength(2);
  });

  it("references only existing malls when relatedMallSlug is set", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const article of ARTICLES_SEED) {
      if (article.relatedMallSlug !== null) {
        expect(mallSlugs.has(article.relatedMallSlug)).toBe(true);
      }
    }
  });

  it("uses only the six documented category tags, at least one each", () => {
    for (const article of ARTICLES_SEED) {
      expect(article.categoryTags.length).toBeGreaterThanOrEqual(1);
      for (const tag of article.categoryTags) {
        expect(VALID_ARTICLE_TAGS).toContain(tag);
      }
    }
  });

  it("spans every category tag across the whole seed set", () => {
    const tags = new Set(ARTICLES_SEED.flatMap((article) => article.categoryTags));
    for (const tag of VALID_ARTICLE_TAGS) {
      expect(tags.has(tag)).toBe(true);
    }
  });

  it("gives every article a non-empty body", () => {
    for (const article of ARTICLES_SEED) {
      expect(article.body.length).toBeGreaterThan(0);
    }
  });
});

const VALID_TOPIC_CATEGORIES = [
  "Parking",
  "Hours",
  "Accessibility",
  "Events",
  "Transport",
  "Services",
  "Other",
] as const;

describe("FAQ seed data", () => {
  it("defines exactly 25 FAQs, 5 per mall", () => {
    expect(FAQS_SEED).toHaveLength(25);
    for (const mall of MALLS_SEED) {
      const count = FAQS_SEED.filter((faq) => faq.mallSlug === mall.slug).length;
      expect(count).toBe(5);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const faq of FAQS_SEED) {
      expect(mallSlugs.has(faq.mallSlug)).toBe(true);
    }
  });

  it("uses only the documented topic categories", () => {
    for (const faq of FAQS_SEED) {
      expect(VALID_TOPIC_CATEGORIES).toContain(faq.topicCategory);
    }
  });
});

describe("Event seed data", () => {
  it("defines exactly 15 events, 3 per mall", () => {
    expect(EVENTS_SEED).toHaveLength(15);
    for (const mall of MALLS_SEED) {
      const count = EVENTS_SEED.filter((event) => event.mallSlug === mall.slug).length;
      expect(count).toBe(3);
    }
  });

  it("gives every mall at least one past event and at least one upcoming event", () => {
    const now = new Date("2026-07-22T00:00:00Z").getTime();
    for (const mall of MALLS_SEED) {
      const mallEvents = EVENTS_SEED.filter((event) => event.mallSlug === mall.slug);
      const past = mallEvents.filter((event) => new Date(event.startDatetime).getTime() < now);
      const upcoming = mallEvents.filter((event) => new Date(event.startDatetime).getTime() >= now);
      expect(past.length).toBeGreaterThanOrEqual(1);
      expect(upcoming.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("references only existing malls", () => {
    const mallSlugs = new Set(MALLS_SEED.map((mall) => mall.slug));
    for (const event of EVENTS_SEED) {
      expect(mallSlugs.has(event.mallSlug)).toBe(true);
    }
  });

  it("has unique slugs", () => {
    const slugs = EVENTS_SEED.map((event) => event.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("sets registrationEnabled true on some events and false on others", () => {
    const enabled = EVENTS_SEED.filter((event) => event.registrationEnabled);
    const disabled = EVENTS_SEED.filter((event) => !event.registrationEnabled);
    expect(enabled.length).toBeGreaterThan(0);
    expect(disabled.length).toBeGreaterThan(0);
  });
});

const VALID_FORM_TYPES = ["Careers", "Leasing", "Space at One Ayala"] as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

describe("Form routing seed data", () => {
  it("defines exactly one routing config per form type", () => {
    expect(FORM_ROUTING_SEED).toHaveLength(3);
    const types = FORM_ROUTING_SEED.map((r) => r.formType);
    expect(new Set(types)).toEqual(new Set(VALID_FORM_TYPES));
  });

  it("gives every config a valid nominated email", () => {
    for (const routing of FORM_ROUTING_SEED) {
      expect(routing.nominatedEmail).toMatch(EMAIL_PATTERN);
    }
  });

  it("enables SmartSheet only for Space at One Ayala", () => {
    for (const routing of FORM_ROUTING_SEED) {
      const expected = routing.formType === "Space at One Ayala";
      expect(routing.smartsheetIntegration).toBe(expected);
    }
  });
});
