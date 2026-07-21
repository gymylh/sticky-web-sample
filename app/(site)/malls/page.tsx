import { Suspense } from "react";
import { getMalls } from "@/sanity/lib/queries";
import { MallsDirectoryClient } from "@/components/malls/MallsDirectoryClient";

export default async function MallsPage() {
  const malls = await getMalls();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: malls.map((mall, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Place",
        name: mall.name,
        address: mall.location,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Suspense>
        <MallsDirectoryClient malls={malls} />
      </Suspense>
    </>
  );
}
