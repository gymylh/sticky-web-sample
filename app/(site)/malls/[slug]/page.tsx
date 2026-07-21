import { notFound } from "next/navigation";
import { getMallBySlug, getMalls, getStores } from "@/sanity/lib/queries";
import { MallEssentials } from "@/components/mall-page/MallEssentials";
import { MallQuickFacts } from "@/components/mall-page/MallQuickFacts";
import { MallStoresPreview } from "@/components/mall-page/MallStoresPreview";
import { MallEventsPreview } from "@/components/mall-page/MallEventsPreview";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function MallPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const [malls, stores] = await Promise.all([getMalls(), getStores()]);
  const mallStores = stores.filter((store) => store.mallSlug === slug);

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: mall.name,
    address: mall.location,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Weekdays",
        description: mall.weekdayHours,
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Weekend",
        description: mall.weekendHours,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} />
      <MallEssentials mall={mall} />
      <MallQuickFacts mall={mall} />
      <MallStoresPreview mallSlug={slug} stores={mallStores} />
      <MallEventsPreview mallName={mall.name} />
    </>
  );
}
