import { redirect } from "next/navigation";
import { getMalls } from "@/sanity/lib/queries";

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

  redirect(`/plan-your-visit/${malls[0].slug}`);
}
