import { notFound } from "next/navigation";
import { getMallBySlug, getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { ParkingSections } from "@/components/parking/ParkingSections";
import { toJsonLdScript } from "@/components/shared/jsonLd";
import { renderPlainText } from "@/components/shared/PortableText";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function ParkingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mall = await getMallBySlug(slug);

  if (!mall) {
    notFound();
  }

  const malls = await getMalls();

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: mall.name,
    amenityFeature: {
      "@type": "ParkingFacility",
      name: `${mall.name} Parking`,
      description: renderPlainText(mall.parkingSummary),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/parking" />
      <ParkingSections mall={mall} />
    </>
  );
}
