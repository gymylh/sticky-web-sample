import { notFound } from "next/navigation";
import { getMallBySlug, getMalls, getFaqsByMall } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { FaqListClient } from "@/components/faqs/FaqListClient";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { renderPlainText } from "@/components/shared/PortableText";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function FaqsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const [malls, faqs] = await Promise.all([getMalls(), getFaqsByMall(slug)]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: renderPlainText(faq.answer),
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(faqJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/faqs" />
      <FaqListClient mallName={mall.name} faqs={faqs} />
    </>
  );
}
