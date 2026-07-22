import { InquiryForm } from "@/components/forms/InquiryForm";
import { LEASING_FIELDS } from "./fields";
import { submitLeasingForm } from "./actions";

export default function LeasingPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Leasing</h1>
      <p className="mt-4 text-slate-600">
        Grow your brand across the Ayala Malls network.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">Prime locations</h2>
          <p className="mt-1 text-sm text-slate-600">
            High-footfall malls across Metro Manila and beyond.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Flexible formats</h2>
          <p className="mt-1 text-sm text-slate-600">
            From flagship stores to pop-up activations, sized to fit your brand.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">A partner team</h2>
          <p className="mt-1 text-sm text-slate-600">
            Our leasing team works with you from inquiry through move-in.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Enquire about leasing</h2>
      <InquiryForm
        fields={LEASING_FIELDS}
        action={submitLeasingForm}
        confirmationMessage="Thanks for your interest."
      />
    </section>
  );
}
