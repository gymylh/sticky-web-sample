"use client";

import { useMemo, useState } from "react";
import type { Faq } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type FaqListClientProps = {
  mallName: string;
  faqs: Faq[];
};

export function FaqListClient({ mallName, faqs }: FaqListClientProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return faqs;
    return faqs.filter((faq) => {
      const question = faq.question.toLowerCase();
      const answer = renderPlainText(faq.answer).toLowerCase();
      return question.includes(normalized) || answer.includes(normalized);
    });
  }, [faqs, query]);

  const grouped = useMemo(() => {
    const groups = new Map<string, Faq[]>();
    for (const faq of filtered) {
      const list = groups.get(faq.topicCategory) ?? [];
      list.push(faq);
      groups.set(faq.topicCategory, list);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">FAQs — {mallName}</h1>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search FAQs"
        aria-label="Search FAQs"
        className="mt-4 w-full rounded border border-slate-300 px-3 py-2"
      />

      {faqs.length === 0 ? (
        <p data-testid="faqs-empty-state" className="mt-4 text-slate-600">
          No FAQs published for this mall yet.
        </p>
      ) : filtered.length === 0 ? (
        <p data-testid="faqs-no-results" className="mt-4 text-slate-600">
          No questions match that search. Try a simpler keyword like &quot;parking&quot; or &quot;hours&quot;.
        </p>
      ) : (
        grouped.map(([category, items]) => (
          <div key={category} className="mt-6">
            <h2 className="text-lg font-semibold">{category}</h2>
            <ul className="mt-2 space-y-2">
              {items.map((faq) => (
                <li key={faq._id}>
                  <details>
                    <summary className="cursor-pointer font-medium">{faq.question}</summary>
                    <p className="mt-2 text-slate-600">{renderPlainText(faq.answer)}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
