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
