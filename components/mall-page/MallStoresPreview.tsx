import Link from "next/link";
import type { Store } from "@/sanity/lib/queries";

const PREVIEW_COUNT = 4;

export type MallStoresPreviewProps = {
  mallSlug: string;
  stores: Store[];
};

export function MallStoresPreview({
  mallSlug,
  stores,
}: MallStoresPreviewProps) {
  const preview = stores.slice(0, PREVIEW_COUNT);

  return (
    <section
      aria-label="Stores and Dining Here"
      className="mx-auto max-w-6xl px-4 py-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Stores and Dining Here</h2>
        <Link href={`/stores?mall=${mallSlug}`} className="text-sm underline">
          Full directory →
        </Link>
      </div>

      {preview.length === 0 ? (
        <p data-testid="mall-stores-empty-state" className="text-slate-600">
          No stores published for this mall yet.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-4">
          {preview.map((store) => (
            <li
              key={store._id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{store.name}</h3>
              <p className="text-sm text-slate-600">{store.category}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
