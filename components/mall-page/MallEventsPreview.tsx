export type MallEventsPreviewProps = {
  mallName: string;
};

export function MallEventsPreview({ mallName }: MallEventsPreviewProps) {
  return (
    <section
      aria-label={`Happening at ${mallName}`}
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <h2 className="text-xl font-semibold">Happening at {mallName}</h2>
      <p data-testid="mall-events-empty-state" className="mt-2 text-slate-600">
        No upcoming events at this mall.
      </p>
    </section>
  );
}
