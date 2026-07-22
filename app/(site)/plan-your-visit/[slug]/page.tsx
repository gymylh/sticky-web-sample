import { notFound } from "next/navigation";
import { getMallBySlug, getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { TopicTile } from "@/components/plan-your-visit/TopicTile";

export async function generateStaticParams() {
  const malls = await getMalls();
  return malls.map((mall) => ({ slug: mall.slug }));
}

export default async function PlanYourVisitMallPage({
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

  return (
    <>
      <MallSwitcher malls={malls} currentSlug={slug} basePath="/plan-your-visit" />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Plan Your Visit</h1>
        <p className="mt-2 text-slate-600">
          Everything You Need Before You Go — Parking, directions, and the questions visitors ask
          most.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <TopicTile
            label="FAQs"
            href={`/faqs/${slug}`}
            description="Answers to common visitor questions"
          />
          <TopicTile
            label="Parking"
            href={`/parking/${slug}`}
            description="Entrances, exits, and parking zones"
          />
          <TopicTile
            label="Getting Here"
            href={`/getting-here/${slug}`}
            description="Train, bus, and ride-hailing directions"
          />
          <TopicTile
            label="Indoor Navigation"
            href="#"
            description="Step-by-step directions inside the mall"
            comingSoon
          />
        </div>
      </section>
    </>
  );
}
