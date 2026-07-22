import Link from "next/link";

export type TopicTileProps = {
  label: string;
  href: string;
  description: string;
  comingSoon?: boolean;
};

export function TopicTile({ label, href, description, comingSoon = false }: TopicTileProps) {
  if (comingSoon) {
    return (
      <div className="rounded-lg border border-slate-200 p-4 opacity-60">
        <h2 className="font-semibold">{label}</h2>
        <p className="text-sm text-slate-600">{description}</p>
        <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Coming soon</p>
      </div>
    );
  }

  return (
    <Link href={href} className="rounded-lg border border-slate-200 p-4 hover:border-slate-400">
      <h2 className="font-semibold">{label}</h2>
      <p className="text-sm text-slate-600">{description}</p>
    </Link>
  );
}
