"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EventCard } from "./EventCard";
import type { Event, Mall } from "@/sanity/lib/queries";

export type EventsListingClientProps = {
  events: Event[];
  malls: Pick<Mall, "slug" | "name">[];
};

function canonicalQuery(queryString: string) {
  return Array.from(new URLSearchParams(queryString).entries())
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("&");
}

export function EventsListingClient({ events, malls }: EventsListingClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mall, setMall] = useState(searchParams.get("mall") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (mall) params.set("mall", mall);
    const queryString = params.toString();
    if (canonicalQuery(queryString) === canonicalQuery(searchParams.toString())) {
      return;
    }
    router.push(queryString ? `/events?${queryString}` : "/events", { scroll: false });
  }, [mall, router, searchParams]);

  const filtered = useMemo(() => {
    return events.filter((event) => mall === "" || event.mallSlug === mall);
  }, [events, mall]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Events</h1>

      <div className="mt-4">
        <select
          value={mall}
          onChange={(event) => setMall(event.target.value)}
          aria-label="Filter by mall"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All malls</option>
          {malls.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {events.length === 0 ? (
        <p data-testid="events-listing-empty-state" className="mt-4 text-slate-600">
          No upcoming events. Check back later.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="events-no-results" className="mt-4 text-slate-600">
          No upcoming events for this mall yet.{" "}
          <button type="button" onClick={() => setMall("")} className="underline">
            Clear filter
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </ul>
      )}
    </section>
  );
}
