import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const CAREERS_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "areaOfInterest", label: "Area of interest", type: "text", required: false },
  { name: "message", label: "Message", type: "textarea", required: false },
];
