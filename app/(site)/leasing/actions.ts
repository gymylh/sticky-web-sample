"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { LEASING_FIELDS } from "./fields";

export async function submitLeasingForm(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({ formType: "Leasing", fields: LEASING_FIELDS, formData });
}
