"use client";

import { useRouter } from "next/navigation";
import type { Mall } from "@/sanity/lib/queries";

export type MallSwitcherProps = {
  malls: Pick<Mall, "slug" | "name">[];
  currentSlug: string;
  basePath?: string;
};

export function MallSwitcher({
  malls,
  currentSlug,
  basePath = "/malls",
}: MallSwitcherProps) {
  const router = useRouter();

  return (
    <label className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4 text-sm">
      <span>Viewing mall</span>
      <select
        aria-label="Switch mall"
        value={currentSlug}
        onChange={(event) => router.push(`${basePath}/${event.target.value}`)}
        className="rounded border border-slate-300 px-2 py-1"
      >
        {malls.map((mall) => (
          <option key={mall.slug} value={mall.slug}>
            {mall.name}
          </option>
        ))}
      </select>
    </label>
  );
}
