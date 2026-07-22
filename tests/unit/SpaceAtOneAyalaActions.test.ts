import { describe, it, expect, vi, beforeEach } from "vitest";

const submitInquiryMock = vi.fn();
vi.mock("@/lib/forms/submitInquiry", () => ({
  submitInquiry: (...args: unknown[]) => submitInquiryMock(...args),
}));

import { submitSpaceInquiry } from "@/app/(site)/space-at-one-ayala/actions";
import { SPACE_FIELDS } from "@/app/(site)/space-at-one-ayala/fields";

describe("submitSpaceInquiry", () => {
  beforeEach(() => {
    submitInquiryMock.mockReset();
  });

  it("forwards to submitInquiry with the Space at One Ayala form type, field config, and SmartSheet enabled", async () => {
    submitInquiryMock.mockResolvedValue({ success: true });
    const formData = new FormData();

    const result = await submitSpaceInquiry(null, formData);

    expect(submitInquiryMock).toHaveBeenCalledWith({
      formType: "Space at One Ayala",
      fields: SPACE_FIELDS,
      formData,
      useSmartSheet: true,
    });
    expect(result).toEqual({ success: true });
  });
});
