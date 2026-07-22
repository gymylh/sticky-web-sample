import Link from "next/link";
import type { Article } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type ArticleCardProps = {
  article: Pick<Article, "_id" | "slug" | "title" | "shortAnswer">;
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <li className="rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">{article.title}</h3>
      <p className="text-sm text-slate-600">{renderPlainText(article.shortAnswer)}</p>
      <Link
        href={`/articles/${article.slug}`}
        className="mt-2 inline-block text-sm underline"
      >
        Read the guide →
      </Link>
    </li>
  );
}
