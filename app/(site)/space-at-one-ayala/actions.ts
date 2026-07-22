"use server";

import { submitInquiry, type InquiryActionResult } from "@/lib/forms/submitInquiry";
import { SPACE_FIELDS } from "./fields";

export async function submitSpaceInquiry(
  _prevState: InquiryActionResult | null,
  formData: FormData
): Promise<InquiryActionResult> {
  return submitInquiry({
    formType: "Space at One Ayala",
    fields: SPACE_FIELDS,
    formData,
    useSmartSheet: true,
  });
}
