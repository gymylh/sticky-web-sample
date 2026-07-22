import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";
import { getArticles } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

// Event content type doesn't exist yet (sub-project 4).
// Home renders the documented empty state (FR-ALMI-001 A2) until then.
const UPCOMING_EVENTS: EventPreview[] = [];

export default async function HomePage() {
  const articles = await getArticles();
  const featuredArticles: ArticlePreview[] = articles.slice(0, 3).map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: renderPlainText(article.shortAnswer),
  }));

  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={featuredArticles} />
      <EventsStrip events={UPCOMING_EVENTS} />
    </>
  );
}
