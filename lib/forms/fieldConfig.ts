export type FieldType = "text" | "email" | "textarea";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
};
