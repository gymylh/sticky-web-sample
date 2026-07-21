import type { Mall } from "@/sanity/lib/queries";

export type MallEssentialsProps = {
  mall: Mall;
};

export function MallEssentials({ mall }: MallEssentialsProps) {
  return (
    <section
      aria-label="The Essentials"
      className="mx-auto max-w-6xl px-4 pt-8"
    >
      <h1 className="text-3xl font-semibold">{mall.name}</h1>
      <p className="mt-2 text-slate-600">{mall.location}</p>
    </section>
  );
}
