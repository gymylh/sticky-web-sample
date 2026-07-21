"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MallCard } from "./MallCard";
import type { Mall } from "@/sanity/lib/queries";

export type MallsDirectoryClientProps = {
  malls: Mall[];
};

function canonicalQuery(queryString: string) {
  return Array.from(new URLSearchParams(queryString).entries())
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("&");
}

export function MallsDirectoryClient({ malls }: MallsDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [region, setRegion] = useState(searchParams.get("region") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (region) params.set("region", region);
    const queryString = params.toString();
    if (canonicalQuery(queryString) === canonicalQuery(searchParams.toString())) {
      return;
    }
    router.push(queryString ? `/malls?${queryString}` : "/malls", {
      scroll: false,
    });
  }, [query, region, router, searchParams]);

  const regions = useMemo(
    () => Array.from(new Set(malls.map((mall) => mall.region))).sort(),
    [malls]
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return malls.filter((mall) => {
      const matchesQuery =
        normalizedQuery === "" ||
        mall.name.toLowerCase().includes(normalizedQuery) ||
        mall.location.toLowerCase().includes(normalizedQuery);
      const matchesRegion = region === "" || mall.region === region;
      return matchesQuery && matchesRegion;
    });
  }, [malls, query, region]);

  function clearFilters() {
    setQuery("");
    setRegion("");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Malls Directory</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or location"
          aria-label="Search malls"
          className="rounded border border-slate-300 px-3 py-2 sm:flex-1"
        />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          aria-label="Filter by region"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {malls.length === 0 ? (
        <p data-testid="malls-empty-state" className="mt-8 text-slate-600">
          No malls are published yet — check back soon.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="malls-no-results" className="mt-8 text-slate-600">
          No malls match your search.{" "}
          <button type="button" onClick={clearFilters} className="underline">
            Clear filters
          </button>
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {filtered.map((mall) => (
            <MallCard key={mall._id} mall={mall} />
          ))}
        </ul>
      )}
    </section>
  );
}
