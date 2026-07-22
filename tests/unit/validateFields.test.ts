import { describe, it, expect } from "vitest";
import { validateFields } from "@/lib/forms/validateFields";
import type { FieldConfig } from "@/lib/forms/fieldConfig";

const FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "message", label: "Message", type: "textarea", required: false },
];

function makeFormData(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    formData.set(key, value);
  }
  return formData;
}

describe("validateFields", () => {
  it("returns no errors when all fields are valid", () => {
    const formData = makeFormData({
      fullName: "Jane Doe",
      email: "jane@example.com",
      message: "",
    });
    expect(validateFields(FIELDS, formData)).toEqual({});
  });

  it("flags a missing required field", () => {
    const formData = makeFormData({ fullName: "", email: "jane@example.com" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.fullName).toBe("Full name is required.");
  });

  it("does not flag a missing optional field", () => {
    const formData = makeFormData({ fullName: "Jane Doe", email: "jane@example.com" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.message).toBeUndefined();
  });

  it("flags an invalid email format", () => {
    const formData = makeFormData({ fullName: "Jane Doe", email: "not-an-email" });
    const errors = validateFields(FIELDS, formData);
    expect(errors.email).toBe("Enter a valid email address.");
  });

  it("does not flag an empty optional email field", () => {
    const optionalEmailField: FieldConfig[] = [
      { name: "altEmail", label: "Alternate email", type: "email", required: false },
    ];
    const formData = makeFormData({ altEmail: "" });
    expect(validateFields(optionalEmailField, formData)).toEqual({});
  });
});
