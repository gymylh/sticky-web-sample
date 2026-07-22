import { notFound } from "next/navigation";
import { getMallBySlug, getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { TransportSection } from "@/components/getting-here/TransportSection";
import { MapPlaceholder } from "@/components/getting-here/MapPlaceholder";
import { toJsonLdScript } from "@/components/shared/jsonLd";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function GettingHerePage({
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
    address: mall.location,
    ...(mall.geoCoordinates
      ? { geo: { "@type": "GeoCoordinates", latitude: mall.geoCoordinates.lat, longitude: mall.geoCoordinates.lng } }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdScript(placeJsonLd) }}
      />
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/getting-here" />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Getting Here — {mall.name}</h1>
        <p className="mt-2 text-slate-600">
          {mall.name} is reachable by train, bus, and ride-hailing, with signposted pedestrian
          access from the main road.
        </p>

        <TransportSection title="By Train" blocks={mall.byTrain} />
        <TransportSection title="By Bus" blocks={mall.byBus} />
        <TransportSection title="Ride-hailing" blocks={mall.rideHailing} />

        {mall.mainAccessPoints && mall.mainAccessPoints.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">Main Access Points</h2>
            <ul className="mt-2 space-y-1">
              {mall.mainAccessPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        )}

        <MapPlaceholder mall={mall} />
      </section>
    </>
  );
}
