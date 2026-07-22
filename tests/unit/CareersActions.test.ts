import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitCareersForm } from "@/app/(site)/careers/actions";
import { CAREERS_FIELDS } from "@/app/(site)/careers/fields";

describe("submitCareersForm", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Careers form type and field config", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitCareersForm(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Careers",
      fields: CAREERS_FIELDS,
      formData,
    });
    expect(result).toEqual({ success: true });
  });
});
