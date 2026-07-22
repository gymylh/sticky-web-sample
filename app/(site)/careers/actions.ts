"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { CAREERS_FIELDS } from "./fields";

export async function submitCareersForm(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({ formType: "Careers", fields: CAREERS_FIELDS, formData });
}
