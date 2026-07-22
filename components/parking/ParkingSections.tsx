import type { Mall } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type ParkingSectionsProps = {
  mall: Mall;
};

export function ParkingSections({ mall }: ParkingSectionsProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Parking — {mall.name}</h1>

      <div className="mt-4 rounded-lg border border-slate-200 p-4">
        <h2 className="font-semibold">Short Answer</h2>
        <p className="mt-2 text-slate-600">{renderPlainText(mall.parkingSummary)}</p>
      </div>

      {mall.parkingEntrances && mall.parkingEntrances.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Entrances</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingEntrances.map((entrance, i) => (
              <li key={i}>
                {entrance.name}
                {entrance.direction ? ` — ${entrance.direction}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingExits && mall.parkingExits.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Exits</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingExits.map((exit, i) => (
              <li key={i}>
                {exit.name}
                {exit.direction ? ` — ${exit.direction}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingZones && mall.parkingZones.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Parking Zones</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingZones.map((zone, i) => (
              <li key={i}>
                <span className="font-medium">{zone.name}</span> — {zone.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      {mall.parkingNotes && mall.parkingNotes.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Good to Know</h2>
          <ul className="mt-2 space-y-1">
            {mall.parkingNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 text-sm text-slate-500">
        Real-time parking availability and cashless payment are coming in a later phase.
      </p>
    </section>
  );
}
