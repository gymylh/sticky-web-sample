import { Suspense } from "react";
import { getEvents, getMalls } from "@/sanity/lib/queries";
import { EventsListingClient } from "@/components/events/EventsListingClient";

export default async function EventsPage() {
  const [events, malls] = await Promise.all([getEvents(), getMalls()]);

  return (
    <Suspense>
      <EventsListingClient events={events} malls={malls} />
    </Suspense>
  );
}
