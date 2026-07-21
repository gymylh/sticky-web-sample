// scripts/seed.ts
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";
import { MALLS_SEED, STORES_SEED } from "./seed-data";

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

  console.log(
    `Done. Seeded ${MALLS_SEED.length} malls and ${STORES_SEED.length} stores.`
  );
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
