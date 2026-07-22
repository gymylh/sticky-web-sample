import { safeFetch } from "./fetch";

export type NavLink = {
  label: string;
  href: string;
};

export type SiteSettings = {
  orgName: string;
  logoText: string;
  navLinks: NavLink[];
  socialLinks?: string[];
};

const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  orgName,
  logoText,
  navLinks,
  socialLinks
}`;

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgName: "Ayala Malls",
  logoText: "Ayala Malls",
  navLinks: [
    { label: "Malls", href: "/malls" },
    { label: "Stores", href: "/stores" },
    { label: "Events", href: "/events" },
    { label: "Plan Your Visit", href: "/plan-your-visit" },
    { label: "Articles", href: "/articles" },
  ],
};

export async function getSiteSettings(): Promise<SiteSettings> {
  return safeFetch<SiteSettings>(SITE_SETTINGS_QUERY, {}, DEFAULT_SITE_SETTINGS);
}

export type PortableTextBlock = {
  _type: string;
  _key?: string;
  children?: { text: string; _key?: string }[];
};

export type ParkingEntryPoint = { name: string; direction: string | null };
export type ParkingZone = { name: string; description: string };

export type Mall = {
  _id: string;
  name: string;
  slug: string;
  location: string;
  region: string;
  weekdayHours: string;
  weekendHours: string;
  parkingSummary: PortableTextBlock[];
  geoCoordinates: { lat: number; lng: number } | null;
  heroImageUrl: string | null;
  parkingEntrances: ParkingEntryPoint[] | null;
  parkingExits: ParkingEntryPoint[] | null;
  parkingZones: ParkingZone[] | null;
  parkingNotes: string[] | null;
  byTrain: PortableTextBlock[] | null;
  byBus: PortableTextBlock[] | null;
  rideHailing: PortableTextBlock[] | null;
  mainAccessPoints: string[] | null;
};

export type Store = {
  _id: string;
  name: string;
  category: string;
  mallName: string;
  mallSlug: string;
  floorLocation: string | null;
};

const MALL_PROJECTION = `{
  "_id": _id,
  name,
  "slug": slug.current,
  location,
  region,
  weekdayHours,
  weekendHours,
  parkingSummary,
  "geoCoordinates": geoCoordinates{lat, lng},
  "heroImageUrl": heroImage.asset->url,
  parkingEntrances,
  parkingExits,
  parkingZones,
  parkingNotes,
  byTrain,
  byBus,
  rideHailing,
  mainAccessPoints
}`;

const GET_MALLS_QUERY = `*[_type == "mall" && status == "Published"] | order(name asc) ${MALL_PROJECTION}`;

const GET_MALL_BY_SLUG_QUERY = `*[_type == "mall" && status == "Published" && slug.current == $slug][0] ${MALL_PROJECTION}`;

const GET_STORES_QUERY = `*[_type == "store" && status == "Published"] | order(name asc) {
  _id,
  name,
  category,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  floorLocation
}`;

export async function getMalls(): Promise<Mall[]> {
  return safeFetch<Mall[]>(GET_MALLS_QUERY, {}, []);
}

export async function getMallBySlug(slug: string): Promise<Mall | null> {
  return safeFetch<Mall | null>(GET_MALL_BY_SLUG_QUERY, { slug }, null);
}

export async function getStores(): Promise<Store[]> {
  return safeFetch<Store[]>(GET_STORES_QUERY, {}, []);
}

export type Article = {
  _id: string;
  title: string;
  slug: string;
  shortAnswer: PortableTextBlock[];
  body: PortableTextBlock[];
  categoryTags: string[];
  relatedMalls: { slug: string; name: string }[];
  publishedAt: string;
};

const ARTICLE_PROJECTION = `{
  "_id": _id,
  title,
  "slug": slug.current,
  shortAnswer,
  body,
  categoryTags,
  "relatedMalls": relatedMalls[]->{ "slug": slug.current, name },
  publishedAt
}`;

const GET_ARTICLES_QUERY = `*[_type == "article" && status == "Published"] | order(publishedAt desc) ${ARTICLE_PROJECTION}`;

const GET_ARTICLE_BY_SLUG_QUERY = `*[_type == "article" && status == "Published" && slug.current == $slug][0] ${ARTICLE_PROJECTION}`;

export async function getArticles(): Promise<Article[]> {
  return safeFetch<Article[]>(GET_ARTICLES_QUERY, {}, []);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return safeFetch<Article | null>(GET_ARTICLE_BY_SLUG_QUERY, { slug }, null);
}

export function getRelatedArticles(
  article: Pick<Article, "_id" | "categoryTags">,
  all: Article[],
  limit = 3
): Article[] {
  const others = all.filter((candidate) => candidate._id !== article._id);
  const tagSet = new Set(article.categoryTags);
  const shareTag = others.filter((candidate) =>
    candidate.categoryTags.some((tag) => tagSet.has(tag))
  );
  const rest = others.filter((candidate) => !shareTag.includes(candidate));
  return [...shareTag, ...rest].slice(0, limit);
}

export type SearchResults = {
  malls: Mall[];
  stores: Store[];
  articles: Article[];
};

const SEARCH_RESULT_LIMIT = 5;

const SEARCH_MALLS_QUERY = `*[_type == "mall" && status == "Published" && (name match $q || location match $q)] ${MALL_PROJECTION}`;

const SEARCH_STORES_QUERY = `*[_type == "store" && status == "Published" && (name match $q || category match $q)] {
  _id,
  name,
  category,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  floorLocation
}`;

const SEARCH_ARTICLES_QUERY = `*[_type == "article" && status == "Published" && (title match $q || pt::text(shortAnswer) match $q || count(categoryTags[@ match $q]) > 0)] ${ARTICLE_PROJECTION}`;

// Flattens Portable Text blocks to plain text for ranking purposes. This
// mirrors `renderPlainText` in `components/shared/PortableText.tsx`, but is
// re-implemented here rather than imported to keep this data-layer module
// from depending on the component layer.
function flattenPortableText(blocks: PortableTextBlock[] | null | undefined): string {
  if (!blocks || blocks.length === 0) return "";
  return blocks
    .map((block) => (block.children ?? []).map((child) => child.text).join(""))
    .join("\n\n");
}

function rankByFields(primary: string, secondary: string[], query: string): number {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedPrimary = primary.toLowerCase();

  if (normalizedPrimary === normalizedQuery || normalizedPrimary.startsWith(normalizedQuery)) {
    return 0;
  }
  if (normalizedPrimary.includes(normalizedQuery)) {
    return 1;
  }
  if (secondary.some((field) => field.toLowerCase().includes(normalizedQuery))) {
    return 2;
  }
  return 3;
}

function rankAndCap<T>(items: T[], rank: (item: T) => number, limit: number): T[] {
  return [...items].sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}

export async function getSearchResults(query: string): Promise<SearchResults> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { malls: [], stores: [], articles: [] };
  }

  const wildcard = `*${trimmed}*`;
  const [malls, stores, articles] = await Promise.all([
    safeFetch<Mall[]>(SEARCH_MALLS_QUERY, { q: wildcard }, []),
    safeFetch<Store[]>(SEARCH_STORES_QUERY, { q: wildcard }, []),
    safeFetch<Article[]>(SEARCH_ARTICLES_QUERY, { q: wildcard }, []),
  ]);

  return {
    malls: rankAndCap(
      malls,
      (mall) => rankByFields(mall.name, [mall.location], trimmed),
      SEARCH_RESULT_LIMIT
    ),
    stores: rankAndCap(
      stores,
      (store) => rankByFields(store.name, [store.category], trimmed),
      SEARCH_RESULT_LIMIT
    ),
    articles: rankAndCap(
      articles,
      (article) =>
        rankByFields(
          article.title,
          [...article.categoryTags, flattenPortableText(article.shortAnswer)],
          trimmed
        ),
      SEARCH_RESULT_LIMIT
    ),
  };
}

export type Event = {
  _id: string;
  name: string;
  slug: string;
  mallName: string;
  mallSlug: string;
  startDatetime: string;
  endDatetime: string | null;
  description: PortableTextBlock[];
  registrationEnabled: boolean;
};

const EVENT_PROJECTION = `{
  "_id": _id,
  name,
  "slug": slug.current,
  "mallName": mall->name,
  "mallSlug": mall->slug.current,
  startDatetime,
  endDatetime,
  description,
  registrationEnabled
}`;

const GET_EVENTS_QUERY = `*[_type == "event" && status == "Published" && coalesce(endDatetime, startDatetime) >= now()] | order(startDatetime asc) ${EVENT_PROJECTION}`;

const GET_EVENT_BY_SLUG_QUERY = `*[_type == "event" && status == "Published" && coalesce(endDatetime, startDatetime) >= now() && slug.current == $slug][0] ${EVENT_PROJECTION}`;

export async function getEvents(): Promise<Event[]> {
  return safeFetch<Event[]>(GET_EVENTS_QUERY, {}, []);
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  return safeFetch<Event | null>(GET_EVENT_BY_SLUG_QUERY, { slug }, null);
}

export function getUpcomingEventsExcluding(
  event: Pick<Event, "_id">,
  all: Event[],
  limit = 3
): Event[] {
  return all.filter((candidate) => candidate._id !== event._id).slice(0, limit);
}

export type Faq = {
  _id: string;
  question: string;
  answer: PortableTextBlock[];
  topicCategory: string;
  mallSlug: string;
};

const FAQ_PROJECTION = `{
  "_id": _id,
  question,
  answer,
  topicCategory,
  "mallSlug": mall->slug.current
}`;

const GET_FAQS_BY_MALL_QUERY = `*[_type == "faq" && status == "Published" && mall->slug.current == $slug] | order(topicCategory asc) ${FAQ_PROJECTION}`;

export async function getFaqsByMall(slug: string): Promise<Faq[]> {
  return safeFetch<Faq[]>(GET_FAQS_BY_MALL_QUERY, { slug }, []);
}

export type FormType = "Careers" | "Leasing" | "Space at One Ayala";

export type FormRouting = {
  formType: FormType;
  nominatedEmail: string;
  smartsheetIntegration: boolean;
};

const GET_FORM_ROUTING_QUERY = `*[_type == "formRouting" && formType == $formType][0]{
  formType,
  nominatedEmail,
  smartsheetIntegration
}`;

export async function getFormRouting(formType: FormType): Promise<FormRouting | null> {
  return safeFetch<FormRouting | null>(GET_FORM_ROUTING_QUERY, { formType }, null);
}
