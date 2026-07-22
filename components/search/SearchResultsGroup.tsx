import Link from "next/link";

export type SearchResultItem = {
  key: string;
  label: string;
  href: string;
  meta?: string;
};

export type SearchResultsGroupProps = {
  title: string;
  items: SearchResultItem[];
};

export function SearchResultsGroup({ title, items }: SearchResultsGroupProps) {
  if (items.length === 0) return null;

  return (
    <section aria-label={title} className="mt-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.key} className="rounded-lg border border-slate-200 p-3">
            <Link href={item.href} className="font-medium underline">
              {item.label}
            </Link>
            {item.meta && <p className="text-sm text-slate-600">{item.meta}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
