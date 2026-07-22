// scripts/seed.ts
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";
import { MALLS_SEED, STORES_SEED, ARTICLES_SEED, FAQS_SEED, EVENTS_SEED, FORM_ROUTING_SEED } from "./seed-data";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;

  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvLocal();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION;
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !dataset || !apiVersion || !token) {
  throw new Error(
    "Missing one of NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, NEXT_PUBLIC_SANITY_API_VERSION, SANITY_WRITE_TOKEN in .env.local"
  );
}

const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

async function seed() {
  const mallIdBySlug = new Map<string, string>();

  for (const mall of MALLS_SEED) {
    const id = `mall.${mall.slug}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "mall",
      name: mall.name,
      slug: { _type: "slug", current: mall.slug },
      location: mall.location,
      region: mall.region,
      weekdayHours: mall.weekdayHours,
      weekendHours: mall.weekendHours,
      parkingSummary: [
        {
          _type: "block",
          _key: `${mall.slug}-parking`,
          style: "normal",
          children: [
            {
              _type: "span",
              _key: `${mall.slug}-parking-span`,
              text: mall.parkingSummary,
            },
          ],
        },
      ],
      geoCoordinates: {
        _type: "geopoint",
        lat: mall.geoCoordinates.lat,
        lng: mall.geoCoordinates.lng,
      },
      parkingEntrances: mall.parkingEntrances.map((entry, i) => ({
        _type: "parkingEntryPoint",
        _key: `${mall.slug}-entrance-${i}`,
        ...entry,
      })),
      parkingExits: mall.parkingExits.map((exit, i) => ({
        _type: "parkingExitPoint",
        _key: `${mall.slug}-exit-${i}`,
        ...exit,
      })),
      parkingZones: mall.parkingZones.map((zone, i) => ({
        _type: "parkingZone",
        _key: `${mall.slug}-zone-${i}`,
        ...zone,
      })),
      parkingNotes: mall.parkingNotes,
      byTrain: [
        {
          _type: "block",
          _key: `${mall.slug}-by-train`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-by-train-span`, text: mall.byTrain }],
        },
      ],
      byBus: [
        {
          _type: "block",
          _key: `${mall.slug}-by-bus`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-by-bus-span`, text: mall.byBus }],
        },
      ],
      rideHailing: [
        {
          _type: "block",
          _key: `${mall.slug}-ride-hailing`,
          style: "normal",
          children: [{ _type: "span", _key: `${mall.slug}-ride-hailing-span`, text: mall.rideHailing }],
        },
      ],
      mainAccessPoints: mall.mainAccessPoints,
      status: "Published",
    });
    mallIdBySlug.set(mall.slug, id);
    console.log(`Seeded mall: ${mall.name}`);
  }

  for (const [index, store] of STORES_SEED.entries()) {
    const mallId = mallIdBySlug.get(store.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${store.mallSlug}"`);
    }

    const id = `store.${store.mallSlug}.${index}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "store",
      name: store.name,
      category: store.category,
      mall: { _type: "reference", _ref: mallId },
      floorLocation: store.floorLocation,
      status: "Published",
    });
    console.log(`Seeded store: ${store.name} (${store.mallSlug})`);
  }

  for (const article of ARTICLES_SEED) {
    const id = `article.${article.slug}`;
    const relatedMalls = article.relatedMallSlug
      ? [
          {
            _type: "reference" as const,
            _ref: mallIdBySlug.get(article.relatedMallSlug),
            _key: `${article.slug}-related-mall`,
          },
        ]
      : [];

    if (article.relatedMallSlug && !mallIdBySlug.get(article.relatedMallSlug)) {
      throw new Error(
        `No seeded mall found for slug "${article.relatedMallSlug}"`
      );
    }

    await writeClient.createOrReplace({
      _id: id,
      _type: "article",
      title: article.title,
      slug: { _type: "slug", current: article.slug },
      shortAnswer: [
        {
          _type: "block",
          _key: `${article.slug}-short-answer`,
          style: "normal",
          children: [
            {
              _type: "span",
              _key: `${article.slug}-short-answer-span`,
              text: article.shortAnswer,
            },
          ],
        },
      ],
      body: article.body.map((paragraph, index) => ({
        _type: "block",
        _key: `${article.slug}-body-${index}`,
        style: "normal",
        children: [
          {
            _type: "span",
            _key: `${article.slug}-body-${index}-span`,
            text: paragraph,
          },
        ],
      })),
      categoryTags: article.categoryTags,
      relatedMalls,
      publishedAt: article.publishedAt,
      status: "Published",
    });
    console.log(`Seeded article: ${article.title}`);
  }

  for (const [index, faq] of FAQS_SEED.entries()) {
    const mallId = mallIdBySlug.get(faq.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${faq.mallSlug}"`);
    }

    const id = `faq.${faq.mallSlug}.${index}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "faq",
      question: faq.question,
      answer: [
        {
          _type: "block",
          _key: `${id}-answer`,
          style: "normal",
          children: [{ _type: "span", _key: `${id}-answer-span`, text: faq.answer }],
        },
      ],
      topicCategory: faq.topicCategory,
      mall: { _type: "reference", _ref: mallId },
      status: "Published",
    });
    console.log(`Seeded FAQ: ${faq.question}`);
  }

  for (const event of EVENTS_SEED) {
    const mallId = mallIdBySlug.get(event.mallSlug);
    if (!mallId) {
      throw new Error(`No seeded mall found for slug "${event.mallSlug}"`);
    }

    const id = `event.${event.slug}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "event",
      name: event.name,
      slug: { _type: "slug", current: event.slug },
      mall: { _type: "reference", _ref: mallId },
      startDatetime: event.startDatetime,
      endDatetime: event.endDatetime ?? undefined,
      description: [
        {
          _type: "block",
          _key: `${event.slug}-description`,
          style: "normal",
          children: [{ _type: "span", _key: `${event.slug}-description-span`, text: event.description }],
        },
      ],
      registrationEnabled: event.registrationEnabled,
      status: "Published",
    });
    console.log(`Seeded event: ${event.name}`);
  }

  for (const routing of FORM_ROUTING_SEED) {
    const id = `formRouting.${routing.formType.toLowerCase().replace(/\s+/g, "-")}`;
    await writeClient.createOrReplace({
      _id: id,
      _type: "formRouting",
      formType: routing.formType,
      nominatedEmail: routing.nominatedEmail,
      smartsheetIntegration: routing.smartsheetIntegration,
    });
    console.log(`Seeded form routing: ${routing.formType}`);
  }

  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls, ${STORES_SEED.length} stores, ${ARTICLES_SEED.length} articles, ${FAQS_SEED.length} FAQs, ${EVENTS_SEED.length} events, and ${FORM_ROUTING_SEED.length} form routing configs.`
  );
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
