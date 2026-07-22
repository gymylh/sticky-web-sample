import { Hero } from "@/components/home/Hero";
import { QuickAccessTiles } from "@/components/home/QuickAccessTiles";
import {
  ArticlesStrip,
  type ArticlePreview,
} from "@/components/home/ArticlesStrip";
import { EventsStrip, type EventPreview } from "@/components/home/EventsStrip";
import { getArticles, getEvents } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";
import { formatEventDate } from "@/components/shared/formatDate";

export default async function HomePage() {
  const [articles, events] = await Promise.all([getArticles(), getEvents()]);

  const featuredArticles: ArticlePreview[] = articles.slice(0, 3).map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: renderPlainText(article.shortAnswer),
  }));

  const upcomingEvents: EventPreview[] = events.slice(0, 3).map((event) => ({
    slug: event.slug,
    name: event.name,
    mallName: event.mallName,
    startDate: formatEventDate(event.startDatetime),
  }));

  return (
    <>
      <Hero />
      <QuickAccessTiles />
      <ArticlesStrip articles={featuredArticles} />
      <EventsStrip events={upcomingEvents} />
    </>
  );
}
