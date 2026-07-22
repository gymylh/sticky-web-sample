import type { Mall } from "@/sanity/lib/queries";

export type MapPlaceholderProps = {
  mall: Pick<Mall, "name" | "location" | "geoCoordinates">;
};

export function MapPlaceholder({ mall }: MapPlaceholderProps) {
  return (
    <div
      aria-label="Map"
      className="mt-6 rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-600"
    >
      <p className="font-medium">{mall.name}</p>
      <p className="mt-1 text-sm">{mall.location}</p>
      {mall.geoCoordinates && (
        <p className="mt-1 text-xs text-slate-500">
          {mall.geoCoordinates.lat.toFixed(4)}, {mall.geoCoordinates.lng.toFixed(4)}
        </p>
      )}
      <p className="mt-3 text-sm">
        Map coming soon. Switch malls above to update this page.
      </p>
    </div>
  );
}
