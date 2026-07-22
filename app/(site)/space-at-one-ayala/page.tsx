import { InquiryForm } from "@/components/forms/InquiryForm";
import { SPACE_FIELDS } from "./fields";
import { submitSpaceInquiry } from "./actions";

export default function SpaceAtOneAyalaPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Space at One Ayala</h1>
      <p className="mt-4 text-slate-600">
        A gateway location with strong transit connectivity and everyday footfall.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">A connected hub</h2>
          <p className="mt-1 text-sm text-slate-600">
            Easy access from major transit lines and thoroughfares.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Everyday footfall</h2>
          <p className="mt-1 text-sm text-slate-600">
            A steady flow of visitors throughout the week, not just weekends.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Room to grow</h2>
          <p className="mt-1 text-sm text-slate-600">
            Flexible space formats for brands and event organizers alike.
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Enquire about space</h2>
      <InquiryForm
        fields={SPACE_FIELDS}
        action={submitSpaceInquiry}
        confirmationMessage="Thanks for your interest."
      />
    </section>
  );
}
