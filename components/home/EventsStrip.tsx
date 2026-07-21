import Link from "next/link";

export type EventPreview = {
  slug: string;
  name: string;
  mallName: string;
  startDate: string;
};

export type EventsStripProps = {
  events: EventPreview[];
};

export function EventsStrip({ events }: EventsStripProps) {
  return (
    <section
      aria-label="Upcoming events"
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Happening soon</h2>
        <Link href="/events" className="text-sm underline">
          All events →
        </Link>
      </div>

      {events.length === 0 ? (
        <p data-testid="events-empty-state" className="text-slate-600">
          No upcoming events yet — check back soon.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {events.map((event) => (
            <li
              key={event.slug}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{event.name}</h3>
              <p className="text-sm text-slate-600">
                {event.mallName} · {event.startDate}
              </p>
              <Link
                href={`/events/${event.slug}`}
                className="mt-2 inline-block text-sm underline"
              >
                View event →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
