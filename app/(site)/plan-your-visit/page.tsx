import { getMalls } from "@/sanity/lib/queries";
import { MallSwitcher } from "@/components/mall-page/MallSwitcher";
import { TopicTile } from "@/components/plan-your-visit/TopicTile";

export default async function PlanYourVisitPage() {
  const malls = await getMalls();

  if (malls.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Plan Your Visit</h1>
        <p data-testid="plan-your-visit-empty-state" className="mt-2 text-slate-600">
          No malls are published yet — check back soon.
        </p>
      </section>
    );
  }

  const currentSlug = malls[0].slug;

  return (
    <>
      <MallSwitcher malls={malls} currentSlug={currentSlug} basePath="/plan-your-visit" />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Plan Your Visit</h1>
        <p className="mt-2 text-slate-600">
          Everything You Need Before You Go — Parking, directions, and the questions visitors ask
          most.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <TopicTile
            label="FAQs"
            href={`/faqs/${currentSlug}`}
            description="Answers to common visitor questions"
          />
          <TopicTile
            label="Parking"
            href={`/parking/${currentSlug}`}
            description="Entrances, exits, and parking zones"
          />
          <TopicTile
            label="Getting Here"
            href={`/getting-here/${currentSlug}`}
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
