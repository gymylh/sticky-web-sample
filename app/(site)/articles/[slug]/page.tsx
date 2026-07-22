import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getArticles,
  getRelatedArticles,
} from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { ArticleBody } from "@/components/articles/ArticleBody";
import { RelatedGuides } from "@/components/articles/RelatedGuides";
import Link from "next/link";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await getArticles();
  const related = getRelatedArticles(article, allArticles);

  const updatedDate = new Date(article.publishedAt).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: { "@type": "Organization", name: "Ayala Malls Editorial" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(articleJsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/articles" className="text-sm underline">
          ← All articles
        </Link>
        <h1 className="mt-4 text-3xl font-semibold">{article.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Ayala Malls Editorial · Updated {updatedDate}
        </p>
        <blockquote className="mt-6 border-l-4 border-slate-300 pl-4 text-lg font-medium text-slate-800">
          {renderPlainText(article.shortAnswer)}
        </blockquote>
        <ArticleBody blocks={article.body} />
        <RelatedGuides articles={related} />
      </article>
    </>
  );
}
