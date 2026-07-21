import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";

// Article and Event content types don't exist yet (sub-projects 3 and 4).
// Home renders the documented empty states (FR-ALMI-001 A1/A2) until then.
const FEATURED_ARTICLES: ArticlePreview[] = [];
const UPCOMING_EVENTS: EventPreview[] = [];

export default function HomePage() {
  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={FEATURED_ARTICLES} />
      <EventsStrip events={UPCOMING_EVENTS} />
    </>
  );
}
