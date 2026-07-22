import type { Metadata } from "next";
import { getSearchResults } from "@/sanity/lib/queries";
import {
  SearchResultsGroup,
  type SearchResultItem,
} from "@/components/search/SearchResultsGroup";
import { SuggestionChips } from "@/components/search/SuggestionChips";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  if (!query) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Search</h1>
        <p className="mt-2 text-slate-600">
          Ask a full question, e.g. What are the parking guidelines at Ayala Malls Manila Bay?
        </p>
        <div className="mt-6">
          <SuggestionChips />
        </div>
      </section>
    );
  }

  const results = await getSearchResults(query);

  const mallItems: SearchResultItem[] = results.malls.map((mall) => ({
    key: mall._id,
    label: mall.name,
    href: `/malls/${mall.slug}`,
    meta: mall.location,
  }));
  const storeItems: SearchResultItem[] = results.stores.map((store) => ({
    key: store._id,
    label: store.name,
    href: `/stores?mall=${store.mallSlug}`,
    meta: `${store.category} · ${store.mallName}`,
  }));
  const articleItems: SearchResultItem[] = results.articles.map((article) => ({
    key: article._id,
    label: article.title,
    href: `/articles/${article.slug}`,
  }));

  const hasResults = mallItems.length + storeItems.length + articleItems.length > 0;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Search results for &quot;{query}&quot;</h1>

      {!hasResults ? (
        <div data-testid="search-empty-state" className="mt-8 text-center">
          <p className="text-slate-600">
            We could not find a match for that yet. Try a mall name, a store, or a full
            question like &quot;What time do the malls open?&quot;
          </p>
          <p className="mt-4 text-sm font-medium text-slate-700">Try asking</p>
          <div className="mt-2">
            <SuggestionChips />
          </div>
        </div>
      ) : (
        <>
          <SearchResultsGroup title="Malls" items={mallItems} />
          <SearchResultsGroup title="Stores" items={storeItems} />
          <SearchResultsGroup title="Articles" items={articleItems} />
        </>
      )}
    </section>
  );
}
