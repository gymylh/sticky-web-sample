// components/stores/StoresDirectoryClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { StoreCard } from "./StoreCard";
import type { Mall, Store } from "@/sanity/lib/queries";

export type StoresDirectoryClientProps = {
  stores: Store[];
  malls: Pick<Mall, "slug" | "name">[];
};

const CATEGORIES = ["Dining", "Retail", "Services", "Entertainment"] as const;

function canonicalQuery(queryString: string) {
  return Array.from(new URLSearchParams(queryString).entries())
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("&");
}

export function StoresDirectoryClient({
  stores,
  malls,
}: StoresDirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [mall, setMall] = useState(searchParams.get("mall") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (mall) params.set("mall", mall);
    if (category) params.set("category", category);
    const queryString = params.toString();
    if (canonicalQuery(queryString) === canonicalQuery(searchParams.toString())) {
      return;
    }
    router.push(queryString ? `/stores?${queryString}` : "/stores", {
      scroll: false,
    });
  }, [query, mall, category, router, searchParams]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return stores.filter((store) => {
      const matchesQuery =
        normalizedQuery === "" ||
        store.name.toLowerCase().includes(normalizedQuery);
      const matchesMall = mall === "" || store.mallSlug === mall;
      const matchesCategory = category === "" || store.category === category;
      return matchesQuery && matchesMall && matchesCategory;
    });
  }, [stores, query, mall, category]);

  function clearFilters() {
    setQuery("");
    setMall("");
    setCategory("");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Stores Directory</h1>
      <p className="mt-2 text-sm text-slate-600">
        Step-by-step indoor navigation is coming in a later phase. Directional
        guidance below uses static landmark-based descriptions.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search stores"
          aria-label="Search stores"
          className="rounded border border-slate-300 px-3 py-2 sm:flex-1"
        />
        <select
          value={mall}
          onChange={(event) => setMall(event.target.value)}
          aria-label="Filter by mall"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All malls</option>
          {malls.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="rounded border border-slate-300 px-3 py-2"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-4 text-sm text-slate-600">{filtered.length} listings</p>

      {stores.length === 0 ? (
        <p data-testid="stores-empty-state" className="mt-4 text-slate-600">
          No stores are published yet — check back soon.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="stores-no-results" className="mt-4 text-slate-600">
          No stores match your filters yet. Try a different category or clear
          your search.{" "}
          <button type="button" onClick={clearFilters} className="underline">
            Clear filters
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {filtered.map((store) => (
            <StoreCard key={store._id} store={store} />
          ))}
        </ul>
      )}
    </section>
  );
}
