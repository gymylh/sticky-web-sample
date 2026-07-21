import Link from "next/link";

export type ArticlePreview = {
  slug: string;
  title: string;
  excerpt: string;
};

export type ArticlesStripProps = {
  articles: ArticlePreview[];
};

export function ArticlesStrip({ articles }: ArticlesStripProps) {
  return (
    <section
      aria-label="Featured articles"
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Guides</h2>
        <Link href="/articles" className="text-sm underline">
          All articles →
        </Link>
      </div>

      {articles.length === 0 ? (
        <p data-testid="articles-empty-state" className="text-slate-600">
          Guides are on the way — check back soon.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <li
              key={article.slug}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="font-semibold">{article.title}</h3>
              <p className="text-sm text-slate-600">{article.excerpt}</p>
              <Link
                href={`/articles/${article.slug}`}
                className="mt-2 inline-block text-sm underline"
              >
                Read the guide →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
