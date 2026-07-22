import Link from "next/link";
import type { Event } from "@/sanity/lib/queries";
import { formatEventDate } from "@/components/shared/formatDate";

export type MoreEventsProps = {
  events: Pick<Event, "_id" | "slug" | "name" | "mallName" | "startDatetime">[];
};

export function MoreEvents({ events }: MoreEventsProps) {
  if (events.length === 0) return null;

  return (
    <section aria-label="More Events" className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-lg font-semibold">More Events</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {events.map((event) => (
          <li key={event._id}>
            <Link href={`/events/${event.slug}`} className="underline">
              {event.name}
            </Link>
            <p className="text-sm text-slate-600">
              {event.mallName} · {formatEventDate(event.startDatetime)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
