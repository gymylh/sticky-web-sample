import Link from "next/link";
import type { EventPreview } from "@/components/home/EventsStrip";

export type MallEventsPreviewProps = {
  mallName: string;
  events: EventPreview[];
};

export function MallEventsPreview({ mallName, events }: MallEventsPreviewProps) {
  return (
    <section
      aria-label={`Happening at ${mallName}`}
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <h2 className="text-xl font-semibold">Happening at {mallName}</h2>
      {events.length === 0 ? (
        <p data-testid="mall-events-empty-state" className="mt-2 text-slate-600">
          No upcoming events at this mall.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {events.map((event) => (
            <li key={event.slug} className="rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold">{event.name}</h3>
              <p className="text-sm text-slate-600">{event.startDate}</p>
              <Link href={`/events/${event.slug}`} className="mt-2 inline-block text-sm underline">
                View event →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
