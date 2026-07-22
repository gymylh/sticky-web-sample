"use client";

import { useActionState } from "react";
import type { FieldConfig } from "@/lib/forms/fieldConfig";
import type { InquiryActionResult } from "@/lib/forms/submitInquiry";

export type InquiryFormProps = {
  fields: FieldConfig[];
  action: (
    prevState: InquiryActionResult | null,
    formData: FormData
  ) => Promise<InquiryActionResult>;
  confirmationMessage: string;
};

export function InquiryForm({ fields, action, confirmationMessage }: InquiryFormProps) {
  const [state, formAction, isPending] = useActionState<InquiryActionResult | null, FormData>(
    action,
    null
  );

  if (state?.success) {
    return <p data-testid="inquiry-success">{confirmationMessage}</p>;
  }

  const errors = state && !state.success ? state.errors : {};

  return (
    <form action={formAction} noValidate className="mt-6 space-y-4">
      {errors._form && (
        <p role="alert" className="text-sm text-red-600">
          {errors._form}
        </p>
      )}

      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="block text-sm font-medium">
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {field.type === "textarea" ? (
            <textarea
              id={field.name}
              name={field.name}
              required={field.required}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              required={field.required}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            />
          )}
          {errors[field.name] && (
            <p role="alert" className="mt-1 text-sm text-red-600">
              {errors[field.name]}
            </p>
          )}
        </div>
      ))}

      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px]"
      />

      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
