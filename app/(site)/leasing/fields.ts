import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const LEASING_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "brandOrCompany", label: "Brand or company", type: "text", required: true },
  { name: "lookingFor", label: "What you are looking for", type: "textarea", required: false },
];
