import Link from "next/link";
import type { Mall } from "@/sanity/lib/queries";

export type MallCardProps = {
  mall: Pick<Mall, "_id" | "slug" | "name" | "location">;
};

export function MallCard({ mall }: MallCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <Link
        href={`/malls/${mall.slug}`}
        className="block no-underline"
      >
        <h3 className="font-semibold">{mall.name}</h3>
        <p className="text-sm text-slate-600">{mall.location}</p>
        <span className="mt-2 inline-block text-sm underline">
          View mall →
        </span>
      </Link>
    </li>
  );
}
