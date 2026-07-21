import type { Mall } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type MallQuickFactsProps = {
  mall: Mall;
};

export function MallQuickFacts({ mall }: MallQuickFactsProps) {
  return (
    <section aria-label="Quick Facts" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-xl font-semibold">Quick Facts</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold text-slate-500">Location</dt>
          <dd>{mall.location}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">
            Weekday hours
          </dt>
          <dd>{mall.weekdayHours}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">
            Weekend hours
          </dt>
          <dd>{mall.weekendHours}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-slate-500">Parking</dt>
          <dd>{renderPlainText(mall.parkingSummary)}</dd>
        </div>
      </dl>
    </section>
  );
}
