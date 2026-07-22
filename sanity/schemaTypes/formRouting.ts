import { defineField, defineType } from "sanity";

export const FORM_TYPE_OPTIONS = ["Careers", "Leasing", "Space at One Ayala"] as const;

export const formRouting = defineType({
  name: "formRouting",
  title: "Form Routing",
  type: "document",
  fields: [
    defineField({
      name: "formType",
      title: "Form Type",
      type: "string",
      options: { list: [...FORM_TYPE_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mall",
      title: "Mall",
      type: "reference",
      to: [{ type: "mall" }],
      description: "Optional. Leave unset for a form-type-wide routing rule.",
    }),
    defineField({
      name: "nominatedEmail",
      title: "Nominated Email",
      type: "string",
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: "smartsheetIntegration",
      title: "SmartSheet Integration",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "formType", subtitle: "nominatedEmail" },
  },
});
