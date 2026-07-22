import type { FieldConfig } from "@/lib/forms/fieldConfig";

export const SPACE_FIELDS: FieldConfig[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "company", label: "Company", type: "text", required: true },
  { name: "spaceTypeAndTimeline", label: "Space type and timeline", type: "textarea", required: false },
];
