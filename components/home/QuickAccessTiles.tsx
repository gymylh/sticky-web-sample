import Link from "next/link";

type Tile = { label: string; href: string; description: string };

const TILES: Tile[] = [
  { label: "Malls", href: "/malls", description: "Find a mall near you" },
  {
    label: "Stores",
    href: "/stores",
    description: "Search stores and dining",
  },
  { label: "Events", href: "/events", description: "See what's happening" },
  {
    label: "Plan Your Visit",
    href: "/plan-your-visit",
    description: "Parking, FAQs, and directions",
  },
];

export function QuickAccessTiles() {
  return (
    <section
      aria-label="Quick access"
      className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-12 md:grid-cols-4"
    >
      {TILES.map((tile) => (
        <Link
          key={tile.href}
          href={tile.href}
          className="rounded-lg border border-slate-200 p-4 hover:border-slate-400"
        >
          <h2 className="font-semibold">{tile.label}</h2>
          <p className="text-sm text-slate-600">{tile.description}</p>
        </Link>
      ))}
    </section>
  );
}
