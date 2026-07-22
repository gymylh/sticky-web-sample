import { describe, it, expect, vi, beforeEach } from "vitest";

const getFormRoutingMock = vi.fn();
vi.mock("@/sanity/lib/queries", () => ({
  getFormRouting: (...args: unknown[]) => getFormRoutingMock(...args),
}));

const logSubmissionMock = vi.fn();
vi.mock("@/lib/forms/submissions", () => ({
  logSubmission: (...args: unknown[]) => logSubmissionMock(...args),
}));

const submitToSmartSheetMock = vi.fn();
vi.mock("@/lib/forms/smartsheet", () => ({
  submitToSmartSheet: (...args: unknown[]) => submitToSmartSheetMock(...args),
}));

import { submitInquiry } from "@/lib/forms/submitInquiry";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
];

function makeFormData(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }
  return formData;
}

describe("submitInquiry", () => {
  beforeEach(() => {
    getFormRoutingMock.mockReset();
    logSubmissionMock.mockReset();
    submitToSmartSheetMock.mockReset();
  });

  it("returns success without logging when the honeypot is filled", async () => {
    const formData = makeFormData({ fullName: "", email: "", _gotcha: "spam" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({ success: true });
    expect(logSubmissionMock).not.toHaveBeenCalled();
    expect(getFormRoutingMock).not.toHaveBeenCalled();
  });

  it("returns field errors and never looks up routing when validation fails", async () => {
    const formData = makeFormData({ fullName: "", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({
      success: false,
      errors: { fullName: "Full name is required." },
    });
    expect(getFormRoutingMock).not.toHaveBeenCalled();
    expect(logSubmissionMock).not.toHaveBeenCalled();
  });

  it("logs the submission with the resolved routing email on valid input", async () => {
    getFormRoutingMock.mockResolvedValue({
      formType: "Careers",
      nominatedEmail: "talent@ayalamalls.example",
      smartsheetIntegration: false,
    });
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({ success: true });
    expect(getFormRoutingMock).toHaveBeenCalledWith("Careers");
    expect(logSubmissionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        formType: "Careers",
        fields: { fullName: "Jane Doe", email: "jane@example.com" },
        routedTo: "talent@ayalamalls.example",
      })
    );
  });

  it("logs with a null routedTo when no routing config matches", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    await submitInquiry({ formType: "Leasing", fields: FIELDS, formData });

    expect(logSubmissionMock).toHaveBeenCalledWith(
      expect.objectContaining({ routedTo: null })
    );
  });

  it("calls submitToSmartSheet only when useSmartSheet is true", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockResolvedValue(undefined);
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    await submitInquiry({ formType: "Space at One Ayala", fields: FIELDS, formData, useSmartSheet: true });
    expect(submitToSmartSheetMock).toHaveBeenCalledTimes(1);

    submitToSmartSheetMock.mockReset();

    await submitInquiry({ formType: "Careers", fields: FIELDS, formData });
    expect(submitToSmartSheetMock).not.toHaveBeenCalled();
  });

  it("returns a generic form error when logging throws", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockRejectedValue(new Error("disk full"));
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    const result = await submitInquiry({ formType: "Careers", fields: FIELDS, formData });

    expect(result).toEqual({
      success: false,
      errors: { _form: "Something went wrong. Please try again." },
    });
  });

  it("does not propagate SmartSheet rejections to submitInquiry's result", async () => {
    getFormRoutingMock.mockResolvedValue(null);
    logSubmissionMock.mockResolvedValue(undefined);
    // Mock submitToSmartSheet to return a rejected promise with a no-op catch handler
    // to prevent unhandled rejection warnings (since it's fire-and-forget)
    submitToSmartSheetMock.mockImplementation(() => {
      const promise = Promise.reject(new Error("smartsheet down"));
      promise.catch(() => {}); // suppress unhandled rejection warning
      return promise;
    });
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });

    const result = await submitInquiry({
      formType: "Careers",
      fields: FIELDS,
      formData,
      useSmartSheet: true,
    });

    expect(result).toEqual({ success: true });
    expect(submitToSmartSheetMock).toHaveBeenCalledTimes(1);
  });
});
