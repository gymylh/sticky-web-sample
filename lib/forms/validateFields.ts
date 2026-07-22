import type { FieldConfig } from "./fieldConfig";

export type FieldErrors = Record<string, string>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFields(fields: FieldConfig[], formData: FormData): FieldErrors {
  const errors: FieldErrors = {};

  for (const field of fields) {
    const value = String(formData.get(field.name) ?? "").trim();

    if (field.required && !value) {
      errors[field.name] = `${field.label} is required.`;
      continue;
    }

    if (field.type === "email" && value && !EMAIL_PATTERN.test(value)) {
      errors[field.name] = "Enter a valid email address.";
    }
  }

  return errors;
}
