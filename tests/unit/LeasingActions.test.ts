import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitLeasingForm } from "@/app/(site)/leasing/actions";
import { LEASING_FIELDS } from "@/app/(site)/leasing/fields";

describe("submitLeasingForm", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Leasing form type and field config", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitLeasingForm(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Leasing",
      fields: LEASING_FIELDS,
      formData,
    });
    expect(result).toEqual({ success: true });
  });
});
