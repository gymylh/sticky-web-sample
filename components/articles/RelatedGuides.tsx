import Link from "next/link";
import type { Article } from "@/sanity/lib/queries";

export type RelatedGuidesProps = {
  articles: Pick<Article, "_id" | "slug" | "title">[];
};

export function RelatedGuides({ articles }: RelatedGuidesProps) {
  if (articles.length === 0) return null;

  return (
    <section aria-label="Related Guides" className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-lg font-semibold">Related Guides</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {articles.map((article) => (
          <li key={article._id}>
            <Link href={`/articles/${article.slug}`} className="underline">
              {article.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
