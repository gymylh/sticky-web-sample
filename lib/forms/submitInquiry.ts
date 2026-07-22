import { getFormRouting, type FormType } from "@/sanity/lib/queries";
import type { FieldConfig } from "./fieldConfig";
import { validateFields, type FieldErrors } from "./validateFields";
import { logSubmission, type SubmissionRecord } from "./submissions";
import { submitToSmartSheet } from "./smartsheet";

export type InquiryActionResult =
  | { success: true }
  | { success: false; errors: FieldErrors };

const HONEYPOT_FIELD = "_gotcha";

export async function submitInquiry({
  formType,
  fields,
  formData,
  useSmartSheet = false,
}: {
  formType: FormType;
  fields: FieldConfig[];
  formData: FormData;
  useSmartSheet?: boolean;
}): Promise<InquiryActionResult> {
  if (formData.get(HONEYPOT_FIELD)) {
    return { success: true };
  }

  const errors = validateFields(fields, formData);
  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const values: Record<string, string> = {};
  for (const field of fields) {
    values[field.name] = String(formData.get(field.name) ?? "").trim();
  }

  try {
    const routing = await getFormRouting(formType);
    const record: SubmissionRecord = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      formType,
      fields: values,
      routedTo: routing?.nominatedEmail ?? null,
    };

    await logSubmission(record);

    if (useSmartSheet) {
      void submitToSmartSheet(record);
    }

    return { success: true };
  } catch (error) {
    console.error("Inquiry submission failed:", error);
    return {
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    };
  }
}
