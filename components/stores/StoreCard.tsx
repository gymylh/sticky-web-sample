// components/stores/StoreCard.tsx
import type { Store } from "@/sanity/lib/queries";

export type StoreCardProps = {
  store: Store;
};

export function StoreCard({ store }: StoreCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{store.name}</h3>
      <p className="text-sm text-slate-600">
        {store.category} · {store.mallName}
        {store.floorLocation ? ` · ${store.floorLocation}` : ""}
      </p>
    </li>
  );
}
