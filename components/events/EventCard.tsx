import Link from "next/link";
import type { Event } from "@/sanity/lib/queries";
import { formatEventDate } from "@/components/shared/formatDate";

export type EventCardProps = {
  event: Event;
};

export function EventCard({ event }: EventCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{event.name}</h3>
      <p className="text-sm text-slate-600">
        {event.mallName} · {formatEventDate(event.startDatetime)}
      </p>
      <Link href={`/events/${event.slug}`} className="mt-2 inline-block text-sm underline">
        View event →
      </Link>
    </li>
  );
}
