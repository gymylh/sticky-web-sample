import { InquiryForm } from "@/components/forms/InquiryForm";
import { CAREERS_FIELDS } from "./fields";
import { submitCareersForm } from "./actions";

export default function CareersPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Careers</h1>
      <p className="mt-4 text-slate-600">
        Build your career with Ayala Malls — where communities and commerce meet.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">What we look for</h2>
          <p className="mt-1 text-sm text-slate-600">
            People who care about creating great experiences for mall visitors and tenants alike.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Where you will work</h2>
          <p className="mt-1 text-sm text-slate-600">
            Across the Ayala Malls network, from corporate teams to on-ground mall operations.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">How we hire</h2>
          <p className="mt-1 text-sm text-slate-600">
            Register your interest below and our talent team will follow up on relevant openings.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Register your interest</h2>
      <InquiryForm
        fields={CAREERS_FIELDS}
        action={submitCareersForm}
        confirmationMessage="Thanks, we have your details."
      />
    </section>
  );
}
