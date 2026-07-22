import { getArticles } from "@/sanity/lib/queries";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { renderPlainText } from "@/components/shared/PortableText";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import Link from "next/link";

export default async function ArticlesPage() {
  const articles = await getArticles();

  if (articles.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Articles</h1>
        <p data-testid="articles-hub-empty-state" className="mt-2 text-slate-600">
          Guides are on the way — check back soon.
        </p>
      </section>
    );
  }

  const [featured, ...rest] = articles;

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    hasPart: articles.map((article) => ({
      "@type": "Article",
      headline: article.title,
      url: `/articles/${article.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(collectionPageJsonLd) }}
      />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Articles</h1>

        <div className="mt-6 rounded-lg border border-slate-200 p-6">
          <h2 className="text-xl font-semibold">{featured.title}</h2>
          <p className="mt-2 text-slate-600">{renderPlainText(featured.shortAnswer)}</p>
          <Link
            href={`/articles/${featured.slug}`}
            className="mt-3 inline-block text-sm underline"
          >
            Read the guide →
          </Link>
        </div>

        {rest.length > 0 && (
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {rest.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
