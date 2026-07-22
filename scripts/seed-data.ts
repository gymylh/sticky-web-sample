export type MallSeed = {
  slug: string;
  name: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: string;
  geoCoordinates: { lat: number; lng: number };
};

export type StoreSeed = {
  name: string;
  category: "Dining" | "Retail" | "Services" | "Entertainment";
  mallSlug: string;
  floorLocation: string;
};

export const MALLS_SEED: MallSeed[] = [
  {
    slug: "glorietta",
    name: "Glorietta",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary:
      "Basement and rooftop parking available, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.5514, lng: 121.0244 },
  },
  {
    slug: "greenbelt",
    name: "Greenbelt",
    location: "Makati City",
    region: "Makati",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary:
      "Multi-level parking across Greenbelt 1-5, PHP 50 for the first 3 hours.",
    geoCoordinates: { lat: 14.5537, lng: 121.0192 },
  },
  {
    slug: "trinoma",
    name: "TriNoma",
    location: "Quezon City",
    region: "Quezon City",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: "Covered multi-level parking, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.6547, lng: 121.0322 },
  },
  {
    slug: "up-town-center",
    name: "UP Town Center",
    location: "Diliman, Quezon City",
    region: "Diliman",
    weekdayHours: "10:00 AM – 10:00 PM",
    weekendHours: "10:00 AM – 11:00 PM",
    parkingSummary: "Open-air and covered parking, PHP 30 for the first 3 hours.",
    geoCoordinates: { lat: 14.6548, lng: 121.0645 },
  },
  {
    slug: "ayala-malls-manila-bay",
    name: "Ayala Malls Manila Bay",
    location: "Parañaque City",
    region: "Manila Bay",
    weekdayHours: "10:00 AM – 9:00 PM",
    weekendHours: "10:00 AM – 10:00 PM",
    parkingSummary: "Ample on-site parking, PHP 40 for the first 3 hours.",
    geoCoordinates: { lat: 14.5241, lng: 120.9878 },
  },
];

export const STORES_SEED: StoreSeed[] = [
  // Glorietta
  { name: "Cibo", category: "Dining", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "Ramen Nagi", category: "Dining", mallSlug: "glorietta", floorLocation: "Level 2" },
  { name: "Rustan's Department Store", category: "Retail", mallSlug: "glorietta", floorLocation: "Level 1-2" },
  { name: "Fully Booked", category: "Retail", mallSlug: "glorietta", floorLocation: "Level 2" },
  { name: "BPI Branch", category: "Services", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "The Generics Pharmacy", category: "Services", mallSlug: "glorietta", floorLocation: "Level 1" },
  { name: "Ayala Cinemas Glorietta", category: "Entertainment", mallSlug: "glorietta", floorLocation: "Level 3" },
  // Greenbelt
  { name: "Wildflour Cafe", category: "Dining", mallSlug: "greenbelt", floorLocation: "Greenbelt 2" },
  { name: "Locavore", category: "Dining", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "Kultura Filipino", category: "Retail", mallSlug: "greenbelt", floorLocation: "Greenbelt 5" },
  { name: "Undercover Colon", category: "Retail", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "BDO Branch", category: "Services", mallSlug: "greenbelt", floorLocation: "Greenbelt 1" },
  { name: "Salon De Manila", category: "Services", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  { name: "Greenbelt Chapel Grounds", category: "Entertainment", mallSlug: "greenbelt", floorLocation: "Greenbelt 3" },
  // TriNoma
  { name: "Conti's", category: "Dining", mallSlug: "trinoma", floorLocation: "Level 1" },
  { name: "Ramen Yushoken", category: "Dining", mallSlug: "trinoma", floorLocation: "Level 3" },
  { name: "SM Department Store", category: "Retail", mallSlug: "trinoma", floorLocation: "Level 1-2" },
  { name: "National Book Store", category: "Retail", mallSlug: "trinoma", floorLocation: "Level 2" },
  { name: "Metrobank Branch", category: "Services", mallSlug: "trinoma", floorLocation: "Level 1" },
  { name: "Physical Slimming Center", category: "Services", mallSlug: "trinoma", floorLocation: "Level 2" },
  { name: "SM Cinema TriNoma", category: "Entertainment", mallSlug: "trinoma", floorLocation: "Level 4" },
  // UP Town Center
  { name: "Yabu", category: "Dining", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "Coffee Bean & Tea Leaf", category: "Dining", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "Uniqlo", category: "Retail", mallSlug: "up-town-center", floorLocation: "Level 2" },
  { name: "Watsons", category: "Retail", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "UnionBank Branch", category: "Services", mallSlug: "up-town-center", floorLocation: "Level 1" },
  { name: "The Skin Store Clinic", category: "Services", mallSlug: "up-town-center", floorLocation: "Level 2" },
  { name: "Timezone", category: "Entertainment", mallSlug: "up-town-center", floorLocation: "Level 2" },
  // Ayala Malls Manila Bay
  { name: "Manam", category: "Dining", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "Tim Ho Wan", category: "Dining", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 2" },
  { name: "Landmark Department Store", category: "Retail", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1-2" },
  { name: "Toy Kingdom", category: "Retail", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 2" },
  { name: "Security Bank Branch", category: "Services", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "LBC Express", category: "Services", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 1" },
  { name: "Ayala Cinemas Manila Bay", category: "Entertainment", mallSlug: "ayala-malls-manila-bay", floorLocation: "Level 3" },
];

export type ArticleCategoryTag =
  | "Parking & Access"
  | "Getting Here"
  | "Hours & Visiting"
  | "Events & Promos"
  | "Shopping & Dining"
  | "General Guide";

export type ArticleSeed = {
  slug: string;
  title: string;
  shortAnswer: string;
  body: string[];
  categoryTags: ArticleCategoryTag[];
  relatedMallSlug: string | null;
  publishedAt: string;
};

export const ARTICLES_SEED: ArticleSeed[] = [
  {
    slug: "parking-at-glorietta",
    title: "Where Can I Park at Glorietta?",
    shortAnswer:
      "Glorietta offers basement and rooftop parking across its wings, at PHP 40 for the first 3 hours.",
    body: [
      "Glorietta's parking is spread across the basement levels and a rooftop deck, connected to every wing by covered walkways.",
      "Rates start at PHP 40 for the first 3 hours, with an hourly rate after that. Validation is available at select stores.",
    ],
    categoryTags: ["Parking & Access"],
    relatedMallSlug: "glorietta",
    publishedAt: "2026-07-15T09:00:00Z",
  },
  {
    slug: "hours-ayala-malls-manila-bay",
    title: "What Time Does Ayala Malls Manila Bay Open?",
    shortAnswer:
      "Ayala Malls Manila Bay is open 10:00 AM to 9:00 PM on weekdays, and until 10:00 PM on weekends.",
    body: [
      "Store hours at Ayala Malls Manila Bay run from 10:00 AM to 9:00 PM Monday through Friday.",
      "On weekends, most stores stay open an extra hour, closing at 10:00 PM.",
    ],
    categoryTags: ["Hours & Visiting"],
    relatedMallSlug: "ayala-malls-manila-bay",
    publishedAt: "2026-07-16T09:00:00Z",
  },
  {
    slug: "getting-to-trinoma",
    title: "Getting to TriNoma by Train and Bus",
    shortAnswer:
      "TriNoma is directly connected to the MRT North Avenue Station, with several bus routes stopping at its main entrance.",
    body: [
      "TriNoma sits right beside MRT North Avenue Station, with a covered walkway linking the station to the mall's ground floor.",
      "Several city bus routes along EDSA also stop directly in front of the mall's main entrance.",
    ],
    categoryTags: ["Getting Here"],
    relatedMallSlug: "trinoma",
    publishedAt: "2026-07-17T09:00:00Z",
  },
  {
    slug: "parking-at-up-town-center",
    title: "Parking Guide for UP Town Center Visitors",
    shortAnswer:
      "UP Town Center has open-air and covered parking at PHP 30 for the first 3 hours, with entrances off Katipunan Avenue.",
    body: [
      "UP Town Center offers a mix of open-air and covered parking, with entrances accessible from Katipunan Avenue.",
      "Rates start at PHP 30 for the first 3 hours. The lot tends to fill up quickly on weekends, so early arrival is recommended.",
    ],
    categoryTags: ["Parking & Access", "Getting Here"],
    relatedMallSlug: "up-town-center",
    publishedAt: "2026-07-18T09:00:00Z",
  },
  {
    slug: "greenbelt-hours-and-holidays",
    title: "Greenbelt Hours and Holiday Schedule",
    shortAnswer:
      "Greenbelt is open 10:00 AM to 9:00 PM on weekdays and until 10:00 PM on weekends, with extended hours on select holidays.",
    body: [
      "Greenbelt's regular hours run from 10:00 AM to 9:00 PM on weekdays, extending to 10:00 PM on weekends.",
      "During major holidays, individual stores may extend their hours further — check with specific tenants for holiday schedules.",
    ],
    categoryTags: ["Hours & Visiting"],
    relatedMallSlug: "greenbelt",
    publishedAt: "2026-07-19T09:00:00Z",
  },
  {
    slug: "plan-visit-with-kids",
    title: "How to Plan a Mall Visit with Kids",
    shortAnswer:
      "Bring snacks, plan around nap times, and check ahead for stroller-friendly entrances and nursing rooms.",
    body: [
      "A smooth mall visit with kids starts with timing — plan around nap schedules and bring snacks for the ride.",
      "Most Ayala Malls locations have stroller-friendly entrances and nursing rooms; check the mall's Quick Facts before you go.",
    ],
    categoryTags: ["General Guide", "Events & Promos"],
    relatedMallSlug: null,
    publishedAt: "2026-07-20T09:00:00Z",
  },
  {
    slug: "dining-shopping-deals",
    title: "A Guide to Dining and Shopping Deals at Ayala Malls",
    shortAnswer:
      "Ayala Malls rotates dining and retail promotions seasonally — check each mall's page for what's currently running.",
    body: [
      "Dining and retail promotions across Ayala Malls change seasonally, from holiday markdowns to restaurant tasting menus.",
      "The best way to catch a current deal is to check the specific mall's page, since promotions vary by location.",
    ],
    categoryTags: ["Shopping & Dining", "General Guide"],
    relatedMallSlug: null,
    publishedAt: "2026-07-21T09:00:00Z",
  },
];
