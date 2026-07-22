import { notFound } from "next/navigation";
import Link from "next/link";
import { getEventBySlug, getEvents, getUpcomingEventsExcluding } from "@/sanity/lib/queries";
import { formatEventDateTime } from "@/components/shared/formatDate";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { MoreEvents } from "@/components/events/MoreEvents";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((event) => ({ slug: event.slug }));
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const allEvents = await getEvents();
  const moreEvents = getUpcomingEventsExcluding(event, allEvents);

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    startDate: event.startDatetime,
    ...(event.endDatetime ? { endDate: event.endDatetime } : {}),
    location: { "@type": "Place", name: event.mallName },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(eventJsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/events" className="text-sm underline">
          ← All events
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{event.name}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {event.mallName} · {formatEventDateTime(event.startDatetime)}
        </p>
        <ArticleBody blocks={event.description} />

        {event.registrationEnabled && (
          <section
            aria-label="Want to register?"
            className="mt-8 rounded-lg border border-slate-200 p-4"
          >
            <h2 className="font-semibold">Want to register?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Registration opens soon — coming in a later phase.
            </p>
          </section>
        )}

        <MoreEvents events={moreEvents} />
      </article>
    </>
  );
}
